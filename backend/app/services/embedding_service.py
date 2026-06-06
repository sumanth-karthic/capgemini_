"""Embedding Service — wraps Gemini text-embedding-004 for vector generation."""

import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "models/text-embedding-004")


async def generate_embedding(text: str) -> list[float]:
    """Generate a 768-dimensional embedding vector from text."""
    if not text or not text.strip():
        return [0.0] * 768

    result = genai.embed_content(
        model=EMBEDDING_MODEL,
        content=text,
        task_type="retrieval_document",
    )
    return result["embedding"]


async def generate_query_embedding(query: str) -> list[float]:
    """Generate an embedding optimized for similarity search queries."""
    if not query or not query.strip():
        return [0.0] * 768

    result = genai.embed_content(
        model=EMBEDDING_MODEL,
        content=query,
        task_type="retrieval_query",
    )
    return result["embedding"]
