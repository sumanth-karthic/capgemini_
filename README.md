# StoryVerse AI — Story Co-Writer Agent

An AI-powered writing assistant that helps writers create compelling, consistent stories using RAG, continuity checking, and story bible management.

## Tech Stack

| Component      | Technology                                  |
|----------------|---------------------------------------------|
| Frontend       | Next.js 15 + React + TailwindCSS            |
| Backend        | FastAPI + Python                             |
| AI Model       | Llama 3.3 70B via Groq                       |
| Embeddings     | all-MiniLM-L6-v2 (384d, local)               |
| Agent          | LangChain (3 tools)                          |
| Database       | PostgreSQL + pgvector                        |
| RAG Strategy   | Summary-first retrieval                      |
| Deployment     | Docker Compose                               |

## Features

- **Story Generation** — Scene and dialogue generation with director controls (genre, tone, POV, creativity)
- **Continuity Checking** — Hybrid rule-based + LLM validation against established story elements
- **RAG Retrieval** — Summary-first pgvector similarity search for context assembly
- **Story Bible** — Persistent world rules, locations, organizations, and plot notes
- **Character Management** — Track character traits, backstories, relationships, and arcs
- **Timeline Tracking** — Chronological event ordering and conflict detection
- **AI Chat** — Brainstorm and discuss your story with the AI co-writer

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Groq API key ([get one here](https://console.groq.com))

### Setup

```bash
# Clone the repository
git clone <repo-url>
cd story-co-writer-agent

# Set your Groq API key
cp backend/.env.example backend/.env
# Edit backend/.env and set GROQ_API_KEY

# Start all services
docker-compose up --build
```

### Access
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## Environment Variables

| Variable                  | Description                          | Default                              |
|---------------------------|--------------------------------------|--------------------------------------|
| `GROQ_API_KEY`            | Groq API key for LLM inference       | *(required)*                         |
| `DATABASE_URL`            | PostgreSQL connection string         | `postgresql+asyncpg://...`           |
| `LLM_MODEL`              | Groq model name                      | `llama-3.3-70b-versatile`            |
| `EMBEDDING_MODEL`        | HuggingFace model for embeddings     | `sentence-transformers/all-MiniLM-L6-v2` |
| `ENABLE_AUTO_REGENERATION`| Auto-retry on continuity failure     | `false`                              |

## Architecture

```
Frontend (Next.js) → Backend API (FastAPI) → Groq LLM + Local Embeddings
                                           → PostgreSQL + pgvector (RAG)
                                           → LangChain Agent (3 tools)
```

## Database Setup

The database is initialized automatically by Docker Compose using three files, executed in order:

| Order | File | Purpose |
|-------|------|---------|
| 01 | `database/pgvector.sql` | Enables the `vector` extension |
| 02 | `database/schema.sql` | Creates all tables, indexes, and default admin user |
| 03 | `database/seed.sql` | Loads demo story data ("The Shattered Crown") |

No manual migration steps are needed. A fresh `docker-compose up --build` initializes everything.

> **Default credentials:** username `admin` / password `admin123` — change in production.