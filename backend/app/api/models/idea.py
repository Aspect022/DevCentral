from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class Idea(BaseModel):
    id: str = Field(alias="_id")
    user_id: str
    title: str
    description: str
    category: str = "general"  # general, feature, bug, enhancement
    status: str = "draft"  # draft, under_review, approved, implemented
    tags: List[str] = []
    votes: int = 0
    comments: List[dict] = []
    github_issue: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        populate_by_name = True

class IdeaCreate(BaseModel):
    title: str
    description: str
    category: str = "general"
    tags: List[str] = []
    github_issue: Optional[str] = None

class IdeaComment(BaseModel):
    content: str
