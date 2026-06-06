"""Generation API routes — scene, dialogue, full story, and chat."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database.connection import get_db
from app.models.story import Story
from app.models.chapter import StoryChapter
from app.schemas.generation import (
    GenerateSceneRequest, GenerateDialogueRequest,
    GenerateStoryRequest, ChatRequest, GenerationResponse,
)
from app.rag.context_assembler import assemble_context
from app.services.gemini_service import generate_scene, generate_dialogue, chat_with_story
from app.services.continuity_service import run_continuity_check
from app.services.summarization_service import summarize_and_embed_chapter

router = APIRouter(tags=["generation"])


async def _get_story_settings(db: AsyncSession, story_id: int) -> dict:
    """Get story director settings."""
    result = await db.execute(select(Story).where(Story.id == story_id))
    story = result.scalar_one_or_none()
    if story:
        return {
            "genre": story.genre or "Fantasy",
            "tone": story.tone or "Serious",
            "pov": story.pov or "Third Person",
            "creativity_level": story.creativity_level or 5,
        }
    return {"genre": "Fantasy", "tone": "Serious", "pov": "Third Person", "creativity_level": 5}


@router.post("/generate-scene", response_model=GenerationResponse)
async def api_generate_scene(data: GenerateSceneRequest, db: AsyncSession = Depends(get_db)):
    """Generate a scene with RAG context and director controls."""
    settings = await _get_story_settings(db, data.story_id)
    context = await assemble_context(db, data.story_id, data.prompt)

    content = await generate_scene(
        prompt=data.prompt,
        context=context,
        **settings,
    )

    return GenerationResponse(content=content)


@router.post("/generate-dialogue", response_model=GenerationResponse)
async def api_generate_dialogue(data: GenerateDialogueRequest, db: AsyncSession = Depends(get_db)):
    """Generate dialogue between characters."""
    settings = await _get_story_settings(db, data.story_id)
    context = await assemble_context(db, data.story_id, data.prompt)

    content = await generate_dialogue(
        prompt=data.prompt,
        context=context,
        characters=data.characters,
        **settings,
    )

    return GenerationResponse(content=content)


@router.post("/generate-story", response_model=GenerationResponse)
async def api_generate_story(data: GenerateStoryRequest, db: AsyncSession = Depends(get_db)):
    """Full story generation with validation-gated save workflow.

    1. Retrieve context via RAG
    2. Generate story with Gemini + director controls
    3. Run continuity validation
    4. If passed: save chapter, update memory
    5. If failed: return issues + suggestions
    """
    settings = await _get_story_settings(db, data.story_id)
    context = await assemble_context(db, data.story_id, data.prompt)

    # Generate content
    content = await generate_scene(
        prompt=data.prompt,
        context=context,
        **settings,
    )

    # Run continuity check
    continuity = await run_continuity_check(
        db=db,
        story_id=data.story_id,
        content=content,
    )

    if continuity["passed"] and data.auto_save:
        # Determine chapter number
        chapter_number = data.chapter_number
        if not chapter_number:
            result = await db.execute(
                select(StoryChapter)
                .where(StoryChapter.story_id == data.story_id)
                .order_by(StoryChapter.chapter_number.desc())
            )
            last = result.scalars().first()
            chapter_number = (last.chapter_number + 1) if last else 1

        # Save chapter
        chapter = StoryChapter(
            story_id=data.story_id,
            chapter_number=chapter_number,
            title=f"Chapter {chapter_number}",
            content=content,
        )
        db.add(chapter)
        await db.flush()
        await db.refresh(chapter)

        # Auto-summarize
        try:
            result = await summarize_and_embed_chapter(db, chapter.id)
            summary = result.get("summary")
        except Exception:
            summary = None

        return GenerationResponse(
            content=content,
            summary=summary,
            continuity_passed=True,
            continuity_score=continuity["scores"],
        )

    return GenerationResponse(
        content=content,
        continuity_passed=continuity["passed"],
        continuity_score=continuity["scores"],
        issues=continuity.get("issues", []),
        suggestions=continuity.get("suggestions", []),
    )


@router.post("/chat", response_model=GenerationResponse)
async def api_chat(data: ChatRequest, db: AsyncSession = Depends(get_db)):
    """Chat with the AI co-writer about the story."""
    settings = await _get_story_settings(db, data.story_id)
    context = await assemble_context(db, data.story_id, data.message)

    content = await chat_with_story(
        message=data.message,
        context=context,
        genre=settings["genre"],
        tone=settings["tone"],
    )

    return GenerationResponse(content=content)
