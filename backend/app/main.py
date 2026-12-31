from contextlib import asynccontextmanager
from typing import Any
from uuid import UUID

from fastapi import Body, FastAPI, HTTPException
from fastapi.exceptions import RequestValidationError
from pydantic import ValidationError
from pymongo import AsyncMongoClient
from pymongo.errors import DuplicateKeyError

from app import auth
from app.config import settings
from app.models import MODELS, Collection

MAX_ITEMS = 1_000


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with AsyncMongoClient(settings.mongodb_url, tz_aware=True) as client:
        app.state.db = client[settings.database_name]
        for name in MODELS:
            await app.state.db[name].create_index("owner")
        yield


app = FastAPI(title="DevCentral", docs_url="/api/docs", openapi_url="/api/openapi.json", lifespan=lifespan)
app.include_router(auth.router)


@app.get("/api/health", tags=["Health"])
async def health() -> dict:
    await app.state.db.command("ping")
    return {"status": "ok"}


@app.get("/api/workspace", tags=["Workspace"])
async def workspace(user: auth.CurrentUser) -> dict[str, list[dict]]:
    """Everything the signed-in user has saved."""
    found = {}
    for name in MODELS:
        items = await app.state.db[name].find({"owner": user}, {"owner": 0}).to_list()
        found[name] = [{"id": item.pop("_id"), **item} for item in items]
    return found


@app.put("/api/{collection}/{item_id}", status_code=204, tags=["Workspace"])
async def save(
    collection: Collection, item_id: UUID, user: auth.CurrentUser, body: dict[str, Any] = Body()
) -> None:
    """Creates or replaces one item. The browser picks the ID, so saving twice is harmless."""
    try:
        item = MODELS[collection].model_validate(body)
    except ValidationError as error:
        raise RequestValidationError(error.errors(include_context=False)) from error
    db = app.state.db
    if collection == "tasks" and not await db.projects.find_one({"_id": item.projectId, "owner": user}):
        raise HTTPException(422, "This task's project doesn't exist")
    if not await db[collection].find_one({"_id": str(item_id), "owner": user}, {"_id": 1}):
        if await db[collection].count_documents({"owner": user}) >= MAX_ITEMS:
            raise HTTPException(409, f"You can keep up to {MAX_ITEMS} {collection}")
    try:
        await db[collection].replace_one(
            {"_id": str(item_id), "owner": user}, {**item.model_dump(), "owner": user}, upsert=True
        )
    except DuplicateKeyError as error:  # the ID belongs to someone else
        raise HTTPException(409, "This ID is taken") from error


@app.delete("/api/{collection}/{item_id}", status_code=204, tags=["Workspace"])
async def delete(collection: Collection, item_id: UUID, user: auth.CurrentUser) -> None:
    """Deletes one item. Deleting a project deletes its tasks too."""
    db = app.state.db
    result = await db[collection].delete_one({"_id": str(item_id), "owner": user})
    if collection == "projects" and result.deleted_count:
        await db.tasks.delete_many({"projectId": str(item_id), "owner": user})
