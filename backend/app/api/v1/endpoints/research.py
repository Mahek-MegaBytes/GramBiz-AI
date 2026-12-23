from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field

from app.services.places_service import (
    PlacesAPIError,
    PlacesNotConfiguredError,
    discover_local_competitors,
)
from app.services.research_service import build_local_research_scaffold
from research.research_router import get_supported_categories, route_research
from research.schemas import LocalObservationsInput

router = APIRouter(prefix="/research", tags=["Categories & Market Research"])


class CompetitorDiscoveryRequest(BaseModel):
    category_id: str = Field(min_length=2, max_length=60)
    state: str = Field(default="Gujarat", min_length=2, max_length=80)
    district: str = Field(min_length=2, max_length=100)
    taluka: str | None = Field(default=None, max_length=100)
    village: str = Field(min_length=2, max_length=120)
    market_radius_km: float = Field(default=5.0, ge=1.0, le=25.0)
    custom_query: str | None = Field(default=None, max_length=120)


class LocalAssessmentRequest(BaseModel):
    category_id: str = Field(min_length=2, max_length=60)
    state: str = Field(default="Gujarat", min_length=2, max_length=80)
    district: str = Field(min_length=2, max_length=100)
    taluka: str | None = Field(default=None, max_length=100)
    village: str = Field(min_length=2, max_length=120)
    market_radius_km: float = Field(default=5.0, ge=1.0, le=25.0)
    local_observations: LocalObservationsInput | None = None


@router.get("/categories")
def list_categories():
    categories = get_supported_categories()
    return {
        "status": "success",
        "total_categories": len(categories),
        "categories": categories,
    }


@router.get("/category/{category_id}")
def get_category_details(category_id: str):
    try:
        return {
            "status": "success",
            "research_configuration": route_research(category_id),
        }
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        )


@router.post("/local-assessment")
def local_assessment(data: LocalAssessmentRequest):
    try:
        category_config, research_data = build_local_research_scaffold(
            category_id=data.category_id,
            state=data.state,
            district=data.district,
            village=data.village,
            taluka=data.taluka,
            market_radius_km=data.market_radius_km,
            local_observations=data.local_observations,
        )
        return {
            "status": "success",
            "category_research": category_config,
            "research_data": research_data.model_dump(),
        }
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        )


@router.post("/competitors")
def discover_competitors(data: CompetitorDiscoveryRequest):
    """
    Hyper-local competitor discovery backed by Google Places API (New).
    Geocodes the exact village/town and enforces strict Haversine distance
    filtering against data.market_radius_km.
    """
    try:
        return discover_local_competitors(
            category_id=data.category_id,
            state=data.state,
            district=data.district,
            village=data.village,
            taluka=data.taluka,
            radius_km=data.market_radius_km,
            custom_query=data.custom_query,
        )
    except PlacesNotConfiguredError as error:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(error),
        )
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )
    except PlacesAPIError as error:
        http_status = error.status_code or status.HTTP_502_BAD_GATEWAY
        if http_status < 400 or http_status > 599:
            http_status = status.HTTP_502_BAD_GATEWAY
        raise HTTPException(
            status_code=http_status,
            detail=str(error),
        )
