"""World Rule model."""

from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, func
from pgvector.sqlalchemy import Vector
from app.database.connection import Base


class WorldRule(Base):
    __tablename__ = "world_rules"

    id = Column(Integer, primary_key=True, index=True)
    story_id = Column(Integer, ForeignKey("stories.id", ondelete="CASCADE"), nullable=False)
    category = Column(String(100), nullable=False)
    rule_name = Column(String(255), nullable=False)
    rule_description = Column(Text, nullable=False)
    embedding = Column(Vector(768))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
