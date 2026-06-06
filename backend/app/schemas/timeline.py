"""Timeline schemas."""

from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class TimelineEventCreate(BaseModel):
    story_id: int
    chapter_id: Optional[int] = None
    event_title: str
    event_description: Optional[str] = None
    event_order: int = 0


class TimelineEventUpdate(BaseModel):
    event_title: Optional[str] = None
    event_description: Optional[str] = None
    event_order: Optional[int] = None
    chapter_id: Optional[int] = None


class TimelineEventResponse(BaseModel):
    id: int
    story_id: int
    chapter_id: Optional[int]
    event_title: str
    event_description: Optional[str]
    event_order: int
    created_at: datetime

    class Config:
        from_attributes = True
