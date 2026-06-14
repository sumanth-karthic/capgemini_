"""Story Bible API routes."""

import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database.connection import get_db
from app.models.story_bible import StoryBible
from app.models.user import User
from app.schemas.story import StoryBibleCreate, StoryBibleUpdate, StoryBibleResponse
from app.services.embedding_service import generate_embedding
from app.api.deps import get_current_user, verify_story_ownership

router = APIRouter(prefix="/story-bible", tags=["story-bible"])
logger = logging.getLogger(__name__)


@router.post("/update", response_model=StoryBibleResponse)
async def update_story_bible(
    data: StoryBibleCreate, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Add or update a story bible entry with embedding."""
    await verify_story_ownership(data.story_id, current_user.id, db)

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
async def get_story_bible(
    story_id: int, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all story bible entries for a story."""
    await verify_story_ownership(story_id, current_user.id, db)

    result = await db.execute(
        select(StoryBible)
        .where(StoryBible.story_id == story_id)
        .order_by(StoryBible.category, StoryBible.key)
    )
    return result.scalars().all()


@router.put("/{entry_id}", response_model=StoryBibleResponse)
async def update_story_bible_entry(
    entry_id: int, 
    data: StoryBibleUpdate, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update a story bible entry and regenerate embedding."""
    result = await db.execute(select(StoryBible).where(StoryBible.id == entry_id))
    entry = result.scalar_one_or_none()
    if not entry:
        raise HTTPException(status_code=404, detail="Story bible entry not found")
        
    await verify_story_ownership(entry.story_id, current_user.id, db)

    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(entry, key, value)

    # Regenerate embedding
    embed_text = f"[{entry.category}] {entry.key}: {entry.value}"
    entry.embedding = await generate_embedding(embed_text)

    await db.flush()
    await db.refresh(entry)
    return entry


@router.delete("/{entry_id}")
async def delete_story_bible_entry(
    entry_id: int, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a story bible entry."""
    result = await db.execute(select(StoryBible).where(StoryBible.id == entry_id))
    entry = result.scalar_one_or_none()
    if not entry:
        raise HTTPException(status_code=404, detail="Story bible entry not found")
        
    await verify_story_ownership(entry.story_id, current_user.id, db)

    await db.delete(entry)
    await db.flush()
    return {"message": "Entry deleted"}
