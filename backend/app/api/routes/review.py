from fastapi import APIRouter, HTTPException
from typing import List
from app.api.models.review import Review, ReviewCreate, ReviewComment

router = APIRouter()

mock_reviews = []

@router.get("/reviews", response_model=List[Review])
async def get_reviews(skip: int = 0, limit: int = 10):
    """Get all code reviews"""
    return mock_reviews[skip : skip + limit]

@router.post("/reviews", response_model=Review)
async def create_review(review: ReviewCreate):
    """Create a new code review"""
    new_review = Review(
        _id=str(len(mock_reviews) + 1),
        user_id="1",
        title=review.title,
        description=review.description,
        github_repo=review.github_repo,
        github_pr_number=review.github_pr_number,
        status="pending",
        comments=[],
        created_at="2025-01-01T00:00:00",
        updated_at="2025-01-01T00:00:00"
    )
    mock_reviews.append(new_review)
    return new_review

@router.get("/reviews/{review_id}", response_model=Review)
async def get_review(review_id: str):
    """Get a specific code review"""
    for review in mock_reviews:
        if review.id == review_id:
            return review
    raise HTTPException(status_code=404, detail="Review not found")

@router.post("/reviews/{review_id}/comments")
async def add_review_comment(review_id: str, comment: ReviewComment):
    """Add a comment to a code review"""
    for review in mock_reviews:
        if review.id == review_id:
            review.comments.append(comment.model_dump())
            return {"message": "Comment added successfully"}
    raise HTTPException(status_code=404, detail="Review not found")

@router.put("/reviews/{review_id}/status")
async def update_review_status(review_id: str, status: str):
    """Update the status of a code review"""
    for review in mock_reviews:
        if review.id == review_id:
            review.status = status
            return {"message": "Status updated successfully"}
    raise HTTPException(status_code=404, detail="Review not found")
