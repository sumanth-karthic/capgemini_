"""Continuity schemas."""

from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class ContinuityCheckRequest(BaseModel):
    story_id: int
    content: str
    chapter_id: Optional[int] = None


class ContinuityScoreBreakdown(BaseModel):
    character_score: int = 0
    timeline_score: int = 0
    world_rule_score: int = 0
    overall_score: int = 0


class ContinuityIssue(BaseModel):
    type: str
    severity: str
    message: str


class ContinuityCheckResponse(BaseModel):
    story_id: int
    scores: ContinuityScoreBreakdown
    passed: bool
    continuity_confidence: float = 0.0
    validated_sources: dict = {}
    issues: List[ContinuityIssue] = []
    suggestions: List[str] = []


class ContinuityReportResponse(BaseModel):
    id: int
    story_id: int
    chapter_id: Optional[int]
    character_score: int
    timeline_score: int
    world_rule_score: int
    overall_score: int
    report: dict
    created_at: datetime

    class Config:
        from_attributes = True
