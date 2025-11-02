from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class UserBase(BaseModel):
    username: str
    email: str
    avatar_url: Optional[str] = None

class UserCreate(UserBase):
    github_id: str
    access_token: str

class User(UserBase):
    id: str = Field(alias="_id")
    github_id: str
    created_at: datetime
    updated_at: datetime
    
    class Config:
        populate_by_name = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: User
