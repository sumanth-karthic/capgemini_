import traceback
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.database.connection import get_db
from app.models.story import Story
from app.models.character import Character
from app.models.chapter import StoryChapter
from app.models.continuity_report import ContinuityReport
from app.models.user import User
from app.api.deps import get_current_user

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/stats")
async def get_dashboard_stats(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get dashboard statistics filtered by user."""
    try:
        stories_count = await db.execute(
            select(func.count(Story.id))
            .where(Story.user_id == current_user.id)
        )
        characters_count = await db.execute(
            select(func.count(Character.id))
            .join(Story)
            .where(Story.user_id == current_user.id)
        )
        chapters_count = await db.execute(
            select(func.count(StoryChapter.id))
            .join(Story)
            .where(Story.user_id == current_user.id)
        )
        avg_score = await db.execute(
            select(func.avg(ContinuityReport.overall_score))
            .join(Story)
            .where(Story.user_id == current_user.id)
        )
        
        # Calculate detailed continuity stats
        reports_query = await db.execute(
            select(ContinuityReport)
            .join(Story)
            .where(Story.user_id == current_user.id)
        )
        reports = reports_query.scalars().all()
        
        char_scores = [r.character_score for r in reports if r.character_score is not None]
        time_scores = [r.timeline_score for r in reports if r.timeline_score is not None]
        world_scores = [r.world_rule_score for r in reports if r.world_rule_score is not None]
        
        character_consistency = round(sum(char_scores) / len(char_scores), 1) if char_scores else 0
        timeline_consistency = round(sum(time_scores) / len(time_scores), 1) if time_scores else 0
        world_rule_compliance = round(sum(world_scores) / len(world_scores), 1) if world_scores else 0
        
        total_issues = 0
        critical_issues = 0
        warnings = 0
        
        for r in reports:
            report_dict = r.report or {}
            issues = report_dict.get("issues", [])
            total_issues += len(issues)
            for issue in issues:
                if isinstance(issue, dict):
                    sev = issue.get("severity", "low").lower()
                    if sev in ["high", "critical"]:
                        critical_issues += 1
                    else:
                        warnings += 1
                else:
                    warnings += 1

        # Recent chapters
        recent = await db.execute(
            select(StoryChapter)
            .join(Story)
            .where(Story.user_id == current_user.id)
            .order_by(StoryChapter.created_at.desc())
            .limit(5)
        )
        recent_chapters = [
            {
                "id": c.id,
                "story_id": c.story_id,
                "chapter_number": c.chapter_number,
                "title": c.title,
                "summary": c.summary,
                "created_at": c.created_at.isoformat() if c.created_at else None,
            }
            for c in recent.scalars().all()
        ]

        stats = {
            "total_stories": stories_count.scalar() or 0,
            "total_characters": characters_count.scalar() or 0,
            "total_chapters": chapters_count.scalar() or 0,
            "avg_continuity_score": round(avg_score.scalar() or 0, 1),
            "character_consistency": character_consistency,
            "timeline_consistency": timeline_consistency,
            "world_rule_compliance": world_rule_compliance,
            "total_issues": total_issues,
            "critical_issues": critical_issues,
            "warnings": warnings,
            "recent_chapters": recent_chapters,
        }
        
        print(f"[DASHBOARD LOG] User {current_user.id} - total_stories: {stats['total_stories']}")
        print(f"[DASHBOARD LOG] User {current_user.id} - avg_continuity_score: {stats['avg_continuity_score']}")

        return stats
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
