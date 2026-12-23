"""
GramBiz AI - Evidence-Aware Research Service

Builds an honest local research scaffold from the category registry
plus any optional field observations submitted by the entrepreneur.

IMPORTANT:
No live hyper-local market discovery API is connected yet.
This service NEVER fabricates village statistics, competitors,
suppliers, or market prices.
"""

from datetime import datetime, timezone
from typing import Any

from research.research_router import route_research
from research.schemas import (
    CommonResearchData,
    LocalObservationsInput,
    ResearchChecklistItem,
)


def build_local_research_scaffold(
    *,
    category_id: str,
    state: str,
    district: str,
    village: str,
    taluka: str | None = None,
    market_radius_km: float = 5.0,
    local_observations: LocalObservationsInput | None = None,
) -> tuple[dict[str, Any], CommonResearchData]:
    """
    Return (category_research_config, evidence_tagged_research_data).

    Every field without verified external evidence is explicitly marked
    as 'requires_verification'. User-entered items are marked
    'user_provided' (never misrepresented as verified external data).
    """
    category_config = route_research(category_id)

    competitors = []
    suppliers = []
    market_prices = []
    user_notes = None

    if local_observations:
        for item in local_observations.competitors:
            competitors.append(item.model_copy(update={"evidence_status": "user_provided"}))
        for item in local_observations.suppliers:
            suppliers.append(item.model_copy(update={"evidence_status": "user_provided"}))
        for item in local_observations.market_prices:
            market_prices.append(item.model_copy(update={"evidence_status": "user_provided"}))
        user_notes = local_observations.notes

    has_user_obs = bool(competitors or suppliers or market_prices or user_notes)

    checklist = [
        ResearchChecklistItem(
            field_id=field_id,
            evidence_status="requires_verification",
            observed_value=None,
            note="Requires local field verification before investing.",
        )
        for field_id in category_config["required_research_fields"]
    ]

    research_data = CommonResearchData(
        village=village,
        taluka=taluka,
        district=district,
        state=state,
        population=None,
        market_radius_km=market_radius_km,
        live_data_connected=False,
        research_mode="user_augmented" if has_user_obs else "verification_checklist",
        notice=(
            "Live hyper-local market discovery is not connected yet. "
            "No village-level prices, competitors, or demand figures have been generated. "
            "Items marked 'requires_verification' must be checked locally."
        ),
        competitors=competitors,
        suppliers=suppliers,
        market_prices=market_prices,
        checklist=checklist,
        verification_tips=category_config.get("verification_tips", []),
        user_notes=user_notes,
        data_sources=[],
        last_updated=datetime.now(timezone.utc).isoformat(),
    )

    return category_config, research_data
