from fastapi import APIRouter, HTTPException, Depends
from typing import Dict
import httpx
from app.core.config import settings
from app.api.models.user import Token, User

router = APIRouter()

@router.get("/github")
async def github_login():
    """Redirect to GitHub OAuth"""
    return {
        "url": f"https://github.com/login/oauth/authorize?client_id={settings.GITHUB_CLIENT_ID}&redirect_uri={settings.GITHUB_REDIRECT_URI}&scope=user:email,repo"
    }

@router.post("/github/callback")
async def github_callback(code: str) -> Token:
    """Handle GitHub OAuth callback"""
    # Exchange code for access token
    async with httpx.AsyncClient() as client:
        token_response = await client.post(
            "https://github.com/login/oauth/access_token",
            data={
                "client_id": settings.GITHUB_CLIENT_ID,
                "client_secret": settings.GITHUB_CLIENT_SECRET,
                "code": code,
                "redirect_uri": settings.GITHUB_REDIRECT_URI,
            },
            headers={"Accept": "application/json"},
        )
        
        if token_response.status_code != 200:
            raise HTTPException(status_code=400, detail="Failed to get access token")
        
        token_data = token_response.json()
        access_token = token_data.get("access_token")
        
        if not access_token:
            raise HTTPException(status_code=400, detail="No access token received")
        
        # Get user info from GitHub
        user_response = await client.get(
            "https://api.github.com/user",
            headers={
                "Authorization": f"Bearer {access_token}",
                "Accept": "application/json",
            },
        )
        
        if user_response.status_code != 200:
            raise HTTPException(status_code=400, detail="Failed to get user info")
        
        user_data = user_response.json()
        
        # Create or update user in database
        # This is a simplified version - you'd want to properly store and retrieve from MongoDB
        user = User(
            _id=str(user_data["id"]),
            username=user_data["login"],
            email=user_data.get("email", ""),
            avatar_url=user_data.get("avatar_url"),
            github_id=str(user_data["id"]),
            created_at="2025-01-01T00:00:00",
            updated_at="2025-01-01T00:00:00"
        )
        
        return Token(access_token=access_token, user=user)

@router.get("/me")
async def get_current_user() -> User:
    """Get current authenticated user"""
    # This would normally validate the token and return the user
    # Simplified for now
    return User(
        _id="1",
        username="demo_user",
        email="demo@example.com",
        avatar_url=None,
        github_id="1",
        created_at="2025-01-01T00:00:00",
        updated_at="2025-01-01T00:00:00"
    )
