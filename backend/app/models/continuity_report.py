"""Continuity Report model."""

from sqlalchemy import Column, Integer, DateTime, ForeignKey, func
from sqlalchemy.dialects.postgresql import JSONB
from app.database.connection import Base


class ContinuityReport(Base):
    __tablename__ = "continuity_reports"

    id = Column(Integer, primary_key=True, index=True)
    story_id = Column(Integer, ForeignKey("stories.id", ondelete="CASCADE"), nullable=False)
    chapter_id = Column(Integer, ForeignKey("story_chapters.id", ondelete="SET NULL"), nullable=True)
    report = Column(JSONB, default={})
    character_score = Column(Integer, default=0)
    timeline_score = Column(Integer, default=0)
    world_rule_score = Column(Integer, default=0)
    overall_score = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
