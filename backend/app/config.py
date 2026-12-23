"""
GramBiz AI - Unified Backend Configuration

All secrets are loaded strictly from environment variables (or a
local backend/.env file). No credentials are ever hardcoded here.
The server can boot for public calculation/research endpoints even
before optional secrets or AI provider keys are configured.
"""

import os
from pathlib import Path

from dotenv import load_dotenv

BACKEND_ROOT = Path(__file__).resolve().parent.parent
ENV_FILE = BACKEND_ROOT / ".env"

# Load backend/.env explicitly so uvicorn works from any working directory.
# Real OS environment variables always take precedence (override=False).
load_dotenv(dotenv_path=ENV_FILE, override=False)

_PLACEHOLDER_PREFIXES = (
    "replace-with-",
    "replace_with_",
    "your-",
    "your_",
    "enter-",
    "enter_",
    "<",
    "todo",
    "changeme",
    "placeholder",
)


def _safe_int(name: str, default: int) -> int:
    raw = os.getenv(name, "").strip()
    if not raw:
        return default
    try:
        return int(raw)
    except ValueError:
        return default


def _is_real_secret(value: str) -> bool:
    """Return True only for non-empty, non-placeholder secret values."""
    cleaned = value.strip()
    if not cleaned:
        return False
    lowered = cleaned.lower()
    if lowered.startswith(_PLACEHOLDER_PREFIXES):
        return False
    if lowered.endswith(">"):
        return False
    return True


def _get_secret(name: str) -> str:
    value = os.getenv(name, "").strip()
    return value if _is_real_secret(value) else ""


# Database
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./grambiz.db").strip() or "sqlite:///./grambiz.db"

# Authentication (HS256 JWT)
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256").strip() or "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = _safe_int("ACCESS_TOKEN_EXPIRE_MINUTES", 30)

# Frontend & CORS
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173").strip() or "http://localhost:5173"
_raw_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173",
)
CORS_ORIGINS = [origin.strip() for origin in _raw_origins.split(",") if origin.strip()]

# Gmail SMTP (Optional welcome email)
SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com").strip() or "smtp.gmail.com"
SMTP_PORT = _safe_int("SMTP_PORT", 587)
SMTP_USERNAME = os.getenv("SMTP_USERNAME", "").strip()
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "").strip()
EMAIL_FROM = os.getenv("EMAIL_FROM", "").strip() or SMTP_USERNAME

# Backward-compatible snapshots (always prefer helper functions below)
JWT_SECRET_KEY = _get_secret("JWT_SECRET_KEY")
GROQ_API_KEY = _get_secret("GROQ_API_KEY")
GROQ_MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b").strip() or "openai/gpt-oss-120b"
GEMINI_API_KEY = _get_secret("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip() or "gemini-3.5-flash-lite"
GOOGLE_MAPS_API_KEY = _get_secret("GOOGLE_MAPS_API_KEY")


def is_jwt_configured() -> bool:
    return bool(_get_secret("JWT_SECRET_KEY"))


def get_jwt_secret() -> str:
    secret = _get_secret("JWT_SECRET_KEY")
    if not secret:
        raise RuntimeError(
            "JWT_SECRET_KEY is not configured in backend/.env."
        )
    return secret


def get_groq_api_key() -> str:
    return _get_secret("GROQ_API_KEY")


def get_groq_model() -> str:
    return os.getenv("GROQ_MODEL", "openai/gpt-oss-120b").strip() or "openai/gpt-oss-120b"


def get_gemini_api_key() -> str:
    return _get_secret("GEMINI_API_KEY")


def get_gemini_model() -> str:
    return os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip() or "gemini-3.5-flash-lite"


def is_google_maps_configured() -> bool:
    return bool(_get_secret("GOOGLE_MAPS_API_KEY"))


def get_google_maps_api_key() -> str:
    return _get_secret("GOOGLE_MAPS_API_KEY")


def is_smtp_configured() -> bool:
    username = _get_secret("SMTP_USERNAME")
    password = _get_secret("SMTP_PASSWORD")
    return bool(username and password)
