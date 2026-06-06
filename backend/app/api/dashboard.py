"""Dashboard API routes."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.database.connection import get_db
from app.models.story import Story
from app.models.character import Character
from app.models.chapter import StoryChapter
from app.models.continuity_report import ContinuityReport

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/stats")
async def get_dashboard_stats(db: AsyncSession = Depends(get_db)):
    """Get dashboard statistics."""
    stories_count = await db.execute(select(func.count(Story.id)))
    characters_count = await db.execute(select(func.count(Character.id)))
    chapters_count = await db.execute(select(func.count(StoryChapter.id)))
    avg_score = await db.execute(select(func.avg(ContinuityReport.overall_score)))

    # Recent chapters
    recent = await db.execute(
        select(StoryChapter)
        .order_by(StoryChapter.created_at.desc())
        .limit(5)
    )
    recent_chapters = [
        {
            "id": c.id,
            "story_id": c.story_id,
            "chapter_number": c.chapter_number,
            "title": c.title,
            "summary": c.summary,
            "created_at": c.created_at.isoformat() if c.created_at else None,
        }
        for c in recent.scalars().all()
    ]

    return {
        "total_stories": stories_count.scalar() or 0,
        "total_characters": characters_count.scalar() or 0,
        "total_chapters": chapters_count.scalar() or 0,
        "avg_continuity_score": round(avg_score.scalar() or 0, 1),
        "recent_chapters": recent_chapters,
    }
