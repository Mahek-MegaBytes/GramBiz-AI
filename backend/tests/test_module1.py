"""
Module 1 automated verification tests for GramBiz AI (P11) unified backend.

Uses an isolated temporary SQLite database and a temporary test JWT secret
(never touches any real .env file or production database).
"""

import os
import sys
import tempfile
from pathlib import Path

# Ensure backend root is importable
BACKEND_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_ROOT))

# Configure isolated test environment BEFORE importing app modules
_tmp_db = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
_tmp_db.close()

os.environ["DATABASE_URL"] = f"sqlite:///{_tmp_db.name}"
os.environ["JWT_SECRET_KEY"] = "test-only-ephemeral-secret-not-for-production-1234567890"
os.environ["GEMINI_API_KEY"] = ""
os.environ["GROQ_API_KEY"] = ""
os.environ["SMTP_USERNAME"] = ""
os.environ["SMTP_PASSWORD"] = ""

from fastapi.testclient import TestClient  # noqa: E402
import pytest  # noqa: E402

from app.database.session import engine  # noqa: E402
from app.main import app  # noqa: E402
from engines.financial_engine import SCHEMES, calculate_project_finance  # noqa: E402

client = TestClient(app)


@pytest.fixture(scope="session", autouse=True)
def cleanup_tmp_db():
    yield
    engine.dispose()
    try:
        os.remove(_tmp_db.name)
    except OSError:
        pass


def test_health_exposes_booleans_only():
    res = client.get("/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "healthy"
    services = body["services"]
    assert services["financial_engine"] is True
    assert services["gemini_configured"] is False
    assert services["groq_configured"] is False
    assert services["live_local_research_connected"] is False
    # Never expose key strings in response
    text = res.text
    assert "SECRET" not in text
    assert "AIza" not in text
    assert "gsk_" not in text


def test_no_hardcoded_keys_in_config():
    cfg_text = (BACKEND_ROOT / "app" / "config.py").read_text(encoding="utf-8")
    assert "gsk_" not in cfg_text
    assert "AIza" not in cfg_text


def test_all_ten_categories_have_distinct_fields():
    res = client.get("/api/v1/research/categories")
    assert res.status_code == 200
    data = res.json()
    assert data["total_categories"] == 10
    expected_ids = {
        "dairy", "clothing", "grocery", "food", "electronics",
        "beauty", "agriculture", "manufacturing", "education", "transport",
    }
    ids = {c["category_id"] for c in data["categories"]}
    assert ids == expected_ids

    field_sets = []
    for cid in expected_ids:
        detail = client.get(f"/api/v1/research/category/{cid}")
        assert detail.status_code == 200
        cfg = detail.json()["research_configuration"]
        assert cfg["live_data_connected"] is False
        assert len(cfg["required_research_fields"]) >= 5
        assert len(cfg["conditional_fields"]) >= 3
        field_sets.append(tuple(cfg["required_research_fields"]))

    # Every category has its own distinct research field configuration
    assert len(set(field_sets)) == 10

    missing = client.get("/api/v1/research/category/nonexistent_category")
    assert missing.status_code == 404


def test_p11_schemes_endpoint_is_separated_and_matches_engine():
    res = client.get("/api/v1/finance/schemes")
    assert res.status_code == 200
    body = res.json()
    assert body["scope"] == "p11_engine_only"
    assert len(body["schemes"]) == 2
    by_id = {s["scheme_id"]: s for s in body["schemes"]}
    for sid, raw in SCHEMES.items():
        assert by_id[sid]["name"] == raw["name"]
        assert by_id[sid]["max_project_cost"] == raw["max_project_cost"]
        assert by_id[sid]["max_loan"] == raw["max_loan"]
        assert by_id[sid]["annual_interest_rate"] == raw["annual_interest_rate"]
        assert by_id[sid]["tenure_months"] == raw["tenure_months"]
        assert by_id[sid]["moratorium_months"] == raw["moratorium_months"]


def test_financial_api_matches_direct_engine_verbatim():
    cases = [
        {"available_capital": 10000, "monthly_operating_cost": 5000, "working_capital_months": 3},
        {"available_capital": 14000, "monthly_operating_cost": 0, "working_capital_months": 0},
        {"available_capital": 14001, "monthly_operating_cost": 10000, "working_capital_months": 2},
        {"available_capital": 500000, "monthly_operating_cost": 0, "working_capital_months": 0},
    ]
    for payload in cases:
        res = client.post("/api/v1/finance/calculate", json=payload)
        assert res.status_code == 200
        api_out = res.json()["financial_analysis"]
        direct_out = calculate_project_finance(
            available_margin_capital=payload["available_capital"],
            monthly_operating_cost=payload["monthly_operating_cost"],
            working_capital_months=payload["working_capital_months"],
        )
        assert api_out == direct_out

    # Boundary check: 14,000 margin -> Micro Finance cap 125,000 -> Rs. 1,000 additional contribution
    cap_res = client.post("/api/v1/finance/calculate", json={"available_capital": 14000})
    summary = cap_res.json()["financial_analysis"]["financial_summary"]
    assert summary["project_cost"] == 140000.0
    assert summary["eligible_loan"] == 125000.0
    assert summary["additional_contribution_required"] == 1000.0

    # Over-limit check: margin > 5,00,000 (project cost > 50 lakh)
    over = client.post("/api/v1/finance/calculate", json={"available_capital": 500001})
    assert over.status_code == 400

    # Working capital validation: months > 0 without monthly cost
    bad_wc = client.post(
        "/api/v1/finance/calculate",
        json={"available_capital": 10000, "monthly_operating_cost": 0, "working_capital_months": 3},
    )
    assert bad_wc.status_code == 400


def test_local_research_honesty_and_evidence_tags():
    res = client.post(
        "/api/v1/research/local-assessment",
        json={
            "category_id": "dairy",
            "state": "Gujarat",
            "district": "Anand",
            "taluka": "Anand",
            "village": "SampleVillage",
            "local_observations": {
                "market_prices": [
                    {"product_or_service": "Buffalo milk", "price": 62, "unit": "litre"}
                ]
            },
        },
    )
    assert res.status_code == 200
    rd = res.json()["research_data"]
    assert rd["live_data_connected"] is False
    assert rd["research_mode"] == "user_augmented"
    assert rd["population"] is None
    assert rd["competitors"] == []
    assert rd["market_prices"][0]["evidence_status"] == "user_provided"
    assert all(item["evidence_status"] == "requires_verification" for item in rd["checklist"])


def test_missing_ai_keys_return_503_not_crash():
    chat_res = client.post(
        "/api/v1/chat/",
        json={"messages": [{"role": "user", "content": "Hello"}], "language": "hi"},
    )
    assert chat_res.status_code == 503

    adv_res = client.post(
        "/api/v1/business/advisory",
        json={
            "state": "Gujarat",
            "district": "Anand",
            "village": "Test",
            "business_category": "dairy",
            "available_capital": 10000,
            "experience": "beginner",
            "language": "gu",
        },
    )
    assert adv_res.status_code == 503


def test_auth_and_report_ownership_isolation():
    # Unauthenticated access blocked
    assert client.get("/api/v1/reports/").status_code == 401

    # Register two users
    u1 = client.post("/api/v1/auth/register", json={
        "full_name": "User One", "email": "user1@example.com", "password": "Password@123",
    })
    assert u1.status_code == 201

    u2 = client.post("/api/v1/auth/register", json={
        "full_name": "User Two", "email": "user2@example.com", "password": "Password@123",
    })
    assert u2.status_code == 201

    # Login both
    t1 = client.post("/api/v1/auth/login", json={
        "email": "user1@example.com", "password": "Password@123",
    }).json()["access_token"]
    t2 = client.post("/api/v1/auth/login", json={
        "email": "user2@example.com", "password": "Password@123",
    }).json()["access_token"]

    h1 = {"Authorization": f"Bearer {t1}"}
    h2 = {"Authorization": f"Bearer {t2}"}

    # Public analyze endpoint leaks no private user info
    an = client.post("/api/v1/business/analyze", json={
        "state": "Gujarat", "district": "Anand", "village": "V1",
        "business_category": "dairy", "available_capital": 10000,
        "experience": "beginner", "language": "en",
    })
    assert an.status_code == 200
    assert "user1@example.com" not in an.text

    # Save report under User 1
    fin = calculate_project_finance(available_margin_capital=10000)
    save = client.post(
        "/api/v1/reports/",
        headers=h1,
        json={
            "business_profile": an.json()["business_profile"],
            "category_research": an.json()["category_research"],
            "research_data": an.json()["research_data"],
            "financial_analysis": fin,
            "advisory_text": "Sample advisory text",
            "language": "en",
        },
    )
    assert save.status_code == 201
    report_id = save.json()["id"]

    # User 1 sees it
    assert len(client.get("/api/v1/reports/", headers=h1).json()) == 1
    assert client.get(f"/api/v1/reports/{report_id}", headers=h1).status_code == 200

    # User 2 CANNOT list, view, or delete User 1's report
    assert client.get("/api/v1/reports/", headers=h2).json() == []
    assert client.get(f"/api/v1/reports/{report_id}", headers=h2).status_code == 404
    assert client.delete(f"/api/v1/reports/{report_id}", headers=h2).status_code == 404

    # User 1 CAN delete their own report
    assert client.delete(f"/api/v1/reports/{report_id}", headers=h1).status_code == 200
    assert client.get("/api/v1/reports/", headers=h1).json() == []


def test_placeholder_secrets_are_ignored_and_providers_are_independent(monkeypatch):
    # Placeholder tokens must NEVER be treated as real credentials
    monkeypatch.setenv("JWT_SECRET_KEY", "REPLACE_WITH_FRESH_JWT_SECRET_KEY")
    monkeypatch.setenv("GEMINI_API_KEY", "REPLACE_WITH_FRESH_GEMINI_API_KEY")
    monkeypatch.setenv("GROQ_API_KEY", "REPLACE_WITH_FRESH_GROQ_API_KEY")
    monkeypatch.setenv("SMTP_USERNAME", "your_email@example.com")
    monkeypatch.setenv("SMTP_PASSWORD", "REPLACE_WITH_APP_PASSWORD")

    res = client.get("/health")
    assert res.status_code == 200
    services = res.json()["services"]
    assert services["auth_configured"] is False
    assert services["gemini_configured"] is False
    assert services["groq_configured"] is False
    assert services["smtp_configured"] is False
    assert "REPLACE_WITH_" not in res.text

    # Only Gemini configured -> Groq stays False, finance & health stay healthy
    monkeypatch.setenv("GEMINI_API_KEY", "ephemeral-unit-test-gemini-value")
    s2 = client.get("/health").json()["services"]
    assert s2["gemini_configured"] is True
    assert s2["groq_configured"] is False
    assert s2["financial_engine"] is True
    assert client.post("/api/v1/chat/", json={"messages": [{"role": "user", "content": "Hi"}]}).status_code == 503

    # Only Groq configured -> Gemini stays False, advisory returns 503 cleanly
    monkeypatch.setenv("GEMINI_API_KEY", "")
    monkeypatch.setenv("GROQ_API_KEY", "ephemeral-unit-test-groq-value")
    s3 = client.get("/health").json()["services"]
    assert s3["gemini_configured"] is False
    assert s3["groq_configured"] is True
    assert s3["financial_engine"] is True
    adv_res = client.post(
        "/api/v1/business/advisory",
        json={
            "state": "Gujarat",
            "district": "Anand",
            "village": "Test",
            "business_category": "dairy",
            "available_capital": 10000,
            "experience": "beginner",
            "language": "en",
        },
    )
    assert adv_res.status_code == 503


def test_advisory_context_metadata_completeness_and_location_hierarchy():
    from services.gemini_service import build_advisory_context_metadata

    incomplete_ctx = {
        "business_profile": {
            "village": "Vasad",
            "taluka": "Borsad",
            "district": "Anand",
            "state": "Gujarat",
            "market_radius_km": 5,
            "business_category": "dairy",
            "available_capital": 100000,
            "monthly_operating_cost": 0,
            "working_capital_months": 0,
            "category_details": {},
            "available_resources": [],
            "proposed_business_idea": "",
        },
        "research_data": {},
    }
    meta = build_advisory_context_metadata(incomplete_ctx)
    assert meta["assessment_status"] == "INCOMPLETE"
    assert meta["can_assess_profitability_and_repayment"] is False
    assert meta["insufficient_for_single_recommendation"] is True
    assert len(meta["missing_critical_inputs"]) >= 5
    assert meta["location_hierarchy"]["village_or_town"] == "Vasad"
    assert meta["location_hierarchy"]["taluka_or_block"] == "Borsad"
    assert meta["location_hierarchy"]["district"] == "Anand"
    assert meta["location_hierarchy"]["state"] == "Gujarat"

    complete_ctx = {
        "business_profile": {
            "village": "Vasad",
            "taluka": "Borsad",
            "district": "Anand",
            "state": "Gujarat",
            "market_radius_km": 7,
            "business_category": "dairy",
            "available_capital": 100000,
            "monthly_operating_cost": 25000,
            "working_capital_months": 3,
            "category_details": {"livestock_type": "buffalo", "animal_count": 4},
            "available_resources": ["own_land", "electricity_water"],
            "proposed_business_idea": "Small village milk collection & supply unit",
        },
        "research_data": {"competitors": [{"business_name": "Local Dairy"}]},
    }
    meta2 = build_advisory_context_metadata(complete_ctx)
    assert meta2["assessment_status"] == "PRELIMINARY"
    assert meta2["can_assess_profitability_and_repayment"] is True
    assert meta2["insufficient_for_single_recommendation"] is False
    assert meta2["missing_critical_inputs"] == []


def test_places_haversine_and_strict_radius_filtering(monkeypatch):
    from app.services import places_service

    # Vasad -> Anand is ~14-17 km; must be excluded under a 5 km or 10 km radius
    dist = places_service.haversine_distance_km(22.4526, 73.0650, 22.5564, 72.9258)
    assert 15.0 < dist < 21.0

    # Mock geocode + search to test strict filtering deterministically without network
    monkeypatch.setattr(
        places_service,
        "geocode_location_places",
        lambda **kwargs: {
            "query": "Vasad, Anand, Gujarat, India",
            "resolved_name": "Vasad",
            "address": "Vasad, Gujarat, India",
            "latitude": 22.4526,
            "longitude": 73.0650,
            "types": ["locality"],
            "geocoding_source": "google_places_api_new",
        },
    )
    monkeypatch.setattr(
        places_service,
        "search_places_text",
        lambda *args, **kwargs: {
            "status": "success",
            "source": "google_places_api_new",
            "query": args[0],
            "result_count": 2,
            "evidence_status": "third_party",
            "notice": "ok",
            "places": [
                {
                    "place_id": "near_1",
                    "name": "Local Shop",
                    "address": "Vasad",
                    "latitude": 22.4600,
                    "longitude": 73.0700,
                    "category": "Beauty salon",
                    "primary_type": "beauty_salon",
                    "types": ["beauty_salon"],
                    "rating": 4.2,
                    "rating_count": 10,
                    "google_maps_uri": "https://maps.google.com/?cid=1",
                    "evidence_status": "third_party",
                },
                {
                    "place_id": "far_1",
                    "name": "Distant Anand Salon",
                    "address": "Anand",
                    "latitude": 22.5564,
                    "longitude": 72.9258,
                    "category": "Beauty salon",
                    "primary_type": "beauty_salon",
                    "types": ["beauty_salon"],
                    "rating": 4.9,
                    "rating_count": 500,
                    "google_maps_uri": "https://maps.google.com/?cid=2",
                    "evidence_status": "third_party",
                },
            ],
        },
    )

    res = places_service.discover_local_competitors(
        category_id="beauty",
        state="Gujarat",
        district="Anand",
        village="Vasad",
        radius_km=5.0,
    )
    assert res["result_count"] == 1
    assert res["raw_returned_count"] == 2
    assert res["excluded_outside_radius_count"] == 1
    assert res["places"][0]["place_id"] == "near_1"
    assert res["places"][0]["distance_km"] <= 5.0
    assert res["evidence_status"] == "third_party"

    # When nothing falls within 1.0 km (mock only distant places), return empty list
    monkeypatch.setattr(
        places_service,
        "search_places_text",
        lambda *args, **kwargs: {
            "status": "success",
            "source": "google_places_api_new",
            "query": args[0],
            "result_count": 1,
            "evidence_status": "third_party",
            "notice": "ok",
            "places": [
                {
                    "place_id": "far_1",
                    "name": "Distant Anand Salon",
                    "address": "Anand",
                    "latitude": 22.5564,
                    "longitude": 72.9258,
                    "category": "Beauty salon",
                    "primary_type": "beauty_salon",
                    "types": ["beauty_salon"],
                    "rating": 4.9,
                    "rating_count": 500,
                    "google_maps_uri": "https://maps.google.com/?cid=2",
                    "evidence_status": "third_party",
                }
            ],
        },
    )
    empty_res = places_service.discover_local_competitors(
        category_id="beauty",
        state="Gujarat",
        district="Anand",
        village="Vasad",
        radius_km=1.0,
    )
    assert empty_res["result_count"] == 0
    assert empty_res["excluded_outside_radius_count"] == 1
    assert empty_res["places"] == []
    assert "No matching businesses were found" in empty_res["notice"]


def test_advisory_receives_live_competitor_evidence_and_handles_failure(monkeypatch):
    from app.api.v1.endpoints import business as business_ep
    from app.services.places_service import PlacesAPIError

    captured_ctx = {}

    def fake_discover(**kwargs):
        return {
            "status": "success",
            "source": "google_places_api_new",
            "source_label": "Google Places API (New)",
            "category_id": kwargs["category_id"],
            "query": "beauty salon parlour near Vasad, Anand, Gujarat",
            "evidence_status": "third_party",
            "retrieved_at": "2026-12-22T18:00:00+00:00",
            "center": {
                "resolved_name": "Vasad",
                "latitude": 22.4526,
                "longitude": 73.0650,
            },
            "radius_km": kwargs["radius_km"],
            "raw_returned_count": 2,
            "excluded_outside_radius_count": 1,
            "result_count": 1,
            "notice": "Showing 1 third-party listing(s) verified within 5 km of Vasad.",
            "verification_note": "Verify prices locally.",
            "places": [
                {
                    "place_id": "p1",
                    "name": "Sample Verified Listing",
                    "category": "Beauty salon",
                    "primary_type": "beauty_salon",
                    "address": "Vasad, Gujarat",
                    "distance_km": 0.36,
                    "rating": 4.9,
                    "rating_count": 92,
                    "google_maps_uri": "https://maps.google.com/?cid=123",
                    "evidence_status": "third_party",
                }
            ],
        }

    def fake_advice(ctx):
        captured_ctx.update(ctx)
        return "Mocked advice referencing Sample Verified Listing"

    monkeypatch.setattr(business_ep, "discover_local_competitors", fake_discover)
    monkeypatch.setattr(business_ep, "generate_business_advice", fake_advice)

    res = client.post(
        "/api/v1/business/advisory",
        json={
            "state": "Gujarat",
            "district": "Anand",
            "taluka": "Borsad",
            "village": "Vasad",
            "market_radius_km": 5,
            "business_category": "beauty",
            "available_capital": 100000,
            "experience": "beginner",
            "language": "en",
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["competitor_discovery"]["status"] == "success"
    assert body["competitor_discovery"]["places"][0]["name"] == "Sample Verified Listing"
    assert captured_ctx["competitor_discovery"]["places"][0]["distance_km"] == 0.36
    assert any(
        c["business_name"] == "Sample Verified Listing" and c["evidence_status"] == "third_party"
        for c in body["research_data"]["competitors"]
    )
    assert body["assessment_completeness"]["live_competitor_count"] == 1
    assert body["financial_analysis"]["financial_summary"]["project_cost"] == 1000000.0

    # When Places fails, advisory STILL succeeds honestly with status=unavailable and empty places
    def fail_discover(**kwargs):
        raise PlacesAPIError("Upstream timeout", status_code=504, google_status="TIMEOUT")

    monkeypatch.setattr(business_ep, "discover_local_competitors", fail_discover)
    res2 = client.post(
        "/api/v1/business/advisory",
        json={
            "state": "Gujarat",
            "district": "Anand",
            "village": "Vasad",
            "market_radius_km": 5,
            "business_category": "beauty",
            "available_capital": 100000,
            "experience": "beginner",
            "language": "en",
        },
    )
    assert res2.status_code == 200
    b2 = res2.json()
    assert b2["competitor_discovery"]["status"] == "unavailable"
    assert b2["competitor_discovery"]["places"] == []
    assert "Upstream timeout" in b2["competitor_discovery"]["notice"]
    assert b2["research_data"]["competitors"] == []


def test_qa_financial_sanitizer_and_all_ten_category_compliance_guides():
    from services.gemini_service import (
        CATEGORY_COMPLIANCE_GUIDE,
        format_inr_indian,
        validate_and_sanitize_financial_references,
    )

    # All 10 GramBiz AI categories must have explicit compliance rules
    expected_ids = {
        "dairy", "clothing", "grocery", "food", "electronics",
        "beauty", "agriculture", "manufacturing", "education", "transport",
    }
    assert set(CATEGORY_COMPLIANCE_GUIDE.keys()) == expected_ids
    for cid in ("beauty", "education", "clothing", "electronics", "transport"):
        assert any("FSSAI" in d for d in CATEGORY_COMPLIANCE_GUIDE[cid]["do_not_mention"])

    # Exact Indian formatting checks
    assert format_inr_indian(1000000) == "₹10,00,000"
    assert format_inr_indian(900000) == "₹9,00,000"
    assert format_inr_indian(46548.57) == "₹46,548.57"

    # Auto-correct 10x typo (₹10,000,000 -> ₹10,00,000) & Western commas & stray FSSAI on beauty
    fin = calculate_project_finance(available_margin_capital=100000)
    raw = (
        "Avoid scaling to the full ₹10,000,000 ceiling. "
        "Part B ceiling is ₹1,000,000.0 and eligible loan is ₹900,000.0. "
        "Verify local trade license or FSSAI/health guidelines for your salon."
    )
    sanitized, meta = validate_and_sanitize_financial_references(raw, fin, category_id="beauty")
    assert "₹10,000,000" not in sanitized
    assert "₹1,000,000.0" not in sanitized
    assert "₹10,00,000" in sanitized
    assert "₹9,00,000" in sanitized
    assert "FSSAI" not in sanitized
    assert meta["verified_against_engine"] is True
    assert len(meta["corrections_applied"]) >= 2
    assert len(meta["compliance_flags"]) == 1
