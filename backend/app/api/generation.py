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
from app.services.groq_service import generate_scene, generate_dialogue, chat_with_story
from app.services.continuity_service import run_continuity_check
from app.services.summarization_service import summarize_and_embed_chapter
from fastapi import HTTPException
import groq
import traceback
import logging
import os
from app.models.user import User
from app.api.deps import get_current_user, verify_story_ownership

logger = logging.getLogger(__name__)
ENABLE_AUTO_REGENERATION = os.getenv("ENABLE_AUTO_REGENERATION", "false").lower() == "true"

def handle_llm_error(e: Exception, action: str):
    logger.error(f"Error during {action}: {e}")
    traceback.print_exc()
    if isinstance(e, groq.RateLimitError):
        raise HTTPException(status_code=429, detail="Groq API rate limit exceeded. Please wait and try again.")
    elif isinstance(e, groq.AuthenticationError):
        raise HTTPException(status_code=401, detail="Invalid Groq API key.")
    elif isinstance(e, groq.APIError):
        raise HTTPException(status_code=502, detail=f"Groq API error: {str(e)}")
    elif isinstance(e, HTTPException):
        raise e
    else:
        if action == "Retrieval":
            raise HTTPException(status_code=500, detail=f"Story context retrieval failed: {str(e)}")
        else:
            raise HTTPException(status_code=500, detail=f"{action} failed: {str(e)}")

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
async def api_generate_scene(
    data: GenerateSceneRequest, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Generate a scene with RAG context and director controls."""
    await verify_story_ownership(data.story_id, current_user.id, db)
    settings = await _get_story_settings(db, data.story_id)
    
    logger.info("Starting context retrieval for scene generation...")
    try:
        context = await assemble_context(db, data.story_id, data.prompt)
    except Exception as e:
        handle_llm_error(e, "Retrieval")
    logger.info("Context retrieval complete.")

    logger.info("Calling Groq API to generate scene...")
    try:
        content = await generate_scene(
            prompt=data.prompt,
            context=context,
            **settings,
        )
    except Exception as e:
        handle_llm_error(e, "Generation")
    logger.info("Scene generation complete.")

    return GenerationResponse(content=content)


@router.post("/generate-dialogue", response_model=GenerationResponse)
async def api_generate_dialogue(
    data: GenerateDialogueRequest, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Generate dialogue between characters."""
    await verify_story_ownership(data.story_id, current_user.id, db)
    settings = await _get_story_settings(db, data.story_id)
    
    logger.info("Starting context retrieval for dialogue generation...")
    try:
        context = await assemble_context(db, data.story_id, data.prompt)
    except Exception as e:
        handle_llm_error(e, "Retrieval")
    logger.info("Context retrieval complete.")

    logger.info("Calling Groq API to generate dialogue...")
    try:
        content = await generate_dialogue(
            prompt=data.prompt,
            context=context,
            characters=data.characters,
            **settings,
        )
    except Exception as e:
        handle_llm_error(e, "Generation")
    logger.info("Dialogue generation complete.")

    return GenerationResponse(content=content)


@router.post("/generate-story", response_model=GenerationResponse)
async def api_generate_story(
    data: GenerateStoryRequest, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Full story generation with validation-gated save workflow.

    1. Retrieve context via RAG
    2. Generate story with Groq LLM + director controls
    3. Run continuity validation
    4. If passed: save chapter, update memory
    5. If failed: return issues + suggestions
    """
    await verify_story_ownership(data.story_id, current_user.id, db)
    settings = await _get_story_settings(db, data.story_id)
    logger.info("Starting context retrieval for story generation...")
    try:
        context = await assemble_context(db, data.story_id, data.prompt)
    except Exception as e:
        handle_llm_error(e, "Retrieval")
    logger.info("Context retrieval complete.")

    # Generate content
    logger.info("Calling Groq API to generate story content...")
    try:
        content = await generate_scene(
            prompt=data.prompt,
            context=context,
            **settings,
        )
    except Exception as e:
        handle_llm_error(e, "Generation")
    logger.info("Story content generation complete.")

    # Run continuity check
    logger.info("Calling Groq API for continuity check...")
    try:
        continuity = await run_continuity_check(
            db=db,
            story_id=data.story_id,
            content=content,
        )
    except Exception as e:
        handle_llm_error(e, "Continuity Check")
    logger.info("Continuity check complete.")

    # Auto-regeneration loop
    if not continuity["passed"] and ENABLE_AUTO_REGENERATION:
        logger.info("Continuity failed. Auto-regeneration enabled. Retrying...")
        issues_text = "\n".join([f"- {i['type']} ({i['severity']}): {i['message']}" for i in continuity.get("issues", [])])
        retry_prompt = f"{data.prompt}\n\nIMPORTANT: The previous draft failed continuity validation. Fix these issues:\n{issues_text}"
        
        try:
            logger.info("Calling Groq API for auto-regenerated story content...")
            content = await generate_scene(
                prompt=retry_prompt,
                context=context,
                **settings,
            )
            logger.info("Auto-regenerated story content complete. Checking continuity...")
            continuity = await run_continuity_check(
                db=db,
                story_id=data.story_id,
                content=content,
            )
            logger.info("Auto-regenerated continuity check complete.")
        except Exception as e:
            handle_llm_error(e, "Auto-Regeneration")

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
        await db.commit()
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
            continuity_confidence=continuity.get("continuity_confidence", 0.0),
            validated_sources=continuity.get("validated_sources", {}),
        )

    return GenerationResponse(
        content=None,
        continuity_passed=continuity["passed"],
        continuity_score=continuity["scores"],
        continuity_confidence=continuity.get("continuity_confidence", 0.0),
        validated_sources=continuity.get("validated_sources", {}),
        issues=continuity.get("issues", []),
        suggestions=continuity.get("suggestions", []),
    )


@router.post("/chat", response_model=GenerationResponse)
async def api_chat(
    data: ChatRequest, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Chat with the AI co-writer about the story."""
    await verify_story_ownership(data.story_id, current_user.id, db)
    settings = await _get_story_settings(db, data.story_id)
    logger.info("Starting context retrieval for chat...")
    try:
        context = await assemble_context(db, data.story_id, data.message)
    except Exception as e:
        handle_llm_error(e, "Retrieval")
    logger.info("Context retrieval complete.")

    logger.info("Calling Groq API for chat response...")
    try:
        content = await chat_with_story(
            message=data.message,
            context=context,
            genre=settings["genre"],
            tone=settings["tone"],
        )
    except Exception as e:
        handle_llm_error(e, "Chat")
    logger.info("Chat response complete.")

    return GenerationResponse(content=content)
