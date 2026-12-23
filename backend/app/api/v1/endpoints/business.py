import json
import logging
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

logger = logging.getLogger(__name__)

from app.database.session import get_db
from app.models.business_report import BusinessReport
from app.models.user import User
from app.schemas.business import BusinessProfileInput
from app.services.places_service import (
    PlacesAPIError,
    PlacesNotConfiguredError,
    discover_local_competitors,
)
from app.services.research_service import build_local_research_scaffold
from app.utils.security import get_optional_current_user
from engines.financial_engine import calculate_project_finance
from services.gemini_service import (
    GeminiNotConfiguredError,
    build_advisory_context_metadata,
    generate_business_advice,
)

router = APIRouter(prefix="/business", tags=["Business Analysis & Gemini Advisory"])


def _resolve_village(data: BusinessProfileInput) -> str:
    return (data.village or data.location or data.district).strip()


@router.post("/analyze")
def analyze_business(data: BusinessProfileInput):
    """Validate entrepreneur profile and return category-specific research scaffold."""
    try:
        village = _resolve_village(data)
        category_config, research_data = build_local_research_scaffold(
            category_id=data.business_category,
            state=data.state,
            district=data.district,
            village=village,
            taluka=data.taluka,
            market_radius_km=data.market_radius_km,
            local_observations=data.local_observations,
        )
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        )

    profile = data.model_dump()
    profile["village"] = village
    if not profile.get("location"):
        profile["location"] = village

    return {
        "status": "success",
        "message": "Business profile validated and category research requirements prepared.",
        "business_profile": profile,
        "category_research": category_config,
        "research_data": research_data.model_dump(),
    }


@router.post("/advisory")
def business_advisory(
    data: BusinessProfileInput,
    current_user: User | None = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    """
    Combine validated entrepreneur profile + category research scaffold +
    unchanged P11 financial engine output + Gemini advisory in the
    requested language (en/hi/gu).

    If authenticated, automatically saves the report under the current
    user's account and returns only saved_report_id (no private user info).
    """
    village = _resolve_village(data)

    # Step 1: Validate category and build honest research scaffold
    try:
        category_config, research_data = build_local_research_scaffold(
            category_id=data.business_category,
            state=data.state,
            district=data.district,
            village=village,
            taluka=data.taluka,
            market_radius_km=data.market_radius_km,
            local_observations=data.local_observations,
        )
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        )

    # Step 2: Run unchanged P11 financial engine
    try:
        financial_analysis = calculate_project_finance(
            available_margin_capital=data.available_capital,
            monthly_operating_cost=data.monthly_operating_cost,
            working_capital_months=data.working_capital_months,
        )
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )

    profile = data.model_dump()
    profile["village"] = village
    if not profile.get("location"):
        profile["location"] = village

    research_dict = research_data.model_dump()

    # Step 2b: Retrieve live third-party competitor evidence via existing Places service
    retrieved_at = datetime.now(timezone.utc).isoformat()
    try:
        competitor_discovery = discover_local_competitors(
            category_id=data.business_category,
            state=data.state,
            district=data.district,
            village=village,
            taluka=data.taluka,
            radius_km=data.market_radius_km,
        )
    except PlacesNotConfiguredError as error:
        competitor_discovery = {
            "status": "unavailable",
            "source": "google_places_api_new",
            "source_label": "Google Places API (New)",
            "category_id": data.business_category,
            "query": None,
            "evidence_status": "requires_verification",
            "retrieved_at": retrieved_at,
            "center": None,
            "radius_km": data.market_radius_km,
            "raw_returned_count": 0,
            "excluded_outside_radius_count": 0,
            "result_count": 0,
            "notice": f"Live competitor discovery unavailable: {error}",
            "verification_note": (
                "No third-party listings could be retrieved. Verify local competitors, "
                "demand, prices, and revenue directly on the ground."
            ),
            "places": [],
        }
    except (PlacesAPIError, ValueError) as error:
        logger.warning(
            "Competitor discovery unavailable during advisory (%s)",
            type(error).__name__,
        )
        competitor_discovery = {
            "status": "unavailable",
            "source": "google_places_api_new",
            "source_label": "Google Places API (New)",
            "category_id": data.business_category,
            "query": None,
            "evidence_status": "requires_verification",
            "retrieved_at": retrieved_at,
            "center": None,
            "radius_km": data.market_radius_km,
            "raw_returned_count": 0,
            "excluded_outside_radius_count": 0,
            "result_count": 0,
            "notice": f"Live competitor discovery unavailable: {error}",
            "verification_note": (
                "No third-party listings could be retrieved. Verify local competitors, "
                "demand, prices, and revenue directly on the ground."
            ),
            "places": [],
        }

    # Merge retrieved third-party listings into research_data for saved reports & transparency
    # while preserving entrepreneur-entered user_provided competitors.
    if competitor_discovery.get("status") == "success":
        existing_competitors = list(research_dict.get("competitors") or [])
        seen_names = {
            str(c.get("business_name") or "").strip().lower()
            for c in existing_competitors
        }
        for place in competitor_discovery.get("places") or []:
            p_name = str(place.get("name") or "").strip()
            if not p_name or p_name.lower() in seen_names:
                continue
            seen_names.add(p_name.lower())
            existing_competitors.append(
                {
                    "business_name": p_name,
                    "business_type": (
                        place.get("category")
                        or place.get("primary_type")
                        or "Local business"
                    ),
                    "location": place.get("address") or village,
                    "distance_km": place.get("distance_km"),
                    "rating": place.get("rating"),
                    "rating_count": place.get("rating_count"),
                    "google_maps_uri": place.get("google_maps_uri"),
                    "price_information": None,
                    "source": "Google Places API (New)",
                    "evidence_status": "third_party",
                }
            )
        research_dict["competitors"] = existing_competitors

        center_info = competitor_discovery.get("center") or {}
        sources = list(research_dict.get("data_sources") or [])
        sources.append(
            {
                "source_name": "Google Places API (New)",
                "source_url": "https://developers.google.com/maps/documentation/places/web-service",
                "collected_date": competitor_discovery.get("retrieved_at") or retrieved_at,
                "geographic_coverage": (
                    f"{data.market_radius_km:g} km radius around "
                    f"{center_info.get('resolved_name') or village}, {data.district}, {data.state}"
                ),
                "reliability": "Third-party map listings (incomplete; prices/demand/revenue not included)",
                "evidence_status": "third_party",
            }
        )
        research_dict["data_sources"] = sources
        research_dict["notice"] = (
            f"Google Places API (New) third-party competitor listings retrieved within "
            f"{data.market_radius_km:g} km (not a complete list of all local competitors). "
            f"Village-level prices, purchasing power, demand, and revenue require local verification."
        )

    # Step 3: Call Gemini advisory service with real competitor evidence
    advisory_context = {
        "business_profile": profile,
        "category_research": category_config,
        "research_data": research_dict,
        "competitor_discovery": competitor_discovery,
        "financial_analysis": financial_analysis,
        "language": data.language,
    }
    assessment_meta = build_advisory_context_metadata(advisory_context)

    try:
        advice = generate_business_advice(advisory_context)
    except GeminiNotConfiguredError as error:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(error),
        )
    except Exception as error:
        err_name = type(error).__name__
        err_text = str(error)
        logger.warning("Gemini advisory failed (%s)", err_name)
        if "503" in err_text or "UNAVAILABLE" in err_text.upper():
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Gemini AI is temporarily busy (high demand). Please retry in a few seconds.",
            )
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Gemini advisory service failed. Please try again shortly.",
        )

    saved_report_id = None
    if current_user is not None:
        summary = financial_analysis.get("financial_summary", {})
        scheme = financial_analysis.get("scheme_details", {})
        report = BusinessReport(
            user_id=current_user.id,
            title=f"{category_config['category_name']} — {village}, {data.district}",
            category_id=category_config["category_id"],
            category_name=category_config["category_name"],
            state=data.state,
            district=data.district,
            village=village,
            language=data.language,
            scheme_name=scheme.get("scheme_name"),
            project_cost=summary.get("project_cost"),
            eligible_loan=summary.get("eligible_loan"),
            available_capital=summary.get("available_margin_capital"),
            profile_json=json.dumps(profile, ensure_ascii=False),
            category_research_json=json.dumps(category_config, ensure_ascii=False),
            research_json=json.dumps(research_dict, ensure_ascii=False),
            financial_json=json.dumps(financial_analysis, ensure_ascii=False),
            advisory_text=advice,
        )
        db.add(report)
        db.commit()
        db.refresh(report)
        saved_report_id = report.id

    return {
        "status": "success",
        "message": "Complete AI business advisory generated successfully.",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "language": data.language,
        "saved_report_id": saved_report_id,
        "business_profile": profile,
        "category_research": category_config,
        "research_data": research_dict,
        "competitor_discovery": competitor_discovery,
        "financial_analysis": financial_analysis,
        "assessment_completeness": assessment_meta,
        "business_advice": advice,
    }
