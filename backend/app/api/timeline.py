"""Timeline API routes."""

import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database.connection import get_db
from app.models.timeline import StoryTimeline
from app.models.user import User
from app.schemas.timeline import TimelineEventCreate, TimelineEventUpdate, TimelineEventResponse
from app.api.deps import get_current_user, verify_story_ownership

router = APIRouter(prefix="/timeline", tags=["timeline"])
logger = logging.getLogger(__name__)


@router.post("/create", response_model=TimelineEventResponse)
async def create_timeline_event(
    data: TimelineEventCreate, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new timeline event."""
    await verify_story_ownership(data.story_id, current_user.id, db)

    event = StoryTimeline(
        story_id=data.story_id,
        chapter_id=data.chapter_id,
        event_title=data.event_title,
        event_description=data.event_description,
        event_order=data.event_order,
    )
    db.add(event)
    await db.flush()
    await db.refresh(event)
    return event


@router.get("/{story_id}", response_model=list[TimelineEventResponse])
async def get_timeline(
    story_id: int, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all timeline events for a story, ordered chronologically."""
    await verify_story_ownership(story_id, current_user.id, db)

    result = await db.execute(
        select(StoryTimeline)
        .where(StoryTimeline.story_id == story_id)
        .order_by(StoryTimeline.event_order)
    )
    return result.scalars().all()


@router.put("/{event_id}", response_model=TimelineEventResponse)
async def update_timeline_event(
    event_id: int, 
    data: TimelineEventUpdate, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update a timeline event."""
    result = await db.execute(
        select(StoryTimeline).where(StoryTimeline.id == event_id)
    )
    event = result.scalar_one_or_none()
    if not event:
        raise HTTPException(status_code=404, detail="Timeline event not found")
        
    await verify_story_ownership(event.story_id, current_user.id, db)

    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(event, key, value)

    await db.flush()
    await db.refresh(event)
    return event


@router.delete("/{event_id}")
async def delete_timeline_event(
    event_id: int, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a timeline event."""
    result = await db.execute(
        select(StoryTimeline).where(StoryTimeline.id == event_id)
    )
    event = result.scalar_one_or_none()
    if not event:
        raise HTTPException(status_code=404, detail="Timeline event not found")
        
    await verify_story_ownership(event.story_id, current_user.id, db)

    await db.delete(event)
    await db.flush()
    return {"message": "Event deleted"}
