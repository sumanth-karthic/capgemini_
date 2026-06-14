"""RAG Retriever — pgvector similarity search with summary-first strategy."""

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, text
from app.models.character import Character
from app.models.chapter import StoryChapter
from app.models.world_rule import WorldRule
from app.models.story_bible import StoryBible
from app.models.timeline import StoryTimeline
from app.services.embedding_service import generate_query_embedding


async def retrieve_relevant_characters(
    db: AsyncSession, story_id: int, query: str, limit: int = 5
) -> list[dict]:
    """Retrieve characters most relevant to the query via embedding similarity."""
    query_embedding = await generate_query_embedding(query)

    sql = text("""
        SELECT id, name, role, description, backstory, traits,
               1 - (embedding <=> CAST(:query_embedding AS vector)) as similarity
        FROM characters
        WHERE story_id = :story_id AND embedding IS NOT NULL
        ORDER BY embedding <=> CAST(:query_embedding AS vector)
        LIMIT :limit
    """)

    result = await db.execute(sql, {
        "story_id": story_id,
        "query_embedding": str(query_embedding),
        "limit": limit,
    })
    rows = result.fetchall()

    return [
        {"id": r[0], "name": r[1], "role": r[2], "description": r[3],
         "backstory": r[4], "traits": r[5], "similarity": float(r[6])}
        for r in rows
    ]


async def retrieve_relevant_chapters(
    db: AsyncSession, story_id: int, query: str, limit: int = 3
) -> list[dict]:
    """Summary-first retrieval: search summaries first, then full content."""
    query_embedding = await generate_query_embedding(query)

    # First try summary embeddings
    sql = text("""
        SELECT id, chapter_number, title, summary, content,
               1 - (summary_embedding <=> CAST(:query_embedding AS vector)) as similarity
        FROM story_chapters
        WHERE story_id = :story_id AND summary_embedding IS NOT NULL
        ORDER BY summary_embedding <=> CAST(:query_embedding AS vector)
        LIMIT :limit
    """)

    result = await db.execute(sql, {
        "story_id": story_id,
        "query_embedding": str(query_embedding),
        "limit": limit,
    })
    rows = result.fetchall()

    if rows:
        return [
            {"id": r[0], "chapter_number": r[1], "title": r[2],
             "summary": r[3], "content": r[4], "similarity": float(r[5])}
            for r in rows
        ]

    # Fallback to full content embeddings
    sql = text("""
        SELECT id, chapter_number, title, summary, content,
               1 - (embedding <=> CAST(:query_embedding AS vector)) as similarity
        FROM story_chapters
        WHERE story_id = :story_id AND embedding IS NOT NULL
        ORDER BY embedding <=> CAST(:query_embedding AS vector)
        LIMIT :limit
    """)

    result = await db.execute(sql, {
        "story_id": story_id,
        "query_embedding": str(query_embedding),
        "limit": limit,
    })
    rows = result.fetchall()

    return [
        {"id": r[0], "chapter_number": r[1], "title": r[2],
         "summary": r[3], "content": r[4], "similarity": float(r[5])}
        for r in rows
    ]


async def retrieve_relevant_world_rules(
    db: AsyncSession, story_id: int, query: str, limit: int = 5
) -> list[dict]:
    """Retrieve world rules most relevant to the query."""
    query_embedding = await generate_query_embedding(query)

    sql = text("""
        SELECT id, category, rule_name, rule_description,
               1 - (embedding <=> CAST(:query_embedding AS vector)) as similarity
        FROM world_rules
        WHERE story_id = :story_id AND embedding IS NOT NULL
        ORDER BY embedding <=> CAST(:query_embedding AS vector)
        LIMIT :limit
    """)

    result = await db.execute(sql, {
        "story_id": story_id,
        "query_embedding": str(query_embedding),
        "limit": limit,
    })
    rows = result.fetchall()

    return [
        {"id": r[0], "category": r[1], "rule_name": r[2],
         "rule_description": r[3], "similarity": float(r[4])}
        for r in rows
    ]


async def retrieve_relevant_bible_entries(
    db: AsyncSession, story_id: int, query: str, limit: int = 5
) -> list[dict]:
    """Retrieve story bible entries relevant to the query."""
    query_embedding = await generate_query_embedding(query)

    sql = text("""
        SELECT id, category, key, value,
               1 - (embedding <=> CAST(:query_embedding AS vector)) as similarity
        FROM story_bible
        WHERE story_id = :story_id AND embedding IS NOT NULL
        ORDER BY embedding <=> CAST(:query_embedding AS vector)
        LIMIT :limit
    """)

    result = await db.execute(sql, {
        "story_id": story_id,
        "query_embedding": str(query_embedding),
        "limit": limit,
    })
    rows = result.fetchall()

    return [
        {"id": r[0], "category": r[1], "key": r[2],
         "value": r[3], "similarity": float(r[4])}
        for r in rows
    ]


async def retrieve_all_characters(db: AsyncSession, story_id: int) -> list[dict]:
    """Retrieve all characters for a story (no embedding filter)."""
    result = await db.execute(
        select(Character).where(Character.story_id == story_id)
    )
    characters = result.scalars().all()
    return [
        {"id": c.id, "name": c.name, "role": c.role,
         "description": c.description, "backstory": c.backstory, "traits": c.traits}
        for c in characters
    ]


async def retrieve_all_world_rules(db: AsyncSession, story_id: int) -> list[dict]:
    """Retrieve all world rules for a story."""
    result = await db.execute(
        select(WorldRule).where(WorldRule.story_id == story_id)
    )
    rules = result.scalars().all()
    return [
        {"id": r.id, "category": r.category, "rule_name": r.rule_name,
         "rule_description": r.rule_description}
        for r in rules
    ]


async def retrieve_timeline(db: AsyncSession, story_id: int) -> list[dict]:
    """Retrieve full timeline for a story."""
    result = await db.execute(
        select(StoryTimeline)
        .where(StoryTimeline.story_id == story_id)
        .order_by(StoryTimeline.event_order)
    )
    events = result.scalars().all()
    return [
        {"id": e.id, "event_title": e.event_title,
         "event_description": e.event_description, "event_order": e.event_order}
        for e in events
    ]
