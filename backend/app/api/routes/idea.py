from fastapi import APIRouter, HTTPException
from typing import List
from app.api.models.idea import Idea, IdeaCreate, IdeaComment

router = APIRouter()

mock_ideas = []

@router.get("/ideas", response_model=List[Idea])
async def get_ideas(skip: int = 0, limit: int = 10, category: str = None):
    """Get all ideas, optionally filtered by category"""
    if category:
        filtered = [i for i in mock_ideas if i.category == category]
        return filtered[skip : skip + limit]
    return mock_ideas[skip : skip + limit]

@router.post("/ideas", response_model=Idea)
async def create_idea(idea: IdeaCreate):
    """Create a new idea"""
    new_idea = Idea(
        _id=str(len(mock_ideas) + 1),
        user_id="1",
        title=idea.title,
        description=idea.description,
        category=idea.category,
        status="draft",
        tags=idea.tags,
        votes=0,
        comments=[],
        github_issue=idea.github_issue,
        created_at="2025-01-01T00:00:00",
        updated_at="2025-01-01T00:00:00"
    )
    mock_ideas.append(new_idea)
    return new_idea

@router.get("/ideas/{idea_id}", response_model=Idea)
async def get_idea(idea_id: str):
    """Get a specific idea"""
    for idea in mock_ideas:
        if idea.id == idea_id:
            return idea
    raise HTTPException(status_code=404, detail="Idea not found")

@router.post("/ideas/{idea_id}/vote")
async def vote_idea(idea_id: str, upvote: bool = True):
    """Vote on an idea"""
    for idea in mock_ideas:
        if idea.id == idea_id:
            idea.votes += 1 if upvote else -1
            return {"message": "Vote recorded", "votes": idea.votes}
    raise HTTPException(status_code=404, detail="Idea not found")

@router.post("/ideas/{idea_id}/comments")
async def add_idea_comment(idea_id: str, comment: IdeaComment):
    """Add a comment to an idea"""
    for idea in mock_ideas:
        if idea.id == idea_id:
            idea.comments.append({
                "content": comment.content,
                "created_at": "2025-01-01T00:00:00"
            })
            return {"message": "Comment added successfully"}
    raise HTTPException(status_code=404, detail="Idea not found")

@router.put("/ideas/{idea_id}/status")
async def update_idea_status(idea_id: str, status: str):
    """Update the status of an idea"""
    for idea in mock_ideas:
        if idea.id == idea_id:
            idea.status = status
            return {"message": "Status updated successfully"}
    raise HTTPException(status_code=404, detail="Idea not found")
