"""Story model."""

from sqlalchemy import Column, Integer, String, Text, DateTime, func, ForeignKey
from app.database.connection import Base


class Story(Base):
    __tablename__ = "stories"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    genre = Column(String(100), default="Fantasy")
    tone = Column(String(100), default="Serious")
    pov = Column(String(50), default="Third Person")
    creativity_level = Column(Integer, default=5)
    synopsis = Column(Text)
    setting = Column(Text)
    status = Column(String(50), default="draft")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
