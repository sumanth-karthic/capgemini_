"""Chapters API routes."""

import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database.connection import get_db
from app.models.chapter import StoryChapter
from app.models.user import User
from app.schemas.story import ChapterCreate, ChapterResponse
from app.services.summarization_service import summarize_and_embed_chapter
from app.api.deps import get_current_user, verify_story_ownership

router = APIRouter(prefix="/chapters", tags=["chapters"])
logger = logging.getLogger(__name__)


@router.post("/create", response_model=ChapterResponse)
async def create_chapter(
    data: ChapterCreate, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a chapter and auto-generate summary + embeddings."""
    await verify_story_ownership(data.story_id, current_user.id, db)

    chapter = StoryChapter(
        story_id=data.story_id,
        chapter_number=data.chapter_number,
        title=data.title,
        content=data.content,
    )
    db.add(chapter)
    await db.flush()
    await db.refresh(chapter)

    # Auto-summarize and embed
    try:
        await summarize_and_embed_chapter(db, chapter.id)
        await db.refresh(chapter)
    except Exception as e:
        logger.error(f"Warning: Summarization failed: {e}")

    return chapter


@router.get("/{story_id}", response_model=list[ChapterResponse])
async def list_chapters(
    story_id: int, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all chapters for a story, ordered by chapter number."""
    await verify_story_ownership(story_id, current_user.id, db)

    result = await db.execute(
        select(StoryChapter)
        .where(StoryChapter.story_id == story_id)
        .order_by(StoryChapter.chapter_number)
    )
    return result.scalars().all()
