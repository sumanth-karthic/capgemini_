"""Characters API routes."""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database.connection import get_db
from app.models.character import Character
from app.schemas.character import CharacterCreate, CharacterUpdate, CharacterResponse
from app.services.embedding_service import generate_embedding

router = APIRouter(prefix="/characters", tags=["characters"])


@router.post("/create", response_model=CharacterResponse)
async def create_character(data: CharacterCreate, db: AsyncSession = Depends(get_db)):
    """Create a character and generate its embedding."""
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
):
    """List characters, optionally filtered by story."""
    query = select(Character)
    if story_id:
        query = query.where(Character.story_id == story_id)
    result = await db.execute(query.order_by(Character.created_at.desc()))
    return result.scalars().all()


@router.get("/{character_id}", response_model=CharacterResponse)
async def get_character(character_id: int, db: AsyncSession = Depends(get_db)):
    """Get a character by ID."""
    result = await db.execute(select(Character).where(Character.id == character_id))
    character = result.scalar_one_or_none()
    if not character:
        raise HTTPException(status_code=404, detail="Character not found")
    return character


@router.put("/{character_id}", response_model=CharacterResponse)
async def update_character(character_id: int, data: CharacterUpdate, db: AsyncSession = Depends(get_db)):
    """Update a character and regenerate its embedding."""
    result = await db.execute(select(Character).where(Character.id == character_id))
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
