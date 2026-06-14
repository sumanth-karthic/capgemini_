"""Groq AI Service — wraps Groq-hosted LLMs for story generation."""

import os
import json
from groq import AsyncGroq
from dotenv import load_dotenv
from pydantic import BaseModel, Field

load_dotenv(override=True)

LLM_MODEL = os.getenv("LLM_MODEL", "llama-3.3-70b-versatile")

# Lazy-initialized async client
_client: AsyncGroq | None = None


def _get_client() -> AsyncGroq:
    """Get or create the async Groq client."""
    global _client
    if _client is None:
        _client = AsyncGroq(api_key=os.getenv("GROQ_API_KEY"))
    return _client


class ContinuityIssue(BaseModel):
    type: str = Field(description="Must be one of: character_conflict, timeline_conflict, world_rule_violation, plot_inconsistency")
    severity: str = Field(description="Must be one of: low, medium, high, critical")
    message: str = Field(description="Detailed explanation of the exact contradiction found.")

class ContinuityAnalysisSchema(BaseModel):
    issues: list[ContinuityIssue]
    character_score: int
    timeline_score: int
    world_rule_score: int
    overall_score: int
    suggestions: list[str]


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
    """Map creativity level (1-10) to temperature (0.1-1.0)."""
    return max(0.1, min(1.0, creativity_level / 10.0))


async def generate_scene(
    prompt: str,
    context: str,
    genre: str = "Fantasy",
    tone: str = "Serious",
    pov: str = "Third Person",
    creativity_level: int = 5,
) -> str:
    """Generate a scene using Groq with full context and director controls."""
    client = _get_client()
    # print(f"Model: {LLM_MODEL}")  # dev logging

    full_prompt = f"""STORY CONTEXT:
{context}

WRITER'S REQUEST:
{prompt}

Generate a compelling scene based on the writer's request. Use the story context to maintain consistency. Write the scene in full prose."""

    response = await client.chat.completions.create(
        model=LLM_MODEL,
        messages=[
            {"role": "system", "content": _build_system_prompt(genre, tone, pov)},
            {"role": "user", "content": full_prompt},
        ],
        temperature=_creativity_to_temperature(creativity_level),
        max_tokens=4096,
    )
    return response.choices[0].message.content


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
    client = _get_client()
    # print(f"Model: {LLM_MODEL}")  # dev logging

    chars_str = ", ".join(characters) if characters else "the characters in the scene"
    full_prompt = f"""STORY CONTEXT:
{context}

CHARACTERS IN THIS DIALOGUE: {chars_str}

WRITER'S REQUEST:
{prompt}

Generate a dialogue scene between the specified characters. Each character should speak in their unique voice consistent with their established personality and traits."""

    response = await client.chat.completions.create(
        model=LLM_MODEL,
        messages=[
            {"role": "system", "content": _build_system_prompt(genre, tone, pov)},
            {"role": "user", "content": full_prompt},
        ],
        temperature=_creativity_to_temperature(creativity_level),
        max_tokens=4096,
    )
    return response.choices[0].message.content


async def generate_plot_suggestions(
    prompt: str,
    context: str,
    genre: str = "Fantasy",
    tone: str = "Serious",
    creativity_level: int = 5,
) -> str:
    """Generate plot suggestions based on current story state."""
    client = _get_client()
    # print(f"Model: {LLM_MODEL}")  # dev logging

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

    response = await client.chat.completions.create(
        model=LLM_MODEL,
        messages=[
            {"role": "system", "content": f"You are a creative story consultant specializing in {genre} fiction with a {tone} tone."},
            {"role": "user", "content": full_prompt},
        ],
        temperature=_creativity_to_temperature(creativity_level),
        max_tokens=2048,
    )
    return response.choices[0].message.content


async def analyze_continuity(
    content: str,
    characters_context: str,
    timeline_context: str,
    world_rules_context: str,
    previous_chapters_context: str = "",
) -> dict:
    """Analyze content for continuity issues. Returns scores and structured issues."""
    client = _get_client()
    # print(f"Model: {LLM_MODEL}")  # dev logging

    full_prompt = f"""Analyze the following new story content for continuity issues against the established story elements.

STORY CONTENT TO CHECK:
{content}

ESTABLISHED CHARACTERS:
{characters_context}

ESTABLISHED TIMELINE:
{timeline_context}

ESTABLISHED WORLD RULES:
{world_rules_context}

PREVIOUS CHAPTERS CONTEXT:
{previous_chapters_context}

Check for:
1. CHARACTER CONSISTENCY: Do characters behave according to their established traits? Do dead characters suddenly appear alive? Are there sudden unexplained changes in role or knowledge? Detect `character_conflict`.
2. TIMELINE CONSISTENCY: Do events follow the established chronological order? Are past events contradicted? Detect `timeline_conflict`.
3. WORLD RULE CONSISTENCY: Are the world's rules respected (e.g., magic limitations, physical laws)? Any violations? Detect `world_rule_violation`.
4. PLOT CONSISTENCY: Are there glaring logic holes based on previous chapters? Detect `plot_inconsistency`.

CONSTRAINTS:
- Maximum 5 issues.
- Maximum 3 suggestions.
- Keep issue messages concise (1-2 sentences).
- Do not generate long explanatory paragraphs.
- Return ONLY valid JSON.
- Do not wrap in markdown.
- Do not use code fences.
- Do not provide explanations.

Return exactly:
{{
  "issues": [
      {{
          "type": "character_conflict",
          "severity": "low",
          "message": "Detailed explanation of the exact contradiction found."
      }}
  ],
  "character_score": 100,
  "timeline_score": 100,
  "world_rule_score": 100,
  "overall_score": 100,
  "suggestions": ["Suggestion to fix the issue..."]
}}

If everything is perfectly consistent, return empty issues/suggestions arrays."""

    # [dev] full prompt dump — commented out for submission
    # print("----- CONTINUITY PROMPT START -----")
    # print(full_prompt)
    # print("----- CONTINUITY PROMPT END -----")

    response = await client.chat.completions.create(
        model=LLM_MODEL,
        messages=[
            {"role": "system", "content": "You are a meticulous story editor who checks for continuity errors. You must respond ONLY with valid JSON."},
            {"role": "user", "content": full_prompt},
        ],
        temperature=0.1,
        max_tokens=8192,
        response_format={"type": "json_object"},
    )

    raw_text = response.choices[0].message.content or ""
    finish_reason = response.choices[0].finish_reason

    # [dev] diagnostics and raw response dump — commented out for submission
    # print("----- GROQ DIAGNOSTICS -----")
    # print(f"Finish Reason: {finish_reason}")
    # if response.usage:
    #     print(f"Prompt Tokens: {response.usage.prompt_tokens}")
    #     print(f"Completion Tokens: {response.usage.completion_tokens}")
    #     print(f"Total Tokens: {response.usage.total_tokens}")
    # print("------------------------------")

    # print("----- RAW GROQ CONTINUITY RESPONSE START -----")
    # print(raw_text)
    # print("----- RAW GROQ CONTINUITY RESPONSE END -----")

    # [dev] log file write — commented out for submission
    # os.makedirs("logs", exist_ok=True)
    # with open("logs/continuity_raw_response.txt", "w", encoding="utf-8") as f:
    #     f.write(raw_text)

    try:
        text = raw_text.strip()
        # Strip markdown code fences if present
        if text.startswith("```json"):
            text = text[7:]
        elif text.startswith("```"):
            text = text[3:]
        if text.endswith("```"):
            text = text[:-3]
        text = text.strip()
        
        # [dev] extracted JSON dump — commented out for submission
        # print("----- EXTRACTED JSON -----")
        # print(text)
        # print("-------------------------")
        
        # JSON Repair Logic
        def try_repair_json(broken_json: str) -> str:
            closures = ["", "}", "]", "]}", "\"]}",  "}\"]}",  "}]}", "\"]} ]}"]
            for closure in closures:
                try:
                    json.loads(broken_json + closure)
                    return broken_json + closure
                except json.JSONDecodeError:
                    continue
            return broken_json

        text = try_repair_json(text)

        try:
            parsed_result = json.loads(text)
        except json.JSONDecodeError as e:
            # print(f"JSONDecodeError from json.loads(): {e}")  # dev logging
            import re
            match = re.search(r'\{.*\}', text, re.DOTALL)
            if match:
                text_matched = try_repair_json(match.group(0))
                parsed_result = json.loads(text_matched)
            else:
                raise e

        if finish_reason == "length":
            pass  # [dev] print("WARNING: Continuity analysis truncated due to token limit, but JSON was successfully repaired.")

        return parsed_result

    except Exception as e:
        # print(f"Error decoding JSON: {e}")  # dev logging
        # print(f"Raw response: {raw_text}")  # dev logging
        
        # Still return MAX_TOKENS error if it failed decoding completely
        if finish_reason == "length":
            return {
                "issues": [{
                    "type": "system_error",
                    "severity": "critical",
                    "message": "Continuity analysis truncated due to token limit."
                }],
                "suggestions": ["Reduce the amount of context or prompt length"],
            }
            
        return {
            "issues": [{
                "type": "system_error",
                "severity": "critical",
                "message": "Could not parse continuity analysis from the LLM."
            }],
            "suggestions": ["Re-run continuity check"],
        }


async def generate_summary(content: str) -> str:
    """Generate a concise summary of chapter content."""
    client = _get_client()
    # print(f"Model: {LLM_MODEL}")  # dev logging

    prompt = f"""Summarize the following story chapter in 2-3 concise sentences. Focus on key events, character actions, and plot developments.

CHAPTER CONTENT:
{content}

SUMMARY:"""

    response = await client.chat.completions.create(
        model=LLM_MODEL,
        messages=[
            {"role": "user", "content": prompt},
        ],
        temperature=0.2,
        max_tokens=512,
    )
    return response.choices[0].message.content


async def chat_with_story(message: str, context: str, genre: str = "Fantasy", tone: str = "Serious") -> str:
    """Chat about the story — answer questions, brainstorm, etc."""
    client = _get_client()
    # print(f"Model: {LLM_MODEL}")  # dev logging

    full_prompt = f"""STORY CONTEXT:
{context}

WRITER'S MESSAGE:
{message}"""

    response = await client.chat.completions.create(
        model=LLM_MODEL,
        messages=[
            {"role": "system", "content": f"You are a helpful story co-writer assistant for a {genre} story with a {tone} tone. Use the provided context to give informed, creative responses."},
            {"role": "user", "content": full_prompt},
        ],
        temperature=0.7,
        max_tokens=2048,
    )
    return response.choices[0].message.content
