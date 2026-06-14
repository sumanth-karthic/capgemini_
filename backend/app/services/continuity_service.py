"""Continuity Service — scoring engine for story consistency validation."""

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.character import Character
from app.models.story_bible import StoryBible
from app.models.timeline import StoryTimeline
from app.models.continuity_report import ContinuityReport
from app.services.groq_service import analyze_continuity

from app.rag.retriever import retrieve_relevant_chapters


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

    bible_result = await db.execute(
        select(StoryBible).where(StoryBible.story_id == story_id)
    )
    bible_entries = bible_result.scalars().all()
    world_rules_context = "\n".join(
        [f"- {b.key} ({b.category}): {b.value}" for b in bible_entries]
    ) or "No world knowledge defined yet."

    # Gather previous chapters context for semantic validation
    try:
        prev_chapters = await retrieve_relevant_chapters(db, story_id, content, limit=3)
        previous_chapters_context = "\n".join([
            f"Chapter {c['chapter_number']}: {c['summary'] or str(c['content'])[:500]}"
            for c in prev_chapters
        ]) or "No previous chapters."
        num_prev_chapters = len(prev_chapters)
    except Exception:
        previous_chapters_context = "No previous chapters."
        num_prev_chapters = 0

    # Get total chapters
    try:
        from app.models.chapter import StoryChapter
        total_ch_result = await db.execute(
            select(StoryChapter).where(StoryChapter.story_id == story_id)
        )
        total_chapters = len(total_ch_result.scalars().all())
    except Exception:
        total_chapters = 0

    print("----- RETRIEVED CANON CONTEXT -----")
    print(f"Characters:\n{characters_context}")
    print(f"\nTimeline:\n{timeline_context}")
    print(f"\nWorld Rules:\n{world_rules_context}")
    print(f"\nPrevious Chapters:\n{previous_chapters_context}")
    print("-----------------------------------")

    # Calculate confidence and sources
    num_characters = len(characters)
    num_events = len(events)
    num_bible_entries = len(bible_entries)
    
    total_sources = num_characters + num_events + num_bible_entries + num_prev_chapters
    
    print(f"--- DEBUG Continuity Retrieval | Story ID: {story_id} ---")
    print("Story Bible:", num_bible_entries)
    print("Characters:", num_characters)
    print("Timeline:", num_events)
    print("Chapters:", num_prev_chapters)
    print("-----------------------------------------------------")

    continuity_confidence = min(1.0, total_sources / 10)
    validated_sources = {
        "characters": num_characters,
        "timeline_events": num_events,
        "story_bible_entries": num_bible_entries,
        "retrieved_chapters": num_prev_chapters,
        "total_chapters": total_chapters
    }

    # --- HYBRID LAYER 1: Rule-based validation ---
    layer1_issues = []
    
    if total_sources == 0:
        layer1_issues.append({
            "type": "retrieval_failure",
            "severity": "critical",
            "message": "No continuity context could be retrieved."
        })

    content_lower = content.lower()
    
    # 1. Character death check
    for c in characters:
        traits_desc = f"{c.traits} {c.description}".lower()
        if "dead" in traits_desc or "deceased" in traits_desc or "killed" in traits_desc:
            if c.name.lower() in content_lower:
                layer1_issues.append({
                    "type": "character_conflict",
                    "severity": "critical",
                    "message": f"Rule Violation: {c.name} is established as dead/deceased but is mentioned in the new content."
                })

    # --- HYBRID LAYER 2: Semantic (LLM) validation ---
    analysis = await analyze_continuity(
        content=content,
        characters_context=characters_context,
        timeline_context=timeline_context,
        world_rules_context=world_rules_context,
        previous_chapters_context=previous_chapters_context,
    )
    
    # Combine Layer 1 and Layer 2
    all_issues = layer1_issues + analysis.get("issues", [])
    
    # Deterministic programmatic scoring
    c_score = 100
    t_score = 100
    w_score = 100
    p_score = 100 # Plot score fallback
    overall_deduction = 0

    severity_penalties = {
        "critical": 50,
        "high": 35,
        "medium": 15,
        "low": 5
    }

    for issue in all_issues:
        penalty = severity_penalties.get(issue.get("severity", "low"), 5)
        itype = issue.get("type", "")
        
        if itype == "character_conflict":
            c_score -= penalty
        elif itype == "timeline_conflict":
            t_score -= penalty
        elif itype == "world_rule_violation":
            w_score -= penalty
        elif itype == "plot_inconsistency":
            p_score -= penalty
        elif itype == "system_error" or itype == "retrieval_failure":
            c_score = 0
            t_score = 0
            w_score = 0
            p_score = 0
            overall_deduction = 100
        
        overall_deduction += penalty

    analysis["character_score"] = max(0, min(100, c_score))
    analysis["timeline_score"] = max(0, min(100, t_score))
    analysis["world_rule_score"] = max(0, min(100, w_score))
    
    # Calculate overall score dynamically
    final_overall = max(0, min(100, 100 - overall_deduction))
    analysis["overall_score"] = final_overall
    analysis["issues"] = all_issues
    analysis["validated_sources"] = validated_sources
    analysis["continuity_confidence"] = continuity_confidence

    passed = final_overall >= 70
    if total_sources == 0 or overall_deduction >= 100:
        passed = False
        
    print(f"--- DEBUG Continuity Analysis | Story ID: {story_id} ---")
    print(f"Parsed Issues Count: {len(all_issues)}")
    print(f"Calculated Scores: C={c_score}, T={t_score}, W={w_score}, P={p_score}")
    print(f"Final Overall: {final_overall}")
    print(f"Passed: {passed}")
    print("-----------------------------------------------------")

    # Store report
    report = ContinuityReport(
        story_id=story_id,
        chapter_id=chapter_id,
        report=analysis,
        character_score=analysis["character_score"],
        timeline_score=analysis["timeline_score"],
        world_rule_score=analysis["world_rule_score"],
        overall_score=analysis["overall_score"],
    )
    db.add(report)
    await db.flush()
    await db.commit()

    return {
        "story_id": story_id,
        "scores": {
            "character_score": analysis["character_score"],
            "timeline_score": analysis["timeline_score"],
            "world_rule_score": analysis["world_rule_score"],
            "overall_score": analysis["overall_score"],
        },
        "passed": passed,
        "continuity_confidence": continuity_confidence,
        "validated_sources": validated_sources,
        "issues": analysis.get("issues", []),
        "suggestions": analysis.get("suggestions", []),
    }
