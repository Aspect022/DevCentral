from fastapi import APIRouter, HTTPException
from typing import List
from app.api.models.code import CodeSnippet, CodeSnippetCreate, CodeSnippetUpdate

router = APIRouter()

# Mock data for demonstration
mock_snippets = []

@router.get("/snippets", response_model=List[CodeSnippet])
async def get_snippets(skip: int = 0, limit: int = 10):
    """Get all code snippets for the current user"""
    return mock_snippets[skip : skip + limit]

@router.post("/snippets", response_model=CodeSnippet)
async def create_snippet(snippet: CodeSnippetCreate):
    """Create a new code snippet"""
    new_snippet = CodeSnippet(
        _id=str(len(mock_snippets) + 1),
        user_id="1",
        title=snippet.title,
        description=snippet.description,
        code=snippet.code,
        language=snippet.language,
        tags=snippet.tags,
        is_public=snippet.is_public,
        github_repo=snippet.github_repo,
        created_at="2025-01-01T00:00:00",
        updated_at="2025-01-01T00:00:00"
    )
    mock_snippets.append(new_snippet)
    return new_snippet

@router.get("/snippets/{snippet_id}", response_model=CodeSnippet)
async def get_snippet(snippet_id: str):
    """Get a specific code snippet"""
    for snippet in mock_snippets:
        if snippet.id == snippet_id:
            return snippet
    raise HTTPException(status_code=404, detail="Snippet not found")

@router.put("/snippets/{snippet_id}", response_model=CodeSnippet)
async def update_snippet(snippet_id: str, snippet_update: CodeSnippetUpdate):
    """Update a code snippet"""
    for i, snippet in enumerate(mock_snippets):
        if snippet.id == snippet_id:
            update_data = snippet_update.model_dump(exclude_unset=True)
            updated_snippet = snippet.model_copy(update=update_data)
            mock_snippets[i] = updated_snippet
            return updated_snippet
    raise HTTPException(status_code=404, detail="Snippet not found")

@router.delete("/snippets/{snippet_id}")
async def delete_snippet(snippet_id: str):
    """Delete a code snippet"""
    for i, snippet in enumerate(mock_snippets):
        if snippet.id == snippet_id:
            mock_snippets.pop(i)
            return {"message": "Snippet deleted successfully"}
    raise HTTPException(status_code=404, detail="Snippet not found")
