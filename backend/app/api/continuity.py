"""Continuity API routes."""

import logging
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database.connection import get_db
from app.models.continuity_report import ContinuityReport
from app.models.user import User
from app.schemas.continuity import ContinuityCheckRequest, ContinuityCheckResponse, ContinuityReportResponse
from app.services.continuity_service import run_continuity_check
from app.api.generation import handle_llm_error
from app.api.deps import get_current_user, verify_story_ownership

logger = logging.getLogger(__name__)

router = APIRouter(tags=["continuity"])


@router.post("/continuity-check", response_model=ContinuityCheckResponse)
async def api_continuity_check(
    data: ContinuityCheckRequest, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Run a continuity check on content against the story bible."""
    await verify_story_ownership(data.story_id, current_user.id, db)
    
    logger.info("Calling Groq API for continuity check endpoint...")
    try:
        result = await run_continuity_check(
            db=db,
            story_id=data.story_id,
            content=data.content,
            chapter_id=data.chapter_id,
        )
    except Exception as e:
        handle_llm_error(e, "Continuity Check")
    logger.info("Continuity check endpoint complete.")
    return ContinuityCheckResponse(**result)


@router.get("/continuity-report/{story_id}", response_model=list[ContinuityReportResponse])
async def get_continuity_reports(
    story_id: int, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all continuity reports for a story."""
    await verify_story_ownership(story_id, current_user.id, db)
    
    result = await db.execute(
        select(ContinuityReport)
        .where(ContinuityReport.story_id == story_id)
        .order_by(ContinuityReport.created_at.desc())
    )
    return result.scalars().all()
