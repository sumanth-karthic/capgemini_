"""Story Bible API routes."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database.connection import get_db
from app.models.story_bible import StoryBible
from app.schemas.story import StoryBibleCreate, StoryBibleResponse
from app.services.embedding_service import generate_embedding

router = APIRouter(prefix="/story-bible", tags=["story-bible"])


@router.post("/update", response_model=StoryBibleResponse)
async def update_story_bible(data: StoryBibleCreate, db: AsyncSession = Depends(get_db)):
    """Add or update a story bible entry with embedding."""
    embed_text = f"[{data.category}] {data.key}: {data.value}"
    embedding = await generate_embedding(embed_text)

    entry = StoryBible(
        story_id=data.story_id,
        category=data.category,
        key=data.key,
        value=data.value,
        embedding=embedding,
    )
    db.add(entry)
    await db.flush()
    await db.refresh(entry)
    return entry


@router.get("/{story_id}", response_model=list[StoryBibleResponse])
async def get_story_bible(story_id: int, db: AsyncSession = Depends(get_db)):
    """Get all story bible entries for a story."""
    result = await db.execute(
        select(StoryBible)
        .where(StoryBible.story_id == story_id)
        .order_by(StoryBible.category, StoryBible.key)
    )
    return result.scalars().all()
