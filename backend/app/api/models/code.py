from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class CodeSnippet(BaseModel):
    id: str = Field(alias="_id")
    user_id: str
    title: str
    description: Optional[str] = None
    code: str
    language: str
    tags: List[str] = []
    is_public: bool = False
    github_repo: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        populate_by_name = True

class CodeSnippetCreate(BaseModel):
    title: str
    description: Optional[str] = None
    code: str
    language: str
    tags: List[str] = []
    is_public: bool = False
    github_repo: Optional[str] = None

class CodeSnippetUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    code: Optional[str] = None
    language: Optional[str] = None
    tags: Optional[List[str]] = None
    is_public: Optional[bool] = None
    github_repo: Optional[str] = None
