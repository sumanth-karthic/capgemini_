"""Story Chapter model."""

from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, func
from pgvector.sqlalchemy import Vector
from app.database.connection import Base


class StoryChapter(Base):
    __tablename__ = "story_chapters"

    id = Column(Integer, primary_key=True, index=True)
    story_id = Column(Integer, ForeignKey("stories.id", ondelete="CASCADE"), nullable=False)
    chapter_number = Column(Integer, nullable=False)
    title = Column(String(255))
    content = Column(Text)
    summary = Column(Text)
    embedding = Column(Vector(384))
    summary_embedding = Column(Vector(384))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
