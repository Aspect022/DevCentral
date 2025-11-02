from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.routes import auth, code, ai, review, work, idea

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="DevCentral - Unified Developer Ecosystem API",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(code.router, prefix="/api/code", tags=["Code"])
app.include_router(ai.router, prefix="/api/ai", tags=["AI Assistant"])
app.include_router(review.router, prefix="/api/review", tags=["Code Review"])
app.include_router(work.router, prefix="/api/work", tags=["Project Management"])
app.include_router(idea.router, prefix="/api/idea", tags=["Idea Tracking"])

@app.get("/", tags=["Root"])
async def root():
    return {
        "message": "Welcome to DevCentral API",
        "version": settings.VERSION,
        "docs": "/api/docs"
    }

@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "healthy"}
