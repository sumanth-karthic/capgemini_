"""Continuity API routes."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database.connection import get_db
from app.models.continuity_report import ContinuityReport
from app.schemas.continuity import ContinuityCheckRequest, ContinuityCheckResponse, ContinuityReportResponse
from app.services.continuity_service import run_continuity_check

router = APIRouter(tags=["continuity"])


@router.post("/continuity-check", response_model=ContinuityCheckResponse)
async def api_continuity_check(data: ContinuityCheckRequest, db: AsyncSession = Depends(get_db)):
    """Run a continuity check on content against the story bible."""
    result = await run_continuity_check(
        db=db,
        story_id=data.story_id,
        content=data.content,
        chapter_id=data.chapter_id,
    )
    return ContinuityCheckResponse(**result)


@router.get("/continuity-report/{story_id}", response_model=list[ContinuityReportResponse])
async def get_continuity_reports(story_id: int, db: AsyncSession = Depends(get_db)):
    """Get all continuity reports for a story."""
    result = await db.execute(
        select(ContinuityReport)
        .where(ContinuityReport.story_id == story_id)
        .order_by(ContinuityReport.created_at.desc())
    )
    return result.scalars().all()
