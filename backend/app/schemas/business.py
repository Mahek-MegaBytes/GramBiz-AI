from typing import Any, Literal, Optional
from pydantic import BaseModel, Field

from research.schemas import LocalObservationsInput

LanguageCode = Literal["en", "hi", "gu"]


class FinanceCalculationInput(BaseModel):
    """Input contract wrapping engines/financial_engine.py."""

    available_capital: float = Field(gt=0, description="Available margin capital in INR")
    monthly_operating_cost: float = Field(default=0, ge=0)
    working_capital_months: int = Field(default=0, ge=0, le=36)

    # Optional profile metadata echoed back when sent from forms
    location: Optional[str] = None
    district: Optional[str] = None
    state: Optional[str] = "Gujarat"
    business_category: Optional[str] = None
    experience: Optional[str] = None


class BusinessProfileInput(BaseModel):
    """Rich rural entrepreneur onboarding profile."""

    entrepreneur_name: Optional[str] = Field(default=None, max_length=120)

    # Location (village/locality aware)
    state: str = Field(default="Gujarat", min_length=2, max_length=80)
    district: str = Field(min_length=2, max_length=100)
    taluka: Optional[str] = Field(default=None, max_length=100)
    village: Optional[str] = Field(default=None, max_length=120)
    location: Optional[str] = Field(default=None, max_length=160)
    locality: Optional[str] = Field(default=None, max_length=160)
    market_radius_km: float = Field(default=5.0, ge=1.0, le=25.0)

    # Category & Idea
    business_category: str = Field(min_length=2, max_length=60)
    proposed_business_idea: Optional[str] = Field(default=None, max_length=500)

    # Capital & Operating Costs (passed to unchanged P11 engine)
    available_capital: float = Field(gt=0)
    expected_project_investment: Optional[float] = Field(default=None, ge=0)
    monthly_operating_cost: float = Field(default=0, ge=0)
    working_capital_months: int = Field(default=0, ge=0, le=36)

    # Experience & Available Resources
    experience: str = Field(default="beginner", min_length=1, max_length=120)
    available_resources: list[str] = Field(default_factory=list, max_length=20)

    # Category-specific conditional answers (driven by category_registry.py)
    category_details: dict[str, Any] = Field(default_factory=dict)

    # Optional real-world field observations provided by entrepreneur
    local_observations: Optional[LocalObservationsInput] = None

    # Preferred response language
    language: LanguageCode = "en"


class SaveReportRequest(BaseModel):
    title: Optional[str] = Field(default=None, max_length=200)
    business_profile: dict[str, Any]
    category_research: dict[str, Any]
    research_data: dict[str, Any]
    financial_analysis: dict[str, Any]
    advisory_text: Optional[str] = None
    language: LanguageCode = "en"


class ReportSummaryResponse(BaseModel):
    id: int
    title: str
    category_id: str
    category_name: str
    state: str
    district: str
    village: str
    language: str
    scheme_name: Optional[str] = None
    project_cost: Optional[float] = None
    eligible_loan: Optional[float] = None
    available_capital: Optional[float] = None
    created_at: str


class ReportDetailResponse(ReportSummaryResponse):
    business_profile: dict[str, Any]
    category_research: dict[str, Any]
    research_data: dict[str, Any]
    financial_analysis: dict[str, Any]
    advisory_text: Optional[str] = None
