"""Relationship model."""

from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, func
from app.database.connection import Base


class Relationship(Base):
    __tablename__ = "relationships"

    id = Column(Integer, primary_key=True, index=True)
    story_id = Column(Integer, ForeignKey("stories.id", ondelete="CASCADE"), nullable=False)
    character1_id = Column(Integer, ForeignKey("characters.id", ondelete="CASCADE"), nullable=False)
    character2_id = Column(Integer, ForeignKey("characters.id", ondelete="CASCADE"), nullable=False)
    relationship_type = Column(String(100), nullable=False)
    description = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
