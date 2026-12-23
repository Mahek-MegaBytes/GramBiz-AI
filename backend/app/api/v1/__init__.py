from fastapi import APIRouter

from app.api.v1.endpoints import (
    auth,
    business,
    chat,
    finance,
    reports,
    research,
)

api_router = APIRouter()

api_router.include_router(auth.router)
api_router.include_router(chat.router)
api_router.include_router(research.router)
api_router.include_router(finance.router)
api_router.include_router(business.router)
api_router.include_router(reports.router)
