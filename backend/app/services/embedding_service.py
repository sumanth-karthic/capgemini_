"""Embedding Service — wraps HuggingFace sentence-transformers for local vector generation."""

import os
from sentence_transformers import SentenceTransformer
from dotenv import load_dotenv

load_dotenv(override=True)

EMBEDDING_MODEL_NAME = os.getenv("EMBEDDING_MODEL", "sentence-transformers/all-MiniLM-L6-v2")
EMBEDDING_DIM = 384  # all-MiniLM-L6-v2 output dimension

# Load model once at module level (lazy singleton)
_model: SentenceTransformer | None = None


def _get_model() -> SentenceTransformer:
    """Get or create the SentenceTransformer model."""
    global _model
    if _model is None:
        print(f"Loading embedding model: {EMBEDDING_MODEL_NAME}")
        _model = SentenceTransformer(EMBEDDING_MODEL_NAME)
        print(f"Embedding model loaded. Dimension: {_model.get_sentence_embedding_dimension()}")
    return _model


async def generate_embedding(text: str) -> list[float]:
    """Generate a 384-dimensional embedding vector from text."""
    if not text or not text.strip():
        return [0.0] * EMBEDDING_DIM

    model = _get_model()
    print(f"Embedding Model: {EMBEDDING_MODEL_NAME}")

    embedding = model.encode(text, convert_to_numpy=True)
    return embedding.tolist()


async def generate_query_embedding(query: str) -> list[float]:
    """Generate an embedding optimized for similarity search queries."""
    if not query or not query.strip():
        return [0.0] * EMBEDDING_DIM

    model = _get_model()
    print(f"Embedding Model: {EMBEDDING_MODEL_NAME}")

    embedding = model.encode(query, convert_to_numpy=True)
    return embedding.tolist()
