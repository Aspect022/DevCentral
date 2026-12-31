from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, StringConstraints

Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
Text = Annotated[str, StringConstraints(max_length=20_000)]
Tag = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=40)]


class Item(BaseModel):
    model_config = ConfigDict(extra="forbid")

    createdAt: datetime
    updatedAt: datetime


class Snippet(Item):
    title: Name
    language: Name
    code: Annotated[str, StringConstraints(max_length=100_000)]
    tags: list[Tag] = []


class Project(Item):
    name: Name


class Task(Item):
    projectId: Name
    title: Name
    note: Text = ""
    status: Literal["todo", "doing", "done"] = "todo"
    priority: Literal["low", "normal", "high"] = "normal"
    due: Annotated[str, StringConstraints(pattern=r"^(\d{4}-\d{2}-\d{2})?$")] = ""


class Idea(Item):
    title: Name
    note: Text = ""
    stage: Literal["new", "exploring", "planned", "dropped"] = "new"


class Review(Item):
    repo: Annotated[str, StringConstraints(pattern=r"^[\w.-]+/[\w.-]+$", max_length=200)]
    number: int
    title: Name
    author: Name
    status: Literal["open", "changes", "approved"] = "open"
    # File path to note. The empty path is the note on the whole pull request.
    notes: dict[Annotated[str, StringConstraints(max_length=1_000)], Text] = {}


MODELS: dict[str, type[Item]] = {
    "snippets": Snippet,
    "projects": Project,
    "tasks": Task,
    "ideas": Idea,
    "reviews": Review,
}
Collection = Literal["snippets", "projects", "tasks", "ideas", "reviews"]
