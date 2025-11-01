from fastapi import APIRouter, HTTPException
from typing import List
from app.api.models.work import Project, ProjectCreate, Task, TaskCreate

router = APIRouter()

mock_projects = []
mock_tasks = []

@router.get("/projects", response_model=List[Project])
async def get_projects(skip: int = 0, limit: int = 10):
    """Get all projects"""
    return mock_projects[skip : skip + limit]

@router.post("/projects", response_model=Project)
async def create_project(project: ProjectCreate):
    """Create a new project"""
    new_project = Project(
        _id=str(len(mock_projects) + 1),
        user_id="1",
        name=project.name,
        description=project.description,
        github_repo=project.github_repo,
        created_at="2025-01-01T00:00:00",
        updated_at="2025-01-01T00:00:00"
    )
    mock_projects.append(new_project)
    return new_project

@router.get("/projects/{project_id}", response_model=Project)
async def get_project(project_id: str):
    """Get a specific project"""
    for project in mock_projects:
        if project.id == project_id:
            return project
    raise HTTPException(status_code=404, detail="Project not found")

@router.get("/tasks", response_model=List[Task])
async def get_tasks(project_id: str = None, skip: int = 0, limit: int = 10):
    """Get all tasks, optionally filtered by project"""
    if project_id:
        filtered = [t for t in mock_tasks if t.project_id == project_id]
        return filtered[skip : skip + limit]
    return mock_tasks[skip : skip + limit]

@router.post("/tasks", response_model=Task)
async def create_task(task: TaskCreate):
    """Create a new task"""
    new_task = Task(
        _id=str(len(mock_tasks) + 1),
        user_id="1",
        project_id=task.project_id,
        title=task.title,
        description=task.description,
        status=task.status,
        priority=task.priority,
        assignee=task.assignee,
        tags=task.tags,
        due_date=task.due_date,
        created_at="2025-01-01T00:00:00",
        updated_at="2025-01-01T00:00:00"
    )
    mock_tasks.append(new_task)
    return new_task

@router.put("/tasks/{task_id}/status")
async def update_task_status(task_id: str, status: str):
    """Update task status"""
    for task in mock_tasks:
        if task.id == task_id:
            task.status = status
            return {"message": "Task status updated successfully"}
    raise HTTPException(status_code=404, detail="Task not found")
