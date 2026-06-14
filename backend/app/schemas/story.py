"""Story schemas."""

from pydantic import BaseModel, Field
from typing import Optional, List, Literal
from datetime import datetime


class StoryCreate(BaseModel):
    title: str
    genre: str = "Fantasy"
    tone: str = "Serious"
    pov: str = "Third Person"
    creativity_level: int = Field(default=5, ge=1, le=10)
    synopsis: Optional[str] = None
    setting: Optional[str] = None


class StoryUpdate(BaseModel):
    title: Optional[str] = None
    genre: Optional[str] = None
    tone: Optional[str] = None
    pov: Optional[str] = None
    creativity_level: Optional[int] = Field(default=None, ge=1, le=10)
    synopsis: Optional[str] = None
    setting: Optional[str] = None
    status: Optional[str] = None


class StoryResponse(BaseModel):
    id: int
    title: str
    genre: str
    tone: str
    pov: str
    creativity_level: int
    synopsis: Optional[str]
    setting: Optional[str]
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ChapterCreate(BaseModel):
    story_id: int
    chapter_number: int
    title: Optional[str] = None
    content: str


class ChapterResponse(BaseModel):
    id: int
    story_id: int
    chapter_number: int
    title: Optional[str]
    content: Optional[str]
    summary: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class StoryBibleCreate(BaseModel):
    story_id: int
    category: Literal["world_rule", "location", "organization", "plot_note"]
    key: str
    value: str


class StoryBibleResponse(BaseModel):
    id: int
    story_id: int
    category: Literal["world_rule", "location", "organization", "plot_note"]
    key: str
    value: str
    created_at: datetime

    class Config:
        from_attributes = True


class StoryBibleUpdate(BaseModel):
    category: Optional[Literal["world_rule", "location", "organization", "plot_note"]] = None
    key: Optional[str] = None
    value: Optional[str] = None


class RelationshipCreate(BaseModel):
    story_id: int
    character1_id: int
    character2_id: int
    relationship_type: str
    description: Optional[str] = None


class RelationshipResponse(BaseModel):
    id: int
    story_id: int
    character1_id: int
    character2_id: int
    relationship_type: str
    description: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class WorldRuleCreate(BaseModel):
    story_id: int
    category: str
    rule_name: str
    rule_description: str


class WorldRuleResponse(BaseModel):
    id: int
    story_id: int
    category: str
    rule_name: str
    rule_description: str
    created_at: datetime

    class Config:
        from_attributes = True
