"""Character schemas."""

from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class CharacterCreate(BaseModel):
    story_id: int
    name: str
    role: str = "supporting"
    description: Optional[str] = None
    backstory: Optional[str] = None
    traits: List[str] = []


class CharacterUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[str] = None
    description: Optional[str] = None
    backstory: Optional[str] = None
    traits: Optional[List[str]] = None


class CharacterResponse(BaseModel):
    id: int
    story_id: int
    name: str
    role: str
    description: Optional[str]
    backstory: Optional[str]
    traits: List[str]
    created_at: datetime

    class Config:
        from_attributes = True
