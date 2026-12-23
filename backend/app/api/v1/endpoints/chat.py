from fastapi import APIRouter, HTTPException, status
from groq import APIConnectionError, APIStatusError, RateLimitError

from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat_service import (
    GroqNotConfiguredError,
    generate_chat_response,
)

router = APIRouter(prefix="/chat", tags=["AI Chat (Groq)"])


@router.post("/", response_model=ChatResponse)
def chat(data: ChatRequest):
    try:
        answer, model_used = generate_chat_response(
            data.messages,
            language=data.language,
            business_context=data.business_context,
        )
        return ChatResponse(
            role="assistant",
            content=answer,
            model=model_used,
        )
    except GroqNotConfiguredError as error:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(error),
        )
    except RateLimitError:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="AI request limit reached. Please try again shortly.",
        )
    except APIConnectionError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to connect to the AI service.",
        )
    except APIStatusError:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="The AI service returned an error.",
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Something went wrong while generating the response.",
        )
