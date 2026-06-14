"""Summarization Service — auto-generates chapter summaries and their embeddings."""

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.chapter import StoryChapter
from app.services.groq_service import generate_summary
from app.services.embedding_service import generate_embedding


async def summarize_and_embed_chapter(db: AsyncSession, chapter_id: int) -> dict:
    """Generate summary for a chapter, embed it, and store both."""
    result = await db.execute(select(StoryChapter).where(StoryChapter.id == chapter_id))
    chapter = result.scalar_one_or_none()

    if not chapter or not chapter.content:
        return {"summary": None, "embedded": False}

    # Generate summary via Groq
    summary = await generate_summary(chapter.content)
    chapter.summary = summary

    # Generate embeddings for both full content and summary
    content_embedding = await generate_embedding(chapter.content[:8000])
    summary_embedding = await generate_embedding(summary)

    chapter.embedding = content_embedding
    chapter.summary_embedding = summary_embedding

    await db.flush()
    await db.commit()

    return {"summary": summary, "embedded": True}
