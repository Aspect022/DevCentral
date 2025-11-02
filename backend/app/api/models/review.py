from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class Review(BaseModel):
    id: str = Field(alias="_id")
    user_id: str
    title: str
    description: Optional[str] = None
    github_repo: str
    github_pr_number: Optional[int] = None
    status: str = "pending"  # pending, approved, changes_requested
    comments: List[dict] = []
    created_at: datetime
    updated_at: datetime
    
    class Config:
        populate_by_name = True

class ReviewCreate(BaseModel):
    title: str
    description: Optional[str] = None
    github_repo: str
    github_pr_number: Optional[int] = None

class ReviewComment(BaseModel):
    content: str
    line_number: Optional[int] = None
    file_path: Optional[str] = None
