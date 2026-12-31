"""Sign-in with GitHub. The browser only ever gets a signed, HTTP-only session cookie.

DevCentral asks GitHub for no permissions beyond the public profile and doesn't keep GitHub's token.
"""

import secrets
from datetime import UTC, datetime, timedelta
from typing import Annotated
from urllib.parse import urlencode

import httpx
import jwt
from fastapi import APIRouter, Cookie, Depends, HTTPException, Request, Response
from fastapi.responses import RedirectResponse

from app.config import settings

router = APIRouter(prefix="/api/auth", tags=["Sign-in"])

SESSION = "devcentral_session"
STATE = "devcentral_state"
SESSION_LIFETIME = timedelta(days=30)


def _set_cookie(response: Response, name: str, value: str, max_age: int) -> None:
    response.set_cookie(
        name,
        value,
        max_age=max_age,
        httponly=True,
        samesite="lax",
        secure=settings.app_url.startswith("https:"),
    )


def new_session(user_id: str) -> str:
    claims = {"sub": user_id, "exp": datetime.now(UTC) + SESSION_LIFETIME}
    return jwt.encode(claims, settings.secret_key, algorithm="HS256")


def current_user_id(session: Annotated[str | None, Cookie(alias=SESSION)] = None) -> str:
    try:
        if session and settings.sign_in_enabled:
            return jwt.decode(session, settings.secret_key, algorithms=["HS256"])["sub"]
    except jwt.InvalidTokenError:
        pass
    raise HTTPException(401, "Sign in to continue")


CurrentUser = Annotated[str, Depends(current_user_id)]


async def github_client():
    async with httpx.AsyncClient(timeout=10) as client:
        yield client


def _back(error: str | None = None) -> RedirectResponse:
    return RedirectResponse(f"/board?signin={error}" if error else "/board", 303)


@router.get("/login")
def login() -> Response:
    if not settings.sign_in_enabled:
        raise HTTPException(503, "Sign-in is not set up on this server")
    state = secrets.token_urlsafe(24)
    query = urlencode(
        {
            "client_id": settings.github_client_id,
            "redirect_uri": f"{settings.app_url}/api/auth/callback",
            "state": state,
        }
    )
    response = RedirectResponse(f"https://github.com/login/oauth/authorize?{query}", 303)
    _set_cookie(response, STATE, state, 600)
    return response


@router.get("/callback")
async def callback(
    request: Request,
    code: str = "",
    state: str = "",
    expected: Annotated[str | None, Cookie(alias=STATE)] = None,
    github: httpx.AsyncClient = Depends(github_client),
) -> Response:
    # Without this check, someone could sign a victim in to the attacker's account.
    if (
        not settings.sign_in_enabled
        or not code
        or not expected
        or not secrets.compare_digest(state, expected)
    ):
        return _back("failed")
    try:
        answer = await github.post(
            "https://github.com/login/oauth/access_token",
            headers={"Accept": "application/json"},
            data={
                "client_id": settings.github_client_id,
                "client_secret": settings.github_client_secret,
                "code": code,
                "redirect_uri": f"{settings.app_url}/api/auth/callback",
            },
        )
        token = answer.raise_for_status().json().get("access_token")
        if not token:
            return _back("failed")
        profile = await github.get(
            "https://api.github.com/user", headers={"Authorization": f"Bearer {token}"}
        )
        profile = profile.raise_for_status().json()
    except httpx.HTTPError:
        return _back("unavailable")

    user_id = str(profile["id"])
    await request.app.state.db.users.update_one(
        {"_id": user_id},
        {"$set": {"login": profile["login"], "avatar": profile["avatar_url"], "seenAt": datetime.now(UTC)}},
        upsert=True,
    )
    response = _back()
    _set_cookie(response, SESSION, new_session(user_id), int(SESSION_LIFETIME.total_seconds()))
    response.delete_cookie(STATE)
    return response


@router.get("/me")
async def me(request: Request, session: Annotated[str | None, Cookie(alias=SESSION)] = None) -> dict:
    """Tells the site whether sign-in is available and who is signed in."""
    user = None
    try:
        user = await request.app.state.db.users.find_one({"_id": current_user_id(session)})
    except HTTPException:
        pass
    return {
        "signIn": settings.sign_in_enabled,
        "user": user and {"login": user["login"], "avatar": user["avatar"]},
    }


@router.post("/logout", status_code=204)
def logout(response: Response) -> None:
    response.delete_cookie(SESSION)
