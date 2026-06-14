"""Story Co-Writer Agent — FastAPI Main Application."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import stories, characters, chapters, relationships, story_bible, timeline, generation, continuity, dashboard, world_rules, auth

app = FastAPI(
    title="Story Co-Writer Agent API",
    description="AI-powered writing assistant with RAG, continuity checking, and story bible management.",
    version="1.0.0",
)

# CORS middleware for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://frontend:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(stories.router)
app.include_router(characters.router)
app.include_router(chapters.router)
app.include_router(relationships.router)
app.include_router(story_bible.router)
app.include_router(timeline.router)
app.include_router(generation.router)
app.include_router(continuity.router)
app.include_router(dashboard.router)
app.include_router(world_rules.router)
app.include_router(auth.router)


@app.get("/")
async def root():
    return {
        "name": "Story Co-Writer Agent API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
    }


@app.get("/health")
async def health():
    return {"status": "healthy"}
