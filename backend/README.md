# DevCentral Backend

FastAPI backend for the DevCentral unified developer ecosystem.

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Create a `.env` file:
```env
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=devcentral
SECRET_KEY=your-secret-key-here
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
```

3. Run the server:
```bash
uvicorn app.main:app --reload --port 8000
```

## API Documentation

Once the server is running, visit:
- Swagger UI: http://localhost:8000/api/docs
- ReDoc: http://localhost:8000/redoc

## Endpoints

### Authentication
- `GET /api/auth/github` - Initiate GitHub OAuth
- `POST /api/auth/github/callback` - Handle OAuth callback
- `GET /api/auth/me` - Get current user

### Code Module
- `GET /api/code/snippets` - List code snippets
- `POST /api/code/snippets` - Create snippet
- `GET /api/code/snippets/{id}` - Get snippet
- `PUT /api/code/snippets/{id}` - Update snippet
- `DELETE /api/code/snippets/{id}` - Delete snippet

### AI Assistant
- `POST /api/ai/chat` - AI chat
- `POST /api/ai/code-review` - Automated code review
- `POST /api/ai/complete` - Code completion
- `POST /api/ai/explain` - Explain code

### Code Review
- `GET /api/review/reviews` - List reviews
- `POST /api/review/reviews` - Create review
- `GET /api/review/reviews/{id}` - Get review
- `POST /api/review/reviews/{id}/comments` - Add comment
- `PUT /api/review/reviews/{id}/status` - Update status

### Project Management
- `GET /api/work/projects` - List projects
- `POST /api/work/projects` - Create project
- `GET /api/work/projects/{id}` - Get project
- `GET /api/work/tasks` - List tasks
- `POST /api/work/tasks` - Create task
- `PUT /api/work/tasks/{id}/status` - Update task status

### Idea Tracking
- `GET /api/idea/ideas` - List ideas
- `POST /api/idea/ideas` - Create idea
- `GET /api/idea/ideas/{id}` - Get idea
- `POST /api/idea/ideas/{id}/vote` - Vote on idea
- `POST /api/idea/ideas/{id}/comments` - Add comment
- `PUT /api/idea/ideas/{id}/status` - Update status
