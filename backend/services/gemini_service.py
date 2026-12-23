"""
GramBiz AI - Gemini Business Advisory Service

Uses lazy client initialization so the backend starts cleanly even
when GEMINI_API_KEY is not configured yet. Preserves all P11
anti-hallucination and evidence-awareness rules.
"""

import json
import logging
import re
import time
from typing import Any

from google import genai

from app.config import get_gemini_api_key, get_gemini_model

logger = logging.getLogger(__name__)

# Verified live fallback used ONLY when primary model hits transient 503 high demand.
_TRANSIENT_FALLBACK_MODELS = ("gemini-3.1-flash-lite",)

LANGUAGE_NAMES = {
    "en": "English",
    "hi": "Hindi (Devanagari script, simple rural-friendly Hindi)",
    "gu": "Gujarati (Gujarati script, simple rural-friendly Gujarati)",
}

# Category-specific regulatory guidance for all 10 GramBiz AI categories.
# Prevents irrelevant licenses (e.g., mentioning FSSAI for beauty salons/tuition)
# and separates mandatory checks, optional registrations, and local verification.
CATEGORY_COMPLIANCE_GUIDE: dict[str, dict[str, Any]] = {
    "dairy": {
        "relevant_checks": [
            "FSSAI registration/license if selling or processing milk/dairy commercially (mandatory applicability depends on scale)",
            "Local Gram Panchayat / Municipal NOC for livestock shed and waste management",
        ],
        "optional_recommendations": [
            "Udyam MSME registration (optional for enterprise recognition)",
            "Livestock insurance and veterinary record-keeping",
        ],
        "requires_verification": [
            "Current district dairy cooperative membership rules and quality norms",
            "State animal husbandry rules for shed distance from residential houses",
        ],
        "do_not_mention": [],
    },
    "clothing": {
        "relevant_checks": [
            "Local Shop & Establishment registration or Panchayat/Municipal trade permission",
            "GST registration only if turnover crosses the statutory threshold",
        ],
        "optional_recommendations": [
            "Udyam MSME registration (optional)",
        ],
        "requires_verification": [
            "Local commercial rent agreement / signage rules",
        ],
        "do_not_mention": ["FSSAI", "food safety license", "animal husbandry"],
    },
    "grocery": {
        "relevant_checks": [
            "Local Shop & Establishment / trade license",
            "FSSAI registration/license if retailing packaged or loose food items",
            "Legal Metrology / Weights & Measures verification if using weighing scales",
        ],
        "optional_recommendations": [
            "Udyam MSME registration (optional)",
            "GST registration only if turnover crosses the statutory threshold",
        ],
        "requires_verification": [
            "Exact applicability threshold for FSSAI basic registration vs state license",
        ],
        "do_not_mention": ["animal husbandry", "Pollution Control Board consent"],
    },
    "food": {
        "relevant_checks": [
            "FSSAI registration or license (mandatory for commercial food preparation/sale)",
            "Local Municipal / Panchayat trade license and kitchen hygiene compliance",
        ],
        "optional_recommendations": [
            "Udyam MSME registration (optional)",
            "Basic fire safety equipment (extinguisher) for commercial kitchens",
        ],
        "requires_verification": [
            "Exact FSSAI tier (Basic / State / Central) based on annual turnover",
            "Local waste/drainage norms and commercial LPG compliance",
        ],
        "do_not_mention": ["animal husbandry", "seed/pesticide license"],
    },
    "electronics": {
        "relevant_checks": [
            "Local Shop & Establishment / trade license",
            "Safe e-waste handling and disposal awareness for damaged batteries/parts",
        ],
        "optional_recommendations": [
            "Udyam MSME registration (optional)",
            "GST registration only if turnover crosses the statutory threshold",
        ],
        "requires_verification": [
            "Authorized brand service agreements (if servicing warranty products)",
        ],
        "do_not_mention": ["FSSAI", "food safety license", "seed/pesticide license"],
    },
    "beauty": {
        "relevant_checks": [
            "Local Shop & Establishment registration or Panchayat/Municipal trade permission",
            "Basic hygiene, sterilization, and safe salon waste disposal practices",
        ],
        "optional_recommendations": [
            "Udyam MSME registration (optional)",
            "Verified beautician/makeup training certification for customer trust",
        ],
        "requires_verification": [
            "Local commercial premises permission and signage rules",
            "Applicable biomedical/sanitary waste rules if any chemical treatments are offered",
        ],
        "do_not_mention": ["FSSAI", "food safety license", "APMC", "seed/pesticide license"],
    },
    "agriculture": {
        "relevant_checks": [
            "Seeds/fertilizer/pesticide dealer license ONLY if retailing regulated agri-inputs",
            "Legal Metrology / Weights & Measures compliance if selling produce/inputs by weight",
        ],
        "optional_recommendations": [
            "Udyam MSME registration (for eligible allied enterprises)",
        ],
        "requires_verification": [
            "Local APMC / mandi rules and Gujarat Agriculture Department licensing terms",
        ],
        "do_not_mention": ["FSSAI unless processing/selling food products"],
    },
    "manufacturing": {
        "relevant_checks": [
            "Local Panchayat / Municipal trade NOC for workshop/unit location",
            "State Pollution Control Board consent ONLY if the process generates regulated waste/effluents/noise",
        ],
        "optional_recommendations": [
            "Udyam MSME registration (optional)",
            "Worker safety gear and electrical load approval",
        ],
        "requires_verification": [
            "Zoning rules for residential vs industrial/artisan workshops",
            "Factory/labour law applicability based on headcount and power usage",
        ],
        "do_not_mention": ["FSSAI unless manufacturing food products"],
    },
    "education": {
        "relevant_checks": [
            "Commercial premises permission / Shop & Establishment registration where applicable",
            "Basic student safety, ventilation, drinking water, and fire safety norms",
        ],
        "optional_recommendations": [
            "Udyam MSME registration (optional for eligible service providers)",
            "Clear written fee/attendance policies for parents and students",
        ],
        "requires_verification": [
            "Local municipal/panchayat rules for coaching/tuition centers",
            "Specific state coaching-center registration thresholds (if applicable)",
        ],
        "do_not_mention": ["FSSAI", "food safety license", "APMC", "seed/pesticide license"],
    },
    "transport": {
        "relevant_checks": [
            "Commercial vehicle registration and appropriate commercial driving license",
            "Valid vehicle insurance, fitness certificate, and PUC certificate",
            "State/regional transport permit as applicable to vehicle type and route",
        ],
        "optional_recommendations": [
            "Udyam MSME registration (optional)",
            "GPS/basic trip-log bookkeeping",
        ],
        "requires_verification": [
            "Exact Gujarat RTO permit fees, road tax, and passenger/goods permit rules",
        ],
        "do_not_mention": ["FSSAI", "food safety license", "seed/pesticide license"],
    },
}


def format_inr_indian(amount: float | int) -> str:
    """Format a number in standard Indian digit grouping (e.g. ₹10,00,000)."""
    val = float(amount)
    is_neg = val < 0
    val = abs(val)
    whole = int(round(val)) if abs(val - round(val)) < 1e-6 else int(val)
    frac = f"{val - int(val):.2f}"[1:] if abs(val - round(val)) >= 1e-6 else ""

    s = str(whole)
    if len(s) > 3:
        last3 = s[-3:]
        rest = s[:-3]
        groups = []
        while len(rest) > 2:
            groups.insert(0, rest[-2:])
            rest = rest[:-2]
        if rest:
            groups.insert(0, rest)
        formatted = ",".join(groups) + "," + last3
    else:
        formatted = s
    return f"{'-' if is_neg else ''}₹{formatted}{frac}"


def validate_and_sanitize_financial_references(
    text: str,
    finance: dict[str, Any],
    category_id: str = "",
) -> tuple[str, dict[str, Any]]:
    """
    Deterministically audit and repair common LLM numeric typos against
    authoritative P11 financial_engine.py values (never alters engine outputs).
    """
    summary = finance.get("financial_summary") or {}
    repayment = finance.get("repayment") or {}
    costs = finance.get("business_costs") or {}

    authoritative_amounts: list[tuple[str, float]] = []
    for label, raw in [
        ("project_cost", summary.get("project_cost")),
        ("eligible_loan", summary.get("eligible_loan")),
        ("available_margin_capital", summary.get("available_margin_capital")),
        ("total_repayment", repayment.get("total_repayment")),
        ("total_interest", repayment.get("total_interest")),
        ("quarterly_installment", repayment.get("quarterly_installment")),
        ("working_capital_required", costs.get("working_capital_required")),
    ]:
        if isinstance(raw, (int, float)) and raw > 0:
            authoritative_amounts.append((label, float(raw)))

    corrections: list[str] = []
    cleaned = text
    valid_rounded_values = {int(round(val)) for _, val in authoritative_amounts}

    # 1. Catch 10x extra-zero typos ONLY when ten_x is NOT itself a valid authoritative P11 value
    #    (e.g., never rewrite project_cost ₹10,00,000 as a 10x typo of margin capital ₹1,00,000).
    for label, auth_val in authoritative_amounts:
        auth_inr = format_inr_indian(auth_val)
        ten_x_int = int(round(auth_val * 10.0))
        if ten_x_int in valid_rounded_values:
            continue
        ten_x_western = f"{ten_x_int:,}"
        ten_x_indian = format_inr_indian(ten_x_int).lstrip("₹")
        ten_x_plain = str(ten_x_int)
        for bad_num in {ten_x_western, ten_x_indian, ten_x_plain}:
            pattern = re.compile(
                rf"(?:₹|Rs\.?\s*){re.escape(bad_num)}(?:\.0+)?\b"
            )
            if pattern.search(cleaned):
                cleaned = pattern.sub(auth_inr, cleaned)
                corrections.append(
                    f"Replaced 10x typo for {label} (₹{bad_num}) with authoritative {auth_inr}."
                )

    # 2. Normalize Western-comma exact integer forms (e.g. ₹1,000,000.0 -> ₹10,00,000)
    for label, auth_val in authoritative_amounts:
        if abs(auth_val - round(auth_val)) < 1e-6 and auth_val >= 100000:
            auth_inr = format_inr_indian(auth_val)
            western = f"{int(round(auth_val)):,}"
            pattern_w = re.compile(rf"(?:₹|Rs\.?\s*){re.escape(western)}(?:\.0+)?\b")
            if pattern_w.search(cleaned):
                cleaned = pattern_w.sub(auth_inr, cleaned)
                corrections.append(
                    f"Normalized Western format ₹{western} for {label} to Indian format {auth_inr}."
                )

    # 3. Strip stray FSSAI mentions for strictly non-food categories if LLM slipped
    cat_lower = (category_id or "").strip().lower()
    compliance_flags: list[str] = []
    if cat_lower in ("beauty", "education", "clothing", "electronics", "transport"):
        if re.search(r"\bFSSAI\b", cleaned, flags=re.IGNORECASE):
            cleaned = re.sub(
                r"\s*(?:or\s+|/\s*)?FSSAI\s*(?:registration|license|guidelines|compliance|certification|/\s*health\s+guidelines)?",
                "",
                cleaned,
                flags=re.IGNORECASE,
            )
            compliance_flags.append(
                f"Removed irrelevant FSSAI reference for non-food category '{cat_lower}'."
            )

    return cleaned, {
        "verified_against_engine": True,
        "corrections_applied": corrections,
        "compliance_flags": compliance_flags,
        "authoritative_project_cost": format_inr_indian(summary["project_cost"])
        if isinstance(summary.get("project_cost"), (int, float))
        else None,
    }


class GeminiNotConfiguredError(RuntimeError):
    """Raised when GEMINI_API_KEY is missing from environment."""


def is_gemini_configured() -> bool:
    """Return True if a non-placeholder GEMINI_API_KEY is present without exposing it."""
    return bool(get_gemini_api_key())


def _create_client() -> genai.Client:
    api_key = get_gemini_api_key()
    if not api_key:
        raise GeminiNotConfiguredError(
            "GEMINI_API_KEY is not configured in backend/.env."
        )
    return genai.Client(api_key=api_key)


def build_advisory_context_metadata(advisory_context: dict[str, Any]) -> dict[str, Any]:
    """
    Build deterministic location-hierarchy and input-completeness metadata
    so Gemini never mixes administrative levels, forces a single model when
    inputs are missing, or pretends affordability can be assessed with ₹0 costs.
    """
    business = advisory_context.get("business_profile", {})
    research_data = advisory_context.get("research_data", {})

    def _clean(val: Any) -> str:
        text = str(val).strip() if val is not None else ""
        return text if text else "Not provided"

    village = _clean(business.get("village") or business.get("location"))
    taluka = _clean(business.get("taluka"))
    district = _clean(business.get("district"))
    state = _clean(business.get("state"))
    locality = _clean(business.get("locality"))
    market_radius_km = business.get("market_radius_km", 5)

    location_hierarchy = {
        "village_or_town": village,
        "taluka_or_block": taluka,
        "district": district,
        "state": state,
        "locality_landmark": locality,
        "market_radius_km": market_radius_km,
    }

    monthly_opex = float(business.get("monthly_operating_cost") or 0)
    wc_months = int(business.get("working_capital_months") or 0)
    raw_details = business.get("category_details") or {}
    filled_details = {
        k: v
        for k, v in raw_details.items()
        if v is not None and str(v).strip() != ""
    }
    resources = [r for r in (business.get("available_resources") or []) if str(r).strip()]
    proposed_idea = str(business.get("proposed_business_idea") or "").strip()
    user_obs_present = bool(
        research_data.get("competitors")
        or research_data.get("suppliers")
        or research_data.get("market_prices")
        or research_data.get("user_notes")
    )

    missing_critical_inputs: list[str] = []
    if monthly_opex <= 0:
        missing_critical_inputs.append(
            "Monthly operating cost is ₹0 / not provided (cannot assess real working capital, break-even, or profitability)."
        )
    if wc_months <= 0:
        missing_critical_inputs.append(
            "Working capital buffer is 0 months / not provided (early-stage cash-flow cushion is unestimated)."
        )
    if not filled_details:
        missing_critical_inputs.append(
            "Category-specific operational details (such as unit/animal count, scale, shed/space, or sales channel) were not provided."
        )
    if not resources:
        missing_critical_inputs.append(
            "Available land, shop/shed, equipment, or infrastructure resources were not specified."
        )
    if not proposed_idea:
        missing_critical_inputs.append(
            "Specific proposed business idea / model was not described."
        )
    if not user_obs_present:
        missing_critical_inputs.append(
            "No local field observations (nearby competitors, suppliers, or observed local prices) were provided."
        )

    can_assess_affordability = monthly_opex > 0 and wc_months > 0
    assessment_status = "PRELIMINARY" if can_assess_affordability else "INCOMPLETE"
    insufficient_for_single_recommendation = (
        not can_assess_affordability or not filled_details or not resources
    )

    competitor_discovery = advisory_context.get("competitor_discovery") or {}
    comp_status = str(competitor_discovery.get("status") or "unavailable")
    comp_places = list(competitor_discovery.get("places") or [])
    comp_summary = {
        "status": comp_status,
        "source": competitor_discovery.get("source_label") or "Google Places API (New)",
        "retrieved_at": competitor_discovery.get("retrieved_at"),
        "search_radius_km": competitor_discovery.get("radius_km", market_radius_km),
        "raw_returned_count": competitor_discovery.get("raw_returned_count", 0),
        "excluded_outside_radius_count": competitor_discovery.get(
            "excluded_outside_radius_count", 0
        ),
        "within_radius_count": len(comp_places),
        "geocoded_center": competitor_discovery.get("center"),
        "notice": competitor_discovery.get("notice"),
        "places": [
            {
                "name": p.get("name"),
                "category": p.get("category") or p.get("primary_type"),
                "distance_km": p.get("distance_km"),
                "rating": p.get("rating"),
                "rating_count": p.get("rating_count"),
                "address": p.get("address"),
                "google_maps_uri": p.get("google_maps_uri"),
                "evidence_status": p.get("evidence_status", "third_party"),
            }
            for p in comp_places
        ],
    }

    return {
        "assessment_status": assessment_status,
        "can_assess_profitability_and_repayment": can_assess_affordability,
        "insufficient_for_single_recommendation": insufficient_for_single_recommendation,
        "monthly_operating_cost_provided": monthly_opex > 0,
        "working_capital_months_provided": wc_months > 0,
        "category_details_filled_count": len(filled_details),
        "available_resources_count": len(resources),
        "user_observations_provided": user_obs_present,
        "live_competitor_status": comp_status,
        "live_competitor_count": len(comp_places),
        "missing_critical_inputs": missing_critical_inputs,
        "location_hierarchy": location_hierarchy,
        "competitor_evidence": comp_summary,
    }


def generate_business_advice(advisory_context: dict[str, Any]) -> str:
    """Generate structured, evidence-aware business advice using Gemini."""
    business = advisory_context["business_profile"]
    finance = advisory_context["financial_analysis"]
    category_research = advisory_context.get("category_research", {})
    research_data = advisory_context.get("research_data", {})
    language_code = advisory_context.get("language", "en")
    target_language = LANGUAGE_NAMES.get(language_code, "English")

    meta = build_advisory_context_metadata(advisory_context)
    loc = meta["location_hierarchy"]
    cat_id = str(business.get("business_category") or "").strip().lower()
    compliance_guide = CATEGORY_COMPLIANCE_GUIDE.get(
        cat_id,
        {
            "relevant_checks": ["Local Panchayat / Municipal trade permission as applicable"],
            "optional_recommendations": ["Udyam MSME registration (optional)"],
            "requires_verification": ["Verify category-specific licenses with local authorities"],
            "do_not_mention": ["FSSAI unless the business handles food/dairy"],
        },
    )
    summary = finance.get("financial_summary") or {}
    auth_project_cost = (
        format_inr_indian(summary["project_cost"])
        if isinstance(summary.get("project_cost"), (int, float))
        else "See Part B"
    )
    auth_eligible_loan = (
        format_inr_indian(summary["eligible_loan"])
        if isinstance(summary.get("eligible_loan"), (int, float))
        else "See Part B"
    )
    auth_margin = (
        format_inr_indian(summary["available_margin_capital"])
        if isinstance(summary.get("available_margin_capital"), (int, float))
        else "See Part B"
    )

    client = _create_client()
    model_name = get_gemini_model()

    prompt = f"""
You are GramBiz AI, an AI-powered rural business advisory assistant for India (P11).

RESPONSE LANGUAGE REQUIREMENT:
Write the ENTIRE report in {target_language}.
Keep currency symbol ₹, standard INDIAN numeric comma formatting (e.g., {auth_project_cost} — NEVER write Western commas like ₹1,000,000 and NEVER add an extra zero like ₹10,000,000),
and ALL supplied P11 financial engine numbers strictly unchanged.

AUTHORITATIVE FINANCIAL ANCHORS (DO NOT RECALCULATE OR ALTER):
- Available Margin Capital: {auth_margin}
- Calculated P11 Project Cost Ceiling (10% margin basis): {auth_project_cost}
- Eligible Loan Amount: {auth_eligible_loan}

CATEGORY-SPECIFIC COMPLIANCE & REGULATORY SCOPE (ONLY USE RELEVANT ITEMS):
{json.dumps(compliance_guide, indent=2, ensure_ascii=False)}
- Clearly distinguish: [Mandatory Check], [Optional Recommendation], and [Requires Verification with Local Authorities].
- NEVER invent government schemes, subsidies, or irrelevant licenses listed in `do_not_mention`.

STRICT LOCATION HIERARCHY (NEVER MIX THESE LEVELS):
- Village / Town: {loc['village_or_town']}
- Taluka / Block: {loc['taluka_or_block']}
- District: {loc['district']}
- State: {loc['state']}
- Locality / Landmark: {loc['locality_landmark']}
- Market Radius: {loc['market_radius_km']} km

DETERMINISTIC ASSESSMENT COMPLETENESS CHECK:
{json.dumps({k: v for k, v in meta.items() if k != "competitor_evidence"}, indent=2, ensure_ascii=False)}

LIVE THIRD-PARTY COMPETITOR EVIDENCE (GOOGLE PLACES API (NEW) — READ-ONLY):
{json.dumps(meta["competitor_evidence"], indent=2, ensure_ascii=False)}

BUSINESS PROFILE (EXACT USER INPUTS):
{json.dumps(business, indent=2, ensure_ascii=False)}

CATEGORY RESEARCH REQUIREMENTS:
{json.dumps(category_research, indent=2, ensure_ascii=False)}

AVAILABLE LOCAL RESEARCH & USER OBSERVATIONS:
{json.dumps(research_data, indent=2, ensure_ascii=False)}

FINANCIAL ANALYSIS (DETERMINISTIC P11 ENGINE — READ-ONLY, DO NOT ALTER):
{json.dumps(finance, indent=2, ensure_ascii=False)}

Write a clear, honest, rural-entrepreneur-friendly Markdown report using this EXACT 3-part separation:

## Part A — Submitted Profile & Assessment Completeness
- Restate the exact location hierarchy clearly (Village/Town, Taluka/Block, District, State, Market Radius) using exact submitted spellings. Do NOT merge or interchange them.
- Restate the user's exact inputs: category, proposed idea, experience, available margin capital, monthly operating cost, working capital buffer (months), listed resources, and category-specific details (explicitly note what is blank/missing).
- If `assessment_status` is `INCOMPLETE`, display a clear warning block:
  **Assessment Status: INCOMPLETE — Profitability, cash flow, and repayment affordability cannot yet be assessed.**
  List every item from `missing_critical_inputs` and ask the entrepreneur to provide realistic estimates before investing.

## Part B — Deterministic P11 Financial Engine Outputs (Read-Only, Verified)
- Present a concise Markdown table of the exact supplied P11 engine numbers verbatim (Available Margin Capital, Feasible Project Cost on 10% margin basis, Requested Loan on 90% basis, Eligible Loan Amount, Required Own Contribution, Additional Contribution Required if any, Applicable P11 Scheme, Annual Interest Rate, Tenure, Moratorium, Repayment Period, Quarterly Installment, Total Interest, Total Repayment, Working Capital Required).
- Explicitly mark these values `[Verified — P11 Engine]`.
- Explicitly note:
  - The calculated project cost is ONLY a mathematical maximum ceiling from 10% margin capital — **NOT a recommended investment size**.
  - Monthly compounding and capitalization of interest during moratorium is an explicit modelling assumption.
  - Working capital is calculated separately and is NOT automatically added to P11 project cost.
  - If `monthly_operating_cost` or `working_capital_months` is 0, clearly state that ₹0 working capital reflects **missing user input**, NOT zero real-world working capital need.
  - Do NOT alter, round differently, or re-derive any engine calculation.

## Part C — AI Advisory & Hypotheses (Clearly Separate from Engine Math & Third-Party Listings)
Include ALL numbered sections below, actively grounding the six core feasibility areas in the supplied `competitor_evidence` (Google Places API (New)) while strictly separating third-party facts from AI interpretation:

### 1. Local Market & Market Reach ({loc['market_radius_km']} km Reach)
- Explain the selected business category in simple language linked to the entrepreneur's submitted inputs and exact location hierarchy.
- Cite the exact `competitor_evidence` source (**Google Places API (New)**), retrieval timestamp (`retrieved_at`), search radius (`{loc['market_radius_km']} km`), and count of mapped businesses inside the radius (`within_radius_count`) plus any excluded outside the radius (`excluded_outside_radius_count`).
- Explicitly explain what that count **indicates** vs **does NOT establish**:
  - A higher count of mapped listings indicates an established mapped presence — NOT a complete census of all competitors (informal/unlisted businesses may also exist).
  - A lower count indicates a possible opening to investigate — NOT proven unmet demand.
- If `live_competitor_status` is `unavailable`, state the exact data-unavailable notice honestly; do NOT invent competitors.
- Mark purchasing power, overall market size, and village-level demand as `[Requires Local Verification]` or `[Estimate]` — never as verified facts.

### 2. Consumer Base & Distribution Opportunities
- Describe likely customer segments and practical distribution/sales channels around village/town **{loc['village_or_town']}** (taluka/block **{loc['taluka_or_block']}**, district **{loc['district']}**, state **{loc['state']}**).
- Relate distribution ideas to the geographic spread (`distance_km`) of mapped Google Places listings if available.
- Tag EVERY unverified segment, regional demand claim, and any cooperative/mandi/buyer reference as `[AI Hypothesis]` or `[Requires Local Verification]`.

### 3. Underserved Niches & Three Business Model Options (Linked to Your Inputs)
- Note potential underserved niches suggested cautiously by gaps in the mapped listing categories/types (clearly marked `[AI Hypothesis]` — NOT proven demand!).
- Suggest 3 distinct, realistic models within the selected category spanning different scales (e.g., smaller low-risk start, phased/pilot model, and differentiated/service-led option).
- For EACH model explain: what the entrepreneur will do, required resources vs user's listed `available_resources`/`category_details`, fit with `experience`, operating-cost/working-capital implications (`[Requires Local Cost Verification]`), main risks, and why NOT to automatically scale to the max P11 project cost ceiling.

### 4. Model Selection / Scale Evaluation
- Check `insufficient_for_single_recommendation` strictly:
  - **If `true`:** Do **NOT** force or recommend a single business model (and do NOT recommend a medium-scale unit just because the P11 ceiling is high, such as ₹10 lakh). Explicitly write: **Multiple options presented — insufficient inputs to select one model.** List which missing inputs are needed and compare pros/cons objectively.
  - **If `false`:** Compare all 3 models side-by-side and explain cautiously which model aligns best with the submitted inputs, marking the choice `[AI Hypothesis]`.

### 5. Competitor Mapping & Positioning (Google Places API (New))
- If `competitor_evidence.places` is non-empty:
  - Summarize the **actual** mapped businesses in a concise Markdown table using ONLY exact supplied values (Business Name, Category, Distance km, Rating / Review Count — write `Not listed` if `null`, Evidence Tag `[Third-Party — Google Places API (New)]`).
  - Include the source name (**Google Places API (New)**) and `retrieved_at` date/time.
  - Explain clearly that **Google ratings and review counts are customer-platform signals — NOT verified revenue, profit, or market share.**
  - Explain positioning options relative to the mapped listings without inventing competitor prices or service menus.
  - State clearly that this is **NOT a complete list of all local competitors** (unlisted/informal sellers must be checked locally).
- If `competitor_evidence.places` is empty and `status` is `success`:
  - Explicitly state **0 matching businesses were found in Google Places within {loc['market_radius_km']} km** and do NOT invent any competitor names.
- If `competitor_evidence.status` is `unavailable`:
  - Display an explicit **Competitor data unavailable** notice with `competitor_evidence.notice` and do NOT invent competitors.

### 6. SWOT Analysis (Evidence- & Input-Linked)
- Strengths, Weaknesses, Opportunities, and Threats — cite actual user inputs (`[User-Provided — Unverified]`), P11 outputs (`[Verified — P11 Engine]`), and mapped Google Places count/ratings (`[Third-Party — Google Places API (New)]`). Tag any interpretation `[AI Hypothesis]` / `[Requires Local Verification]`.

### 7. Local Threats & Competition
- Discuss real competitive density/cluster threats visible in the mapped distances & review counts (`[Third-Party — Google Places API (New)]`), plus supply, seasonality, spoilage/storage, price competition, working-capital cash flow, and repayment burden cautiously.
- Never claim competitor pricing is known unless entered by the user.

### 8. Financial Feasibility & Repayment Affordability
- Refer strictly back to the Part B P11 engine outputs without inventing new figures.
- If `can_assess_profitability_and_repayment` is `false`, state unambiguously that **profitability, cash flow, and loan repayment affordability cannot yet be assessed** because monthly operating cost and/or working capital buffer are zero/missing.
- Never claim quarterly installments are affordable without verified revenue and operating cash flow.
- Clarify that final loan eligibility and approval are decided solely by the lending agency, and the P11 engine does NOT evaluate or approve other government schemes (such as PMEGP, PMMY, etc.).

### 9. Practical Next Steps (Low-Risk Validation First)
- Give numbered, practical actions to validate actual competitor pricing, unlisted local shops, supplier terms, buyers, and licenses BEFORE taking any loan or scaling up. Recommend re-running once realistic monthly operating cost and working-capital months are gathered.

### 10. Local Information Requiring Verification
- List exact local facts (asset/equipment prices, product/service procurement & retail prices, unlisted competitors, actual customer demand, purchasing power, suppliers, buyers/cooperatives, licenses) that must be verified in **{loc['village_or_town']}** / taluka **{loc['taluka_or_block']}** / district **{loc['district']}**.

MANDATORY ANTI-HALLUCINATION & CONSISTENCY RULES:
- NEVER fabricate competitor names, ratings, distances, review counts, addresses, Google Maps links, or prices.
- NEVER invent missing fields (write `Not listed` or `Requires local verification`).
- NEVER describe Google Places listings as a complete list of all local competitors.
- NEVER equate Google ratings or review counts with verified revenue, profitability, or market share.
- NEVER interpret zero/few mapped listings as proof of unmet demand without field verification.
- NEVER mix or interchange Village/Town, Taluka/Block, and District names.
- NEVER recommend a medium-scale or max-ceiling project simply because the P11 formula outputs a high project cost (e.g., ₹10 lakh).
- NEVER state regional demand, industry hubs, or cooperative networks (even in well-known districts like Anand) as verified village facts — ALWAYS tag them `[AI Hypothesis]` and `[Requires Local Verification]`.
- NEVER claim business success, guaranteed profits, or loan approval.
- Label statements consistently using: `[Verified — P11 Engine]`, `[Third-Party — Google Places API (New)]`, `[User-Provided — Unverified]`, `[Estimate]`, `[AI Hypothesis]`, or `[Requires Local Verification]`.
"""

    models_to_try = [model_name] + [
        m for m in _TRANSIENT_FALLBACK_MODELS if m != model_name
    ]
    last_error: Exception | None = None

    for idx, candidate_model in enumerate(models_to_try):
        max_attempts = 2 if idx == 0 else 1
        for attempt in range(1, max_attempts + 1):
            try:
                response = client.models.generate_content(
                    model=candidate_model,
                    contents=prompt,
                )
                if not response.text or not response.text.strip():
                    raise RuntimeError("Gemini returned an empty response.")
                sanitized_text, validation_meta = validate_and_sanitize_financial_references(
                    response.text.strip(),
                    finance,
                    category_id=cat_id,
                )
                if validation_meta["corrections_applied"] or validation_meta["compliance_flags"]:
                    logger.info(
                        "Advisory QA sanitizer applied %d financial / %d compliance fixes (%s)",
                        len(validation_meta["corrections_applied"]),
                        len(validation_meta["compliance_flags"]),
                        cat_id,
                    )
                logger.info("Gemini advisory generated using %s", candidate_model)
                return sanitized_text
            except Exception as error:
                last_error = error
                err_text = str(error)
                is_transient = (
                    "503" in err_text
                    or "UNAVAILABLE" in err_text.upper()
                    or "429" in err_text
                )
                logger.warning(
                    "Gemini call failed on %s attempt %d/%d (%s)",
                    candidate_model,
                    attempt,
                    max_attempts,
                    type(error).__name__,
                )
                if not is_transient:
                    raise
                if attempt < max_attempts:
                    time.sleep(1.5)

    assert last_error is not None
    raise last_error
