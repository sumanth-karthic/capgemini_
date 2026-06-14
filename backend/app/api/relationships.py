"""Relationships API routes."""

import logging
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database.connection import get_db
from app.models.relationship import Relationship
from app.models.user import User
from app.schemas.story import RelationshipCreate, RelationshipResponse
from app.api.deps import get_current_user, verify_story_ownership

router = APIRouter(prefix="/relationships", tags=["relationships"])
logger = logging.getLogger(__name__)


@router.post("/create", response_model=RelationshipResponse)
async def create_relationship(
    data: RelationshipCreate, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a character relationship."""
    await verify_story_ownership(data.story_id, current_user.id, db)

    rel = Relationship(
        story_id=data.story_id,
        character1_id=data.character1_id,
        character2_id=data.character2_id,
        relationship_type=data.relationship_type,
        description=data.description,
    )
    db.add(rel)
    await db.flush()
    await db.refresh(rel)
    return rel


@router.get("/{story_id}", response_model=list[RelationshipResponse])
async def get_relationships(
    story_id: int, 
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all relationships for a story."""
    await verify_story_ownership(story_id, current_user.id, db)

    result = await db.execute(
        select(Relationship).where(Relationship.story_id == story_id)
    )
    return result.scalars().all()
