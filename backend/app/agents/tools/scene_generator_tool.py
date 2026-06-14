"""SceneGeneratorTool — LangChain tool for generating story scenes."""

from langchain_core.tools import tool


@tool
def generate_scene(prompt: str, story_id: int = 1) -> str:
    """Generate a story scene based on a prompt and the current story context.
    This tool retrieves relevant context via RAG and generates a scene using the LLM.

    Args:
        prompt: Description of the scene to generate
        story_id: The ID of the story
    """
    return f"[SceneGeneratorTool] Generating scene for story {story_id}: {prompt}"


@tool
def generate_dialogue(prompt: str, characters: str, story_id: int = 1) -> str:
    """Generate dialogue between specified characters.

    Args:
        prompt: Description of the dialogue scene
        characters: Comma-separated character names
        story_id: The ID of the story
    """
    return f"[SceneGeneratorTool] Generating dialogue for {characters} in story {story_id}: {prompt}"
