"""Stories API routes."""

import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database.connection import get_db
from app.models.story import Story
from app.models.user import User
from app.schemas.story import StoryCreate, StoryUpdate, StoryResponse
from app.api.deps import get_current_user

router = APIRouter(prefix="/stories", tags=["stories"])
logger = logging.getLogger(__name__)


@router.post("/create", response_model=StoryResponse)
async def create_story(
    data: StoryCreate, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new story with director controls."""
    story = Story(
        user_id=current_user.id,
        title=data.title,
        genre=data.genre,
        tone=data.tone,
        pov=data.pov,
        creativity_level=data.creativity_level,
        synopsis=data.synopsis,
        setting=data.setting,
    )
    db.add(story)
    await db.flush()
    await db.refresh(story)
    return story


@router.get("", response_model=list[StoryResponse])
async def list_stories(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all stories for the authenticated user."""
    result = await db.execute(
        select(Story)
        .where(Story.user_id == current_user.id)
        .order_by(Story.updated_at.desc())
    )
    return result.scalars().all()


@router.get("/{story_id}", response_model=StoryResponse)
async def get_story(
    story_id: int, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a story by ID, ensuring ownership."""
    result = await db.execute(select(Story).where(Story.id == story_id))
    story = result.scalar_one_or_none()
    
    if not story or story.user_id != current_user.id:
        if story and story.user_id != current_user.id:
            logger.warning(f"User {current_user.id} attempted to access story {story_id} owned by {story.user_id}")
        raise HTTPException(status_code=404, detail="Story not found")
        
    return story


@router.put("/{story_id}", response_model=StoryResponse)
async def update_story(
    story_id: int, 
    data: StoryUpdate, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update a story, ensuring ownership."""
    result = await db.execute(select(Story).where(Story.id == story_id))
    story = result.scalar_one_or_none()
    
    if not story or story.user_id != current_user.id:
        if story and story.user_id != current_user.id:
            logger.warning(f"User {current_user.id} attempted to update story {story_id} owned by {story.user_id}")
        raise HTTPException(status_code=404, detail="Story not found")

    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(story, key, value)

    await db.flush()
    await db.refresh(story)
    return story


@router.delete("/{story_id}")
async def delete_story(
    story_id: int, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a story and all associated data (cascade), ensuring ownership."""
    result = await db.execute(select(Story).where(Story.id == story_id))
    story = result.scalar_one_or_none()
    
    if not story or story.user_id != current_user.id:
        if story and story.user_id != current_user.id:
            logger.warning(f"User {current_user.id} attempted to delete story {story_id} owned by {story.user_id}")
        raise HTTPException(status_code=404, detail="Story not found")

    await db.delete(story)
    await db.flush()
    return {"message": "Story deleted"}
