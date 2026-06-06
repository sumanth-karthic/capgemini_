"""World Rules API routes."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database.connection import get_db
from app.models.world_rule import WorldRule
from app.schemas.story import WorldRuleCreate, WorldRuleResponse
from app.services.embedding_service import generate_embedding

router = APIRouter(prefix="/world-rules", tags=["world-rules"])


@router.post("/create", response_model=WorldRuleResponse)
async def create_world_rule(data: WorldRuleCreate, db: AsyncSession = Depends(get_db)):
    """Create a world rule with embedding."""
    embed_text = f"{data.rule_name} ({data.category}): {data.rule_description}"
    embedding = await generate_embedding(embed_text)

    rule = WorldRule(
        story_id=data.story_id,
        category=data.category,
        rule_name=data.rule_name,
        rule_description=data.rule_description,
        embedding=embedding,
    )
    db.add(rule)
    await db.flush()
    await db.refresh(rule)
    return rule


@router.get("/{story_id}", response_model=list[WorldRuleResponse])
async def get_world_rules(story_id: int, db: AsyncSession = Depends(get_db)):
    """Get all world rules for a story."""
    result = await db.execute(
        select(WorldRule).where(WorldRule.story_id == story_id)
    )
    return result.scalars().all()
