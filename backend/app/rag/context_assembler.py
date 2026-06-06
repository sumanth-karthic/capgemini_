"""Context Assembler — builds structured prompts from retrieved RAG context."""

from sqlalchemy.ext.asyncio import AsyncSession
from app.rag.retriever import (
    retrieve_relevant_characters,
    retrieve_relevant_chapters,
    retrieve_relevant_world_rules,
    retrieve_relevant_bible_entries,
    retrieve_all_characters,
    retrieve_all_world_rules,
    retrieve_timeline,
)


async def assemble_context(db: AsyncSession, story_id: int, query: str) -> str:
    """Assemble full story context for Gemini generation.

    Uses RAG for semantic retrieval where embeddings exist,
    falls back to full retrieval for complete context.
    """
    sections = []

    # 1. Characters — get all for consistency, plus RAG-relevant ones
    all_chars = await retrieve_all_characters(db, story_id)
    if all_chars:
        chars_text = "\n".join([
            f"  - {c['name']} ({c['role']}): {c['description'] or 'No description'}. "
            f"Traits: {', '.join(c['traits']) if c['traits'] else 'None'}. "
            f"Backstory: {c['backstory'] or 'Unknown'}"
            for c in all_chars
        ])
        sections.append(f"=== CHARACTERS ===\n{chars_text}")

    # 2. World Rules — full list
    all_rules = await retrieve_all_world_rules(db, story_id)
    if all_rules:
        rules_text = "\n".join([
            f"  - {r['rule_name']} [{r['category']}]: {r['rule_description']}"
            for r in all_rules
        ])
        sections.append(f"=== WORLD RULES ===\n{rules_text}")

    # 3. Timeline — chronological events
    timeline = await retrieve_timeline(db, story_id)
    if timeline:
        timeline_text = "\n".join([
            f"  {e['event_order']}. {e['event_title']}: {e['event_description'] or ''}"
            for e in timeline
        ])
        sections.append(f"=== TIMELINE ===\n{timeline_text}")

    # 4. Previous chapters — summary-first RAG
    try:
        chapters = await retrieve_relevant_chapters(db, story_id, query, limit=3)
        if chapters:
            chaps_text = "\n".join([
                f"  Chapter {c['chapter_number']} ({c['title'] or 'Untitled'}): "
                f"{c['summary'] or c['content'][:500] if c['content'] else 'No content'}"
                for c in chapters
            ])
            sections.append(f"=== PREVIOUS CHAPTERS (summaries) ===\n{chaps_text}")
    except Exception:
        pass  # No embeddings yet, skip RAG chapters

    # 5. Story Bible — RAG retrieval
    try:
        bible = await retrieve_relevant_bible_entries(db, story_id, query, limit=5)
        if bible:
            bible_text = "\n".join([
                f"  - [{b['category']}] {b['key']}: {b['value']}"
                for b in bible
            ])
            sections.append(f"=== STORY BIBLE ===\n{bible_text}")
    except Exception:
        pass  # No embeddings yet

    return "\n\n".join(sections) if sections else "No story context available yet. This is a new story."
