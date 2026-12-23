from typing import Any, Literal, Optional
from pydantic import BaseModel, Field

LanguageCode = Literal["en", "hi", "gu"]


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=8000)


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=30)
    language: LanguageCode = "en"
    business_context: Optional[dict[str, Any]] = None


class ChatResponse(BaseModel):
    role: Literal["assistant"] = "assistant"
    content: str
    model: str
