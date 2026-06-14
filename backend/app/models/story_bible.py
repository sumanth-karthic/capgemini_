"""Story Bible model."""

from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, func
from pgvector.sqlalchemy import Vector
from app.database.connection import Base


class StoryBible(Base):
    __tablename__ = "story_bible"

    id = Column(Integer, primary_key=True, index=True)
    story_id = Column(Integer, ForeignKey("stories.id", ondelete="CASCADE"), nullable=False)
    category = Column(String(100), nullable=False)
    key = Column(String(255), nullable=False)
    value = Column(Text, nullable=False)
    embedding = Column(Vector(384))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
