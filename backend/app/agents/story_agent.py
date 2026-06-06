"""Story Agent — LangChain agent orchestrating story co-writing with 3 core tools."""

import os
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.agents import AgentExecutor, create_tool_calling_agent
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from dotenv import load_dotenv

from app.agents.tools.story_bible_tool import story_bible_query, story_bible_update
from app.agents.tools.scene_generator_tool import generate_scene, generate_dialogue
from app.agents.tools.continuity_checker_tool import check_continuity

load_dotenv()

# Core MVP tools
TOOLS = [
    story_bible_query,
    story_bible_update,
    generate_scene,
    generate_dialogue,
    check_continuity,
]

SYSTEM_PROMPT = """You are a professional AI Story Co-Writer Agent. You help writers create compelling, consistent stories.

Your capabilities:
1. **Story Bible Management**: Query and update the story bible to maintain consistency
2. **Scene Generation**: Generate scenes and dialogue that are consistent with established story elements
3. **Continuity Checking**: Validate new content against the story bible for consistency

When helping a writer:
- Always check the story bible first to understand the current story state
- Generate content that respects established characters, world rules, and timeline
- After generating content, check for continuity issues
- Update the story bible with any new facts or developments

Be creative, engaging, and maintain the writer's vision."""


def create_story_agent() -> AgentExecutor:
    """Create and return a LangChain story agent with core tools."""
    llm = ChatGoogleGenerativeAI(
        model=os.getenv("LLM_MODEL", "gemini-2.5-flash"),
        google_api_key=os.getenv("GEMINI_API_KEY"),
        temperature=0.7,
    )

    prompt = ChatPromptTemplate.from_messages([
        ("system", SYSTEM_PROMPT),
        MessagesPlaceholder(variable_name="chat_history", optional=True),
        ("human", "{input}"),
        MessagesPlaceholder(variable_name="agent_scratchpad"),
    ])

    agent = create_tool_calling_agent(llm, TOOLS, prompt)

    return AgentExecutor(
        agent=agent,
        tools=TOOLS,
        verbose=True,
        max_iterations=5,
        handle_parsing_errors=True,
    )


# Singleton agent instance
story_agent = create_story_agent()


async def run_story_agent(message: str, chat_history: list = None) -> str:
    """Run the story agent with a user message."""
    try:
        result = await story_agent.ainvoke({
            "input": message,
            "chat_history": chat_history or [],
        })
        return result.get("output", "I couldn't generate a response. Please try again.")
    except Exception as e:
        return f"Agent error: {str(e)}. Falling back to direct generation."
