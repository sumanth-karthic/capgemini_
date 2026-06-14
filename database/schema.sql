-- Story Co-Writer Agent: Database Schema
-- PostgreSQL + pgvector
-- Run order: 01-pgvector.sql → 02-schema.sql → 03-seed.sql

-- ============================================
-- USERS (Authentication)
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Default admin user (password: admin123)
-- Change this password immediately in production.
INSERT INTO users (username, password_hash)
VALUES ('admin', '$2b$12$tpFdmzO7Z6aJ6PJTUHvGkeHUFhiyqQWrZ1c1Zal/hXxFAIRJKlpQu')
ON CONFLICT (username) DO NOTHING;

-- ============================================
-- STORIES
-- ============================================
CREATE TABLE IF NOT EXISTS stories (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    genre VARCHAR(100) DEFAULT 'Fantasy',
    tone VARCHAR(100) DEFAULT 'Serious',
    pov VARCHAR(50) DEFAULT 'Third Person',
    creativity_level INTEGER DEFAULT 5 CHECK (creativity_level >= 1 AND creativity_level <= 10),
    synopsis TEXT,
    setting TEXT,
    status VARCHAR(50) DEFAULT 'draft',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- CHARACTERS
-- ============================================
CREATE TABLE IF NOT EXISTS characters (
    id SERIAL PRIMARY KEY,
    story_id INTEGER NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(100) DEFAULT 'supporting',
    description TEXT,
    backstory TEXT,
    traits JSONB DEFAULT '[]'::jsonb,
    embedding vector(384),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- RELATIONSHIPS
-- ============================================
CREATE TABLE IF NOT EXISTS relationships (
    id SERIAL PRIMARY KEY,
    story_id INTEGER NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    character1_id INTEGER NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
    character2_id INTEGER NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
    relationship_type VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- WORLD RULES
-- ============================================
CREATE TABLE IF NOT EXISTS world_rules (
    id SERIAL PRIMARY KEY,
    story_id INTEGER NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    category VARCHAR(100) NOT NULL,
    rule_name VARCHAR(255) NOT NULL,
    rule_description TEXT NOT NULL,
    embedding vector(384),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- STORY CHAPTERS
-- ============================================
CREATE TABLE IF NOT EXISTS story_chapters (
    id SERIAL PRIMARY KEY,
    story_id INTEGER NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    chapter_number INTEGER NOT NULL,
    title VARCHAR(255),
    content TEXT,
    summary TEXT,
    embedding vector(384),
    summary_embedding vector(384),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- STORY BIBLE
-- ============================================
CREATE TABLE IF NOT EXISTS story_bible (
    id SERIAL PRIMARY KEY,
    story_id INTEGER NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    category VARCHAR(100) NOT NULL,
    key VARCHAR(255) NOT NULL,
    value TEXT NOT NULL,
    embedding vector(384),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- STORY TIMELINE
-- ============================================
CREATE TABLE IF NOT EXISTS story_timeline (
    id SERIAL PRIMARY KEY,
    story_id INTEGER NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    chapter_id INTEGER REFERENCES story_chapters(id) ON DELETE SET NULL,
    event_title VARCHAR(255) NOT NULL,
    event_description TEXT,
    event_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- CONTINUITY REPORTS
-- ============================================
CREATE TABLE IF NOT EXISTS continuity_reports (
    id SERIAL PRIMARY KEY,
    story_id INTEGER NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    chapter_id INTEGER REFERENCES story_chapters(id) ON DELETE SET NULL,
    report JSONB DEFAULT '{}'::jsonb,
    character_score INTEGER DEFAULT 0,
    timeline_score INTEGER DEFAULT 0,
    world_rule_score INTEGER DEFAULT 0,
    overall_score INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- CHARACTER ARCS (Optional)
-- ============================================
CREATE TABLE IF NOT EXISTS character_arcs (
    id SERIAL PRIMARY KEY,
    character_id INTEGER NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
    story_id INTEGER NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    chapter_id INTEGER REFERENCES story_chapters(id) ON DELETE SET NULL,
    arc_stage VARCHAR(100) NOT NULL,
    description TEXT,
    emotional_state VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX idx_stories_user_id ON stories(user_id);
CREATE INDEX idx_characters_story_id ON characters(story_id);
CREATE INDEX idx_relationships_story_id ON relationships(story_id);
CREATE INDEX idx_world_rules_story_id ON world_rules(story_id);
CREATE INDEX idx_story_chapters_story_id ON story_chapters(story_id);
CREATE INDEX idx_story_bible_story_id ON story_bible(story_id);
CREATE INDEX idx_story_timeline_story_id ON story_timeline(story_id);
CREATE INDEX idx_story_timeline_order ON story_timeline(story_id, event_order);
CREATE INDEX idx_continuity_reports_story_id ON continuity_reports(story_id);
CREATE INDEX idx_character_arcs_story_id ON character_arcs(story_id);
CREATE INDEX idx_character_arcs_character_id ON character_arcs(character_id);
