"""Story Timeline model."""

from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, func
from app.database.connection import Base


class StoryTimeline(Base):
    __tablename__ = "story_timeline"

    id = Column(Integer, primary_key=True, index=True)
    story_id = Column(Integer, ForeignKey("stories.id", ondelete="CASCADE"), nullable=False)
    chapter_id = Column(Integer, ForeignKey("story_chapters.id", ondelete="SET NULL"), nullable=True)
    event_title = Column(String(255), nullable=False)
    event_description = Column(Text)
    event_order = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
