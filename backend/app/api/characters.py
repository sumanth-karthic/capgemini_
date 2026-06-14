import logging
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database.connection import get_db
from app.models.character import Character
from app.models.story import Story
from app.models.user import User
from app.schemas.character import CharacterCreate, CharacterUpdate, CharacterResponse
from app.services.embedding_service import generate_embedding
from app.api.deps import get_current_user, verify_story_ownership

router = APIRouter(prefix="/characters", tags=["characters"])
logger = logging.getLogger(__name__)


@router.post("/create", response_model=CharacterResponse)
async def create_character(
    data: CharacterCreate, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a character and generate its embedding."""
    await verify_story_ownership(data.story_id, current_user.id, db)
    
    # Build text for embedding
    embed_text = f"{data.name} ({data.role}): {data.description or ''}. {data.backstory or ''}. Traits: {', '.join(data.traits)}"
    embedding = await generate_embedding(embed_text)

    character = Character(
        story_id=data.story_id,
        name=data.name,
        role=data.role,
        description=data.description,
        backstory=data.backstory,
        traits=data.traits,
        embedding=embedding,
    )
    db.add(character)
    await db.flush()
    await db.refresh(character)
    return character


@router.get("", response_model=list[CharacterResponse])
async def list_characters(
    story_id: int = Query(None, description="Filter by story ID"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List characters, optionally filtered by story."""
    if story_id:
        await verify_story_ownership(story_id, current_user.id, db)
        
    query = select(Character).join(Story, Character.story_id == Story.id).where(Story.user_id == current_user.id)
    if story_id:
        query = query.where(Character.story_id == story_id)
        
    result = await db.execute(query.order_by(Character.created_at.desc()))
    return result.scalars().all()


@router.get("/{character_id}", response_model=CharacterResponse)
async def get_character(
    character_id: int, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a character by ID."""
    result = await db.execute(
        select(Character)
        .join(Story, Character.story_id == Story.id)
        .where(Character.id == character_id)
        .where(Story.user_id == current_user.id)
    )
    character = result.scalar_one_or_none()
    if not character:
        raise HTTPException(status_code=404, detail="Character not found")
    return character


@router.put("/{character_id}", response_model=CharacterResponse)
async def update_character(
    character_id: int, 
    data: CharacterUpdate, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update a character and regenerate its embedding."""
    result = await db.execute(
        select(Character)
        .join(Story, Character.story_id == Story.id)
        .where(Character.id == character_id)
        .where(Story.user_id == current_user.id)
    )
    character = result.scalar_one_or_none()
    if not character:
        raise HTTPException(status_code=404, detail="Character not found")

    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(character, key, value)

    # Regenerate embedding
    embed_text = f"{character.name} ({character.role}): {character.description or ''}. {character.backstory or ''}. Traits: {', '.join(character.traits or [])}"
    character.embedding = await generate_embedding(embed_text)

    await db.flush()
    await db.refresh(character)
    return character


@router.delete("/{character_id}")
async def delete_character(
    character_id: int, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a character."""
    result = await db.execute(
        select(Character)
        .join(Story, Character.story_id == Story.id)
        .where(Character.id == character_id)
        .where(Story.user_id == current_user.id)
    )
    character = result.scalar_one_or_none()
    if not character:
        raise HTTPException(status_code=404, detail="Character not found")

    await db.delete(character)
    await db.flush()
    return {"message": "Character deleted"}
