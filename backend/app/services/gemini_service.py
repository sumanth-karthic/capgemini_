"""Gemini AI Service — wraps Gemini 2.5 Flash for story generation."""

import os
import json
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

LLM_MODEL = os.getenv("LLM_MODEL", "gemini-2.5-flash")


def _build_system_prompt(genre: str, tone: str, pov: str) -> str:
    """Build system prompt with story director controls."""
    return f"""You are a professional fiction co-writer AI. You help writers create compelling stories.

STORY DIRECTOR SETTINGS:
- Genre: {genre}
- Tone: {tone}
- Point of View: {pov}

RULES:
1. Always write in the specified POV consistently.
2. Match the tone throughout your writing.
3. Stay within the genre conventions while being creative.
4. Maintain consistency with all provided character descriptions, world rules, and timeline events.
5. Never contradict established story facts.
6. Use vivid, engaging prose appropriate for the genre and tone.
"""


def _creativity_to_temperature(creativity_level: int) -> float:
    """Map creativity level (1-10) to Gemini temperature (0.1-1.0)."""
    return max(0.1, min(1.0, creativity_level / 10.0))


async def generate_scene(
    prompt: str,
    context: str,
    genre: str = "Fantasy",
    tone: str = "Serious",
    pov: str = "Third Person",
    creativity_level: int = 5,
) -> str:
    """Generate a scene using Gemini with full context and director controls."""
    model = genai.GenerativeModel(
        model_name=LLM_MODEL,
        system_instruction=_build_system_prompt(genre, tone, pov),
    )

    full_prompt = f"""STORY CONTEXT:
{context}

WRITER'S REQUEST:
{prompt}

Generate a compelling scene based on the writer's request. Use the story context to maintain consistency. Write the scene in full prose."""

    response = await model.generate_content_async(
        full_prompt,
        generation_config=genai.types.GenerationConfig(
            temperature=_creativity_to_temperature(creativity_level),
            max_output_tokens=4096,
        ),
    )
    return response.text


async def generate_dialogue(
    prompt: str,
    context: str,
    characters: list[str],
    genre: str = "Fantasy",
    tone: str = "Serious",
    pov: str = "Third Person",
    creativity_level: int = 5,
) -> str:
    """Generate dialogue between characters."""
    model = genai.GenerativeModel(
        model_name=LLM_MODEL,
        system_instruction=_build_system_prompt(genre, tone, pov),
    )

    chars_str = ", ".join(characters) if characters else "the characters in the scene"
    full_prompt = f"""STORY CONTEXT:
{context}

CHARACTERS IN THIS DIALOGUE: {chars_str}

WRITER'S REQUEST:
{prompt}

Generate a dialogue scene between the specified characters. Each character should speak in their unique voice consistent with their established personality and traits."""

    response = await model.generate_content_async(
        full_prompt,
        generation_config=genai.types.GenerationConfig(
            temperature=_creativity_to_temperature(creativity_level),
            max_output_tokens=4096,
        ),
    )
    return response.text


async def generate_plot_suggestions(
    prompt: str,
    context: str,
    genre: str = "Fantasy",
    tone: str = "Serious",
    creativity_level: int = 5,
) -> str:
    """Generate plot suggestions based on current story state."""
    model = genai.GenerativeModel(
        model_name=LLM_MODEL,
        system_instruction=f"You are a creative story consultant specializing in {genre} fiction with a {tone} tone.",
    )

    full_prompt = f"""STORY CONTEXT:
{context}

WRITER'S REQUEST:
{prompt}

Provide 3-5 creative plot suggestions that:
1. Build on the existing narrative
2. Create compelling tension or conflict
3. Develop character arcs meaningfully
4. Respect established world rules and timeline

Format each suggestion with a title and brief description."""

    response = await model.generate_content_async(
        full_prompt,
        generation_config=genai.types.GenerationConfig(
            temperature=_creativity_to_temperature(creativity_level),
            max_output_tokens=2048,
        ),
    )
    return response.text


async def analyze_continuity(
    content: str,
    characters_context: str,
    timeline_context: str,
    world_rules_context: str,
) -> dict:
    """Analyze content for continuity issues. Returns scores and issues."""
    model = genai.GenerativeModel(
        model_name=LLM_MODEL,
        system_instruction="You are a meticulous story editor who checks for continuity errors. You must respond ONLY with valid JSON.",
    )

    full_prompt = f"""Analyze the following story content for continuity issues against the established story elements.

STORY CONTENT TO CHECK:
{content}

ESTABLISHED CHARACTERS:
{characters_context}

ESTABLISHED TIMELINE:
{timeline_context}

ESTABLISHED WORLD RULES:
{world_rules_context}

Check for:
1. CHARACTER CONSISTENCY: Do characters behave according to their established traits? Are descriptions consistent?
2. TIMELINE CONSISTENCY: Do events follow the established chronological order? Any time paradoxes?
3. WORLD RULE CONSISTENCY: Are the world's rules respected? Any violations?

Respond with this exact JSON format:
{{
    "character_score": <0-100>,
    "timeline_score": <0-100>,
    "world_rule_score": <0-100>,
    "overall_score": <0-100>,
    "issues": ["issue1", "issue2"],
    "suggestions": ["suggestion1", "suggestion2"]
}}

If everything is consistent, return high scores and empty issues/suggestions arrays."""

    response = await model.generate_content_async(
        full_prompt,
        generation_config=genai.types.GenerationConfig(
            temperature=0.1,
            max_output_tokens=2048,
        ),
    )

    try:
        text = response.text.strip()
        # Strip markdown code fences if present
        if text.startswith("```"):
            text = text.split("\n", 1)[1]
            text = text.rsplit("```", 1)[0]
        return json.loads(text)
    except (json.JSONDecodeError, IndexError):
        return {
            "character_score": 85,
            "timeline_score": 85,
            "world_rule_score": 85,
            "overall_score": 85,
            "issues": ["Could not parse continuity analysis"],
            "suggestions": ["Re-run continuity check"],
        }


async def generate_summary(content: str) -> str:
    """Generate a concise summary of chapter content."""
    model = genai.GenerativeModel(model_name=LLM_MODEL)

    prompt = f"""Summarize the following story chapter in 2-3 concise sentences. Focus on key events, character actions, and plot developments.

CHAPTER CONTENT:
{content}

SUMMARY:"""

    response = await model.generate_content_async(
        prompt,
        generation_config=genai.types.GenerationConfig(
            temperature=0.2,
            max_output_tokens=512,
        ),
    )
    return response.text


async def chat_with_story(message: str, context: str, genre: str = "Fantasy", tone: str = "Serious") -> str:
    """Chat about the story — answer questions, brainstorm, etc."""
    model = genai.GenerativeModel(
        model_name=LLM_MODEL,
        system_instruction=f"You are a helpful story co-writer assistant for a {genre} story with a {tone} tone. Use the provided context to give informed, creative responses.",
    )

    full_prompt = f"""STORY CONTEXT:
{context}

WRITER'S MESSAGE:
{message}"""

    response = await model.generate_content_async(
        full_prompt,
        generation_config=genai.types.GenerationConfig(
            temperature=0.7,
            max_output_tokens=2048,
        ),
    )
    return response.text
