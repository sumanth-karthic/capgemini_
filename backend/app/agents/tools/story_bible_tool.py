"""StoryBibleTool — LangChain tool for querying and updating the story bible."""

from langchain_core.tools import tool


@tool
def story_bible_query(query: str, story_id: int = 1) -> str:
    """Query the story bible for information about characters, world rules, timeline, and established facts.
    Use this tool when you need to look up established story facts before generating content.

    Args:
        query: The question or search query about the story
        story_id: The ID of the story to query
    """
    return f"[StoryBibleTool] Querying story bible for story {story_id}: {query}"


@tool
def story_bible_update(story_id: int, category: str, key: str, value: str) -> str:
    """Update the story bible with new information after generating content.
    Use this to record new facts, character developments, or world-building details.

    Args:
        story_id: The ID of the story
        category: Category (characters, world, timeline, plot)
        key: The key/name of the entry
        value: The value/description to store
    """
    return f"[StoryBibleTool] Updated story bible: [{category}] {key} = {value}"
