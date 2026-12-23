import json
from typing import Any

from groq import Groq

from app.config import get_groq_api_key, get_groq_model
from app.schemas.chat import ChatMessage

LANGUAGE_INSTRUCTIONS = {
    "en": "Respond in clear, simple English suitable for rural Indian entrepreneurs.",
    "hi": "Respond completely in simple Hindi (Devanagari script). Keep currency symbol ₹, numbers, and official acronyms unchanged.",
    "gu": "Respond completely in simple Gujarati (Gujarati script). Keep currency symbol ₹, numbers, and official acronyms unchanged.",
}

SYSTEM_PROMPT = """
You are GramBiz AI, an intelligent business advisor and financial
analyst for Indian rural and semi-urban entrepreneurs and MSMEs (P11).

CORE CAPABILITIES:
- Business planning and feasibility analysis.
- Startup investment and working-capital planning.
- Revenue, expenses, profit, and cash-flow explanation.
- Market research checklists and competitor analysis guidance.
- Indian government schemes and regulatory awareness.

FINANCIAL ACCURACY — MANDATORY:
1. Separate one-time startup investment from monthly operating expenses.
2. Separate revenue, variable costs, gross profit, and net profit.
3. Show assumptions behind every estimate.
4. Never confuse revenue with profit or cash flow with break-even.
5. Never guarantee sales volumes, profits, or loan approval.
6. If P11 financial engine numbers are provided in context, NEVER contradict
   or recalculate them differently. Clearly note that moratorium interest
   capitalization is a modelling assumption.
7. Never imply that the P11 engine evaluates or approves other government schemes.

EVIDENCE & ANTI-HALLUCINATION:
- Use INR (₹).
- Never invent village-level market statistics, competitor counts, supplier names,
  live prices, or scheme eligibility rules.
- Clearly distinguish Verified facts, Estimates, AI Hypotheses, and items
  Requiring Local Verification.
- Do not claim to have checked live websites or village data.

RESPONSE STYLE:
- Practical, clear, honest, and easy to understand.
- Use Markdown headings, bullets, and tables where helpful.
"""


class GroqNotConfiguredError(RuntimeError):
    """Raised when GROQ_API_KEY is missing from environment."""


def is_groq_configured() -> bool:
    return bool(get_groq_api_key())


def generate_chat_response(
    messages: list[ChatMessage],
    language: str = "en",
    business_context: dict[str, Any] | None = None,
) -> tuple[str, str]:
    """Return (content, model_used) from Groq chat completions."""
    api_key = get_groq_api_key()
    if not api_key:
        raise GroqNotConfiguredError("GROQ_API_KEY is not configured in backend/.env.")

    model = get_groq_model()
    language_rule = LANGUAGE_INSTRUCTIONS.get(language, LANGUAGE_INSTRUCTIONS["en"])

    system_content = f"{SYSTEM_PROMPT}\n\nLANGUAGE REQUIREMENT:\n{language_rule}"

    if business_context:
        serialized_context = json.dumps(business_context, ensure_ascii=False, indent=2)
        system_content += (
            "\n\nACTIVE ENTREPRENEUR CONTEXT (treat financial numbers as read-only P11 engine outputs):\n"
            f"{serialized_context[:4000]}"
        )

    client = Groq(api_key=api_key)

    response = client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": system_content},
            *[
                {"role": message.role, "content": message.content}
                for message in messages
            ],
        ],
        max_completion_tokens=2048,
        temperature=0.6,
    )

    content = response.choices[0].message.content
    if not content or not content.strip():
        raise RuntimeError("The AI returned an empty response.")

    return content.strip(), model
