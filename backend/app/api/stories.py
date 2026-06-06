"""Stories API routes."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database.connection import get_db
from app.models.story import Story
from app.schemas.story import StoryCreate, StoryUpdate, StoryResponse

router = APIRouter(prefix="/stories", tags=["stories"])


@router.post("/create", response_model=StoryResponse)
async def create_story(data: StoryCreate, db: AsyncSession = Depends(get_db)):
    """Create a new story with director controls."""
    story = Story(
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
async def list_stories(db: AsyncSession = Depends(get_db)):
    """List all stories."""
    result = await db.execute(select(Story).order_by(Story.updated_at.desc()))
    return result.scalars().all()


@router.get("/{story_id}", response_model=StoryResponse)
async def get_story(story_id: int, db: AsyncSession = Depends(get_db)):
    """Get a story by ID."""
    result = await db.execute(select(Story).where(Story.id == story_id))
    story = result.scalar_one_or_none()
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")
    return story


@router.put("/{story_id}", response_model=StoryResponse)
async def update_story(story_id: int, data: StoryUpdate, db: AsyncSession = Depends(get_db)):
    """Update a story."""
    result = await db.execute(select(Story).where(Story.id == story_id))
    story = result.scalar_one_or_none()
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")

    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(story, key, value)

    await db.flush()
    await db.refresh(story)
    return story
