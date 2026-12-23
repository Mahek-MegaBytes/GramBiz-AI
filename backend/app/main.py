"""
GramBiz AI (P11) — Unified FastAPI Backend Application

Combines:
- Authentication (Argon2 + JWT + optional Gmail welcome email)
- Conversational AI Assistant (Groq)
- 10-Category Registry & Evidence-Aware Local Research
- Unchanged Deterministic P11 Financial Engine
- Structured Multilingual Business Advisory (Gemini)
- Ownership-Protected Saved Feasibility Reports (SQLite)
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1 import api_router
from app.config import (
    CORS_ORIGINS,
    is_google_maps_configured,
    is_jwt_configured,
    is_smtp_configured,
)
from app.database.session import Base, engine
from app.models import BusinessReport, User  # noqa: F401 — register ORM tables
from app.services.chat_service import is_groq_configured
from services.gemini_service import is_gemini_configured

app = FastAPI(
    title="GramBiz AI API (P11)",
    description=(
        "Unified backend for AI-powered hyper-local rural business advisory, "
        "unchanged P11 financial structuring engine, evidence-aware research, "
        "and multilingual (en/hi/gu) guidance."
    ),
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create SQLite tables on startup
Base.metadata.create_all(bind=engine)

# Mount all unified endpoints under /api/v1
app.include_router(api_router, prefix="/api/v1")


@app.get("/")
def root():
    return {
        "project": "GramBiz AI",
        "target": "P11",
        "status": "running",
        "docs_url": "/docs",
        "api_prefix": "/api/v1",
    }


@app.get("/health")
def health():
    """Public health check returning boolean flags only (never secrets)."""
    return {
        "status": "healthy",
        "services": {
            "financial_engine": True,
            "database": True,
            "auth_configured": is_jwt_configured(),
            "gemini_configured": is_gemini_configured(),
            "groq_configured": is_groq_configured(),
            "google_maps_configured": is_google_maps_configured(),
            "smtp_configured": is_smtp_configured(),
            "live_local_research_connected": False,
        },
    }
