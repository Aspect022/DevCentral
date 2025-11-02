# DevCentral - Unified Developer Ecosystem

![Landing Page](https://github.com/user-attachments/assets/02a6508e-8366-47bc-847a-099deb171de7)

DevCentral is a complete developer ecosystem that brings together code management, AI assistance, code reviews, project tracking, and idea collaboration in one unified platform.

## 🚀 Features

- **Code Module**: Advanced code editor with syntax highlighting and snippet management
- **AI Assistant**: Intelligent code suggestions and automated problem-solving
- **Code Review**: Collaborative code review tools with GitHub integration
- **Project Management**: Kanban boards and task tracking for development projects
- **Idea Tracking**: Capture, organize, and collaborate on development ideas
- **GitHub Integration**: Seamless integration with your GitHub repositories and workflow

## 🏗️ Architecture

### Frontend
- **Framework**: Next.js 16 with TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: Custom components with shadcn/ui patterns
- **Features**: 
  - Responsive design
  - Dark mode support
  - LetterGlitch hero animation
  - Server-side rendering

### Backend
- **Framework**: FastAPI (Python)
- **Database**: MongoDB with Motor (async driver)
- **Authentication**: GitHub OAuth
- **API Documentation**: OpenAPI/Swagger
- **Features**:
  - RESTful API
  - Async/await support
  - Automatic API documentation
  - CORS enabled

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **CI/CD**: GitHub Actions
- **Database**: MongoDB 7.0

## 📦 Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 20+ (for local development)
- Python 3.12+ (for local development)
- MongoDB (for local development without Docker)

### Using Docker Compose (Recommended)

1. Clone the repository:
```bash
git clone https://github.com/Aspect022/DevCentral.git
cd DevCentral
```

2. Create environment file:
```bash
cp .env.example .env
# Edit .env with your configurations
```

3. Start all services:
```bash
docker-compose up -d
```

4. Access the application:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/api/docs

### Local Development

#### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at http://localhost:3000

#### Backend Setup

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your configurations
uvicorn app.main:app --reload --port 8000
```

The backend will be available at http://localhost:8000

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
# Backend
SECRET_KEY=your-secret-key-here
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=devcentral

# GitHub OAuth
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
GITHUB_REDIRECT_URI=http://localhost:3000/auth/callback

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### GitHub OAuth Setup

1. Go to GitHub Settings > Developer settings > OAuth Apps
2. Create a new OAuth App
3. Set Authorization callback URL to `http://localhost:3000/auth/callback`
4. Copy Client ID and Client Secret to your `.env` file

## 📚 API Documentation

Once the backend is running, visit:
- **Swagger UI**: http://localhost:8000/api/docs
- **ReDoc**: http://localhost:8000/redoc
- **OpenAPI JSON**: http://localhost:8000/api/openapi.json

### API Endpoints

#### Authentication
- `GET /api/auth/github` - Initiate GitHub OAuth
- `POST /api/auth/github/callback` - Handle OAuth callback
- `GET /api/auth/me` - Get current user

#### Code Module
- `GET /api/code/snippets` - List code snippets
- `POST /api/code/snippets` - Create snippet
- `GET /api/code/snippets/{id}` - Get snippet
- `PUT /api/code/snippets/{id}` - Update snippet
- `DELETE /api/code/snippets/{id}` - Delete snippet

#### AI Assistant
- `POST /api/ai/chat` - AI chat
- `POST /api/ai/code-review` - Automated code review
- `POST /api/ai/complete` - Code completion
- `POST /api/ai/explain` - Explain code

#### Code Review
- `GET /api/review/reviews` - List reviews
- `POST /api/review/reviews` - Create review
- `GET /api/review/reviews/{id}` - Get review
- `POST /api/review/reviews/{id}/comments` - Add comment
- `PUT /api/review/reviews/{id}/status` - Update status

#### Project Management
- `GET /api/work/projects` - List projects
- `POST /api/work/projects` - Create project
- `GET /api/work/tasks` - List tasks
- `POST /api/work/tasks` - Create task
- `PUT /api/work/tasks/{id}/status` - Update task status

#### Idea Tracking
- `GET /api/idea/ideas` - List ideas
- `POST /api/idea/ideas` - Create idea
- `POST /api/idea/ideas/{id}/vote` - Vote on idea
- `POST /api/idea/ideas/{id}/comments` - Add comment
- `PUT /api/idea/ideas/{id}/status` - Update status

## 🧪 Testing

### Frontend
```bash
cd frontend
npm run lint
npm run build
```

### Backend
```bash
cd backend
pip install flake8
flake8 . --count --select=E9,F63,F7,F82 --show-source --statistics
```

## 🚢 Deployment

### Docker Production Build

```bash
docker-compose -f docker-compose.yml up -d --build
```

### Environment-specific Builds

For production, update your `.env` file with production values and rebuild:

```bash
docker-compose down
docker-compose up -d --build
```

## 📁 Project Structure

```
DevCentral/
├── frontend/                 # Next.js frontend
│   ├── src/
│   │   ├── app/             # App router pages
│   │   ├── components/      # React components
│   │   │   └── ui/          # UI components
│   │   └── lib/             # Utility functions
│   ├── public/              # Static files
│   ├── Dockerfile
│   └── package.json
├── backend/                  # FastAPI backend
│   ├── app/
│   │   ├── api/
│   │   │   ├── models/      # Pydantic models
│   │   │   └── routes/      # API routes
│   │   ├── core/            # Core configuration
│   │   └── main.py          # Application entry
│   ├── Dockerfile
│   └── requirements.txt
├── .github/
│   └── workflows/           # GitHub Actions
├── docker-compose.yml
├── .env.example
└── README.md
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is open source and available under the MIT License.

## 👥 Authors

- **Aspect022** - Initial work

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- FastAPI team for the excellent Python framework
- MongoDB for the flexible database
- The open-source community for inspiration and tools

---

Built with ❤️ for developers by developers.