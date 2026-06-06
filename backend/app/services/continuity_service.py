"""Continuity Service — scoring engine for story consistency validation."""

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.character import Character
from app.models.world_rule import WorldRule
from app.models.timeline import StoryTimeline
from app.models.continuity_report import ContinuityReport
from app.services.gemini_service import analyze_continuity


async def run_continuity_check(
    db: AsyncSession,
    story_id: int,
    content: str,
    chapter_id: int = None,
) -> dict:
    """Run full continuity check and store report."""

    # Gather story context
    chars_result = await db.execute(
        select(Character).where(Character.story_id == story_id)
    )
    characters = chars_result.scalars().all()
    characters_context = "\n".join(
        [f"- {c.name} ({c.role}): {c.description}. Traits: {c.traits}" for c in characters]
    ) or "No characters defined yet."

    timeline_result = await db.execute(
        select(StoryTimeline)
        .where(StoryTimeline.story_id == story_id)
        .order_by(StoryTimeline.event_order)
    )
    events = timeline_result.scalars().all()
    timeline_context = "\n".join(
        [f"- Event {e.event_order}: {e.event_title} — {e.event_description}" for e in events]
    ) or "No timeline events defined yet."

    rules_result = await db.execute(
        select(WorldRule).where(WorldRule.story_id == story_id)
    )
    rules = rules_result.scalars().all()
    world_rules_context = "\n".join(
        [f"- {r.rule_name} ({r.category}): {r.rule_description}" for r in rules]
    ) or "No world rules defined yet."

    # Run Gemini analysis
    analysis = await analyze_continuity(
        content=content,
        characters_context=characters_context,
        timeline_context=timeline_context,
        world_rules_context=world_rules_context,
    )

    # Store report
    report = ContinuityReport(
        story_id=story_id,
        chapter_id=chapter_id,
        report=analysis,
        character_score=analysis.get("character_score", 0),
        timeline_score=analysis.get("timeline_score", 0),
        world_rule_score=analysis.get("world_rule_score", 0),
        overall_score=analysis.get("overall_score", 0),
    )
    db.add(report)
    await db.flush()

    passed = analysis.get("overall_score", 0) >= 70

    return {
        "story_id": story_id,
        "scores": {
            "character_score": analysis.get("character_score", 0),
            "timeline_score": analysis.get("timeline_score", 0),
            "world_rule_score": analysis.get("world_rule_score", 0),
            "overall_score": analysis.get("overall_score", 0),
        },
        "passed": passed,
        "issues": analysis.get("issues", []),
        "suggestions": analysis.get("suggestions", []),
    }
