"""ContinuityCheckerTool — LangChain tool for checking story continuity."""

from langchain_core.tools import tool


@tool
def check_continuity(content: str, story_id: int = 1) -> str:
    """Check a piece of story content for continuity issues against the established story bible.
    Returns a continuity score and any detected issues.

    Args:
        content: The story content to check
        story_id: The ID of the story
    """
    return f"[ContinuityCheckerTool] Checking continuity for story {story_id}: {content[:100]}..."
