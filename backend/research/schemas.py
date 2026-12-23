"""
GramBiz AI - Research Data Schemas

Defines common evidence-aware structures for location and
market research across business categories.
"""

from typing import Literal, Optional
from pydantic import BaseModel, Field

EvidenceStatus = Literal[
    "verified",
    "third_party",
    "estimate",
    "ai_hypothesis",
    "requires_verification",
    "user_provided",
]


class DataSource(BaseModel):
    source_name: str
    source_url: Optional[str] = None
    collected_date: Optional[str] = None
    geographic_coverage: Optional[str] = None
    reliability: Optional[str] = None
    evidence_status: EvidenceStatus = "third_party"


class Competitor(BaseModel):
    business_name: str
    business_type: str = "Local competitor"
    location: str
    distance_km: Optional[float] = Field(default=None, ge=0)
    rating: Optional[float] = Field(default=None, ge=0, le=5)
    rating_count: Optional[int] = Field(default=None, ge=0)
    google_maps_uri: Optional[str] = None
    price_information: Optional[str] = None
    source: Optional[str] = None
    evidence_status: EvidenceStatus = "user_provided"


class Supplier(BaseModel):
    supplier_name: str
    supplied_products: list[str] = Field(default_factory=list)
    location: str
    contact_information: Optional[str] = None
    source: Optional[str] = None
    evidence_status: EvidenceStatus = "user_provided"


class MarketPrice(BaseModel):
    product_or_service: str
    price: Optional[float] = Field(default=None, ge=0)
    unit: Optional[str] = None
    location: Optional[str] = None
    collected_date: Optional[str] = None
    source: Optional[str] = None
    evidence_status: EvidenceStatus = "user_provided"


class ResearchChecklistItem(BaseModel):
    field_id: str
    evidence_status: EvidenceStatus = "requires_verification"
    observed_value: Optional[str] = None
    note: Optional[str] = None


class LocalObservationsInput(BaseModel):
    """Optional real-world observations entered by the entrepreneur."""

    competitors: list[Competitor] = Field(default_factory=list, max_length=20)
    suppliers: list[Supplier] = Field(default_factory=list, max_length=20)
    market_prices: list[MarketPrice] = Field(default_factory=list, max_length=30)
    notes: Optional[str] = Field(default=None, max_length=2000)


class CommonResearchData(BaseModel):
    village: str
    taluka: Optional[str] = None
    district: str
    state: str

    population: Optional[int] = None
    market_radius_km: float = 5.0

    # Explicitly records whether live external data was fetched.
    live_data_connected: bool = False
    research_mode: Literal["verification_checklist", "user_augmented", "live_verified"] = (
        "verification_checklist"
    )
    notice: str = (
        "Live hyper-local market discovery APIs are not connected yet. "
        "Items marked 'requires_verification' must be checked locally before investing."
    )

    transport_access: list[str] = Field(default_factory=list)
    infrastructure: list[str] = Field(default_factory=list)

    competitors: list[Competitor] = Field(default_factory=list)
    suppliers: list[Supplier] = Field(default_factory=list)
    market_prices: list[MarketPrice] = Field(default_factory=list)

    checklist: list[ResearchChecklistItem] = Field(default_factory=list)
    verification_tips: list[str] = Field(default_factory=list)
    user_notes: Optional[str] = None

    data_sources: list[DataSource] = Field(default_factory=list)
    last_updated: Optional[str] = None
