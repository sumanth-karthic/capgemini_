"""Generation schemas."""

from pydantic import BaseModel
from typing import Optional, List


class GenerateSceneRequest(BaseModel):
    story_id: int
    prompt: str
    chapter_number: Optional[int] = None


class GenerateDialogueRequest(BaseModel):
    story_id: int
    prompt: str
    characters: List[str] = []


class GenerateStoryRequest(BaseModel):
    story_id: int
    prompt: str
    chapter_number: Optional[int] = None
    auto_save: bool = True


class ChatRequest(BaseModel):
    story_id: int
    message: str


class GenerationResponse(BaseModel):
    content: str
    summary: Optional[str] = None
    continuity_passed: bool = True
    continuity_score: Optional[dict] = None
    issues: List[str] = []
    suggestions: List[str] = []
