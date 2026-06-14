import asyncio
import os
from sqlalchemy import select, or_
from app.database.connection import async_session
from app.models.chapter import StoryChapter
from app.services.embedding_service import generate_embedding
from app.services.groq_service import generate_summary
from dotenv import load_dotenv

load_dotenv(override=True)

async def main():
    total_scanned = 0
    total_created = 0
    total_failures = 0

    async with async_session() as db:
        # Find chapters missing embeddings
        result = await db.execute(
            select(StoryChapter).where(
                or_(
                    StoryChapter.embedding == None,
                    StoryChapter.summary_embedding == None
                )
            )
        )
        chapters = result.scalars().all()
        total_scanned = len(chapters)

        print(f"Found {total_scanned} chapters needing embeddings backfill.")

        for c in chapters:
            print(f"Processing Chapter {c.id}: '{c.title}'")
            try:
                if not c.summary:
                    print("  -> Summary missing, generating summary...")
                    c.summary = await generate_summary(c.content)
                
                content_embedding = await generate_embedding(c.content[:8000])
                summary_embedding = await generate_embedding(c.summary)

                c.embedding = content_embedding
                c.summary_embedding = summary_embedding
                
                db.add(c)

                print(f"  -> SUCCESS! Vector dimensions: Content({len(content_embedding)}), Summary({len(summary_embedding)})")
                total_created += 1

            except Exception as e:
                print(f"  -> FAILURE: {e}")
                total_failures += 1

        if total_created > 0:
            await db.commit()
            print("\nUpdates committed to the database.")
        else:
            await db.rollback()

    print("\n--- BACKFILL COMPLETE ---")
    print(f"Total chapters scanned: {total_scanned}")
    print(f"Total embeddings created: {total_created}")
    print(f"Total failures: {total_failures}")

if __name__ == "__main__":
    asyncio.run(main())
