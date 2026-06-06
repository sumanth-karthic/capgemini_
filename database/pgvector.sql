-- pgvector extension setup
CREATE EXTENSION IF NOT EXISTS vector;

-- IVFFlat indexes for fast cosine similarity search
-- Note: IVFFlat indexes require at least some data to be present before creation.
-- These indexes will be created after initial data load or can be created manually.
-- For MVP with small data, exact search is fast enough; indexes help at scale.
