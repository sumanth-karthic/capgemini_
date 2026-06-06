"""Character Arc model (Optional)."""

from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, func
from app.database.connection import Base


class CharacterArc(Base):
    __tablename__ = "character_arcs"

    id = Column(Integer, primary_key=True, index=True)
    character_id = Column(Integer, ForeignKey("characters.id", ondelete="CASCADE"), nullable=False)
    story_id = Column(Integer, ForeignKey("stories.id", ondelete="CASCADE"), nullable=False)
    chapter_id = Column(Integer, ForeignKey("story_chapters.id", ondelete="SET NULL"), nullable=True)
    arc_stage = Column(String(100), nullable=False)
    description = Column(Text)
    emotional_state = Column(String(100))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
