import os
from uuid import uuid4

import httpx
import pytest
from fastapi.testclient import TestClient
from pymongo import MongoClient

from app import auth
from app.config import settings
from app.main import app

TIMES = {"createdAt": "2027-01-01T10:00:00Z", "updatedAt": "2027-01-01T10:00:00Z"}
SNIPPET = {"title": "Retry", "language": "python", "code": "print(1)", "tags": ["http"], **TIMES}


@pytest.fixture
def client(monkeypatch):
    """The real app on a real MongoDB, with a database of its own."""
    monkeypatch.setattr(settings, "mongodb_url", os.getenv("TEST_MONGODB_URL", "mongodb://localhost:27017"))
    monkeypatch.setattr(settings, "database_name", f"devcentral_test_{uuid4().hex[:8]}")
    monkeypatch.setattr(settings, "github_client_id", "client")
    monkeypatch.setattr(settings, "github_client_secret", "secret")
    monkeypatch.setattr(settings, "secret_key", "k" * 32)
    with TestClient(app, base_url=settings.app_url, follow_redirects=False) as client:
        yield client
    app.dependency_overrides.clear()
    MongoClient(settings.mongodb_url).drop_database(settings.database_name)


def sign_in(client, user="1"):
    client.cookies.set(auth.SESSION, auth.new_session(user))


def fake_github(token_answer, profile=None):
    def handle(request: httpx.Request) -> httpx.Response:
        if request.url.path == "/login/oauth/access_token":
            return httpx.Response(200, json=token_answer)
        assert request.headers["authorization"] == "Bearer gho_test"
        return httpx.Response(200, json=profile)

    async def override():
        async with httpx.AsyncClient(transport=httpx.MockTransport(handle)) as github:
            yield github

    app.dependency_overrides[auth.github_client] = override


def test_sign_in_round_trip(client):
    fake_github(
        {"access_token": "gho_test"},
        {"id": 42, "login": "octocat", "avatar_url": "https://example.com/a.png"},
    )
    location = httpx.URL(client.get("/api/auth/login").headers["location"])
    assert "scope" not in location.params

    response = client.get("/api/auth/callback", params={"code": "abc", "state": location.params["state"]})
    assert response.headers["location"] == "/board"
    cookie = next(c for c in response.headers.get_list("set-cookie") if c.startswith(auth.SESSION))
    assert "HttpOnly" in cookie and "SameSite=lax" in cookie and "gho_test" not in cookie
    assert client.get("/api/auth/me").json()["user"]["login"] == "octocat"

    client.post("/api/auth/logout")
    assert client.get("/api/auth/me").json() == {"signIn": True, "user": None}


@pytest.mark.parametrize("state", ["", "forged"])
def test_callback_needs_the_state_from_this_browser(client, state):
    client.get("/api/auth/login")
    response = client.get("/api/auth/callback", params={"code": "abc", "state": state})
    assert response.headers["location"] == "/board?signin=failed"
    assert auth.SESSION not in response.cookies


def test_a_refused_code_does_not_sign_in(client):
    fake_github({"error": "bad_verification_code"})
    state = httpx.URL(client.get("/api/auth/login").headers["location"]).params["state"]
    response = client.get("/api/auth/callback", params={"code": "used", "state": state})
    assert response.headers["location"] == "/board?signin=failed"


def test_forged_and_missing_sessions_are_refused(client):
    assert client.get("/api/workspace").status_code == 401
    client.cookies.set(auth.SESSION, auth.jwt.encode({"sub": "1"}, "x" * 32, algorithm="HS256"))
    assert client.get("/api/workspace").status_code == 401


def test_sessions_do_not_work_without_a_secret_key(client, monkeypatch):
    monkeypatch.setattr(settings, "secret_key", "")
    client.cookies.set(auth.SESSION, auth.jwt.encode({"sub": "1"}, "x" * 32, algorithm="HS256"))
    assert client.get("/api/workspace").status_code == 401
    assert client.get("/api/auth/login").status_code == 503


def test_save_replace_and_delete(client):
    sign_in(client)
    url = f"/api/snippets/{uuid4()}"
    assert client.put(url, json=SNIPPET).status_code == 204
    assert client.put(url, json=SNIPPET | {"title": "Retry twice"}).status_code == 204
    [saved] = client.get("/api/workspace").json()["snippets"]
    assert saved == SNIPPET | {"id": url.split("/")[-1], "title": "Retry twice"}
    assert client.delete(url).status_code == 204
    assert client.get("/api/workspace").json()["snippets"] == []


def test_users_cannot_reach_each_other(client):
    url = f"/api/snippets/{uuid4()}"
    sign_in(client, "1")
    client.put(url, json=SNIPPET)
    sign_in(client, "2")
    assert client.get("/api/workspace").json()["snippets"] == []
    assert client.put(url, json=SNIPPET | {"title": "Mine now"}).status_code == 409
    client.delete(url)
    sign_in(client, "1")
    assert client.get("/api/workspace").json()["snippets"][0]["title"] == "Retry"


def test_tasks_belong_to_a_project_and_go_with_it(client):
    sign_in(client)
    project = str(uuid4())
    task = {"projectId": project, "title": "Write tests", **TIMES}
    assert client.put(f"/api/tasks/{uuid4()}", json=task).status_code == 422
    client.put(f"/api/projects/{project}", json={"name": "Site", **TIMES})
    assert client.put(f"/api/tasks/{uuid4()}", json=task).status_code == 204
    client.delete(f"/api/projects/{project}")
    assert client.get("/api/workspace").json()["tasks"] == []


@pytest.mark.parametrize(
    "body",
    [
        {},
        SNIPPET | {"title": "  "},
        SNIPPET | {"owner": "2"},
        SNIPPET | {"code": "x" * 100_001},
    ],
)
def test_bad_items_are_refused(client, body):
    sign_in(client)
    assert client.put(f"/api/snippets/{uuid4()}", json=body).status_code == 422
    assert client.put(f"/api/users/{uuid4()}", json=SNIPPET).status_code == 422
