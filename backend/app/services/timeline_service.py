"""Timeline Service — CRUD operations for story timeline events."""

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.timeline import StoryTimeline


async def create_event(db: AsyncSession, story_id: int, event_title: str,
                       event_description: str = None, event_order: int = 0,
                       chapter_id: int = None) -> StoryTimeline:
    """Create a new timeline event."""
    event = StoryTimeline(
        story_id=story_id,
        chapter_id=chapter_id,
        event_title=event_title,
        event_description=event_description,
        event_order=event_order,
    )
    db.add(event)
    await db.flush()
    return event


async def get_timeline(db: AsyncSession, story_id: int) -> list[StoryTimeline]:
    """Get all timeline events for a story, ordered chronologically."""
    result = await db.execute(
        select(StoryTimeline)
        .where(StoryTimeline.story_id == story_id)
        .order_by(StoryTimeline.event_order)
    )
    return result.scalars().all()


async def update_event(db: AsyncSession, event_id: int, **kwargs) -> StoryTimeline:
    """Update a timeline event."""
    result = await db.execute(
        select(StoryTimeline).where(StoryTimeline.id == event_id)
    )
    event = result.scalar_one_or_none()
    if not event:
        return None

    for key, value in kwargs.items():
        if value is not None and hasattr(event, key):
            setattr(event, key, value)

    await db.flush()
    return event
