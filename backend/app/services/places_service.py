"""
GramBiz AI - Google Places API (New) Service (Backend-Only)

Calls Google Places API (New) Text Search:
    POST https://places.googleapis.com/v1/places:searchText

Security & Evidence Rules:
- Reads GOOGLE_MAPS_API_KEY strictly from backend environment via app.config.
- Never prints, logs, returns, or exposes the API key.
- Never fabricates business listings, ratings, coordinates, or prices.
- Missing upstream fields are returned explicitly as None.
- Returned listings are tagged as 'third_party' (requires local verification
  for pricing, active operations, and exact competition relevance).
"""

import logging
import math
from datetime import datetime, timezone
from typing import Any

import httpx

from app.config import get_google_maps_api_key, is_google_maps_configured

logger = logging.getLogger(__name__)

PLACES_TEXT_SEARCH_URL = "https://places.googleapis.com/v1/places:searchText"

CATEGORY_SEARCH_QUERIES: dict[str, str] = {
    "dairy": "dairy farm milk shop",
    "clothing": "clothing store boutique tailor",
    "grocery": "grocery kirana store supermarket",
    "food": "restaurant bakery cafe food shop",
    "electronics": "electronics mobile repair shop",
    "beauty": "beauty salon parlour",
    "agriculture": "agriculture seeds fertilizer shop",
    "manufacturing": "workshop manufacturing handicrafts",
    "education": "tuition coaching classes training center",
    "transport": "transport logistics courier service",
}

LOCALITY_TYPES = {
    "locality",
    "sublocality",
    "sublocality_level_1",
    "postal_town",
    "administrative_area_level_3",
    "administrative_area_level_4",
    "neighborhood",
    "colloquial_area",
}

GEOCODE_FIELD_MASK = ",".join(
    [
        "places.id",
        "places.displayName",
        "places.formattedAddress",
        "places.location",
        "places.types",
    ]
)

DEFAULT_FIELD_MASK = ",".join(
    [
        "places.id",
        "places.displayName",
        "places.formattedAddress",
        "places.location",
        "places.primaryType",
        "places.primaryTypeDisplayName",
        "places.types",
        "places.rating",
        "places.userRatingCount",
        "places.googleMapsUri",
    ]
)


class PlacesNotConfiguredError(RuntimeError):
    """Raised when GOOGLE_MAPS_API_KEY is missing or a placeholder."""


class PlacesAPIError(RuntimeError):
    """Raised when Google Places API (New) returns an error or cannot be reached."""

    def __init__(
        self,
        message: str,
        *,
        status_code: int | None = None,
        google_status: str | None = None,
    ) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.google_status = google_status


def is_places_configured() -> bool:
    """Return True if a non-placeholder GOOGLE_MAPS_API_KEY is present."""
    return is_google_maps_configured()


def _scrub(text: str, secret: str) -> str:
    if secret and len(secret) >= 6:
        return text.replace(secret, "[REDACTED]")
    return text


def _normalize_place(raw: dict[str, Any]) -> dict[str, Any]:
    """Extract only documented fields from a Places API (New) result object."""
    display_name = raw.get("displayName")
    location = raw.get("location")
    primary_type_display = raw.get("primaryTypeDisplayName")

    name = display_name.get("text") if isinstance(display_name, dict) else None
    latitude = location.get("latitude") if isinstance(location, dict) else None
    longitude = location.get("longitude") if isinstance(location, dict) else None
    category_label = (
        primary_type_display.get("text")
        if isinstance(primary_type_display, dict)
        else None
    )
    primary_type = raw.get("primaryType")
    raw_types = raw.get("types")
    types_list = raw_types if isinstance(raw_types, list) else []

    rating = raw.get("rating")
    rating_count = raw.get("userRatingCount")

    return {
        "place_id": raw.get("id") or None,
        "name": name or None,
        "address": raw.get("formattedAddress") or None,
        "latitude": float(latitude) if isinstance(latitude, (int, float)) else None,
        "longitude": float(longitude) if isinstance(longitude, (int, float)) else None,
        "category": category_label or primary_type or None,
        "primary_type": primary_type or None,
        "types": [str(t) for t in types_list if t],
        "rating": float(rating) if isinstance(rating, (int, float)) else None,
        "rating_count": int(rating_count) if isinstance(rating_count, int) else None,
        "google_maps_uri": raw.get("googleMapsUri") or None,
        "evidence_status": "third_party",
    }


def haversine_distance_km(
    lat1: float,
    lng1: float,
    lat2: float,
    lng2: float,
) -> float:
    """Compute great-circle distance in kilometers between two WGS84 coordinates."""
    earth_radius_km = 6371.0088
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    d_phi = math.radians(lat2 - lat1)
    d_lambda = math.radians(lng2 - lng1)

    a = (
        math.sin(d_phi / 2.0) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(d_lambda / 2.0) ** 2
    )
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(max(0.0, 1.0 - a)))
    return earth_radius_km * c


def _bounding_box_for_radius(
    lat: float,
    lng: float,
    radius_km: float,
) -> dict[str, dict[str, float]]:
    """Build a Google Places locationRestriction rectangle covering a radius_km circle."""
    lat_delta = radius_km / 111.32
    cos_lat = max(0.01, abs(math.cos(math.radians(lat))))
    lng_delta = radius_km / (111.32 * cos_lat)
    return {
        "low": {
            "latitude": max(-90.0, lat - lat_delta),
            "longitude": max(-180.0, lng - lng_delta),
        },
        "high": {
            "latitude": min(90.0, lat + lat_delta),
            "longitude": min(180.0, lng + lng_delta),
        },
    }


def _post_places_text_search(
    *,
    api_key: str,
    field_mask: str,
    body: dict[str, Any],
    timeout_seconds: float,
) -> list[dict[str, Any]]:
    """Shared Places API (New) POST wrapper with strict error scrubbing."""
    headers = {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": api_key,
        "X-Goog-FieldMask": field_mask,
    }
    try:
        with httpx.Client(timeout=timeout_seconds) as client:
            response = client.post(PLACES_TEXT_SEARCH_URL, headers=headers, json=body)
    except httpx.TimeoutException as error:
        logger.warning("Google Places API (New) request timed out.")
        raise PlacesAPIError(
            "Google Places API request timed out. Please try again.",
            status_code=504,
            google_status="TIMEOUT",
        ) from error
    except httpx.RequestError as error:
        logger.warning("Google Places API (New) network error (%s).", type(error).__name__)
        raise PlacesAPIError(
            "Unable to reach Google Places API.",
            status_code=503,
            google_status="NETWORK_ERROR",
        ) from error

    if response.status_code != 200:
        google_status = None
        safe_message = f"Google Places API returned HTTP {response.status_code}."
        try:
            err_json = response.json()
            err_obj = err_json.get("error", {}) if isinstance(err_json, dict) else {}
            if isinstance(err_obj, dict):
                google_status = err_obj.get("status")
                upstream_msg = err_obj.get("message")
                if isinstance(upstream_msg, str) and upstream_msg.strip():
                    safe_message = _scrub(upstream_msg.strip(), api_key)
        except ValueError:
            pass

        logger.warning(
            "Google Places API (New) error: http=%d status=%s",
            response.status_code,
            google_status or "UNKNOWN",
        )
        raise PlacesAPIError(
            safe_message,
            status_code=response.status_code,
            google_status=google_status,
        )

    try:
        payload = response.json()
    except ValueError as error:
        raise PlacesAPIError(
            "Google Places API returned an invalid JSON response.",
            status_code=502,
            google_status="INVALID_JSON",
        ) from error

    raw_places = payload.get("places") if isinstance(payload, dict) else None
    if not isinstance(raw_places, list):
        return []
    return [item for item in raw_places if isinstance(item, dict)]


def geocode_location_places(
    *,
    village: str,
    district: str,
    state: str = "Gujarat",
    taluka: str | None = None,
    timeout_seconds: float = 15.0,
) -> dict[str, Any]:
    """
    Resolve exact village/town coordinates via Google Places API (New) Text Search.
    (Legacy Geocoding API requires billing; Places API (New) works on the demo key.)
    """
    cleaned_village = (village or "").strip()
    cleaned_district = (district or "").strip()
    cleaned_state = (state or "Gujarat").strip()
    if not cleaned_village or not cleaned_district:
        raise ValueError("Village/town and district are required for geocoding.")

    api_key = get_google_maps_api_key()
    if not api_key:
        raise PlacesNotConfiguredError(
            "GOOGLE_MAPS_API_KEY is not configured in backend/.env."
        )

    # Query village + district + state first so Google resolves the actual
    # village locality rather than a road/highway named after it in a taluka
    # (e.g., "Vasad - Tarapur Highway" in Borsad instead of Vasad village).
    candidate_queries = [
        f"{cleaned_village}, {cleaned_district}, {cleaned_state}, India",
        f"{cleaned_village}, {cleaned_state}, India",
    ]
    if taluka and taluka.strip():
        candidate_queries.append(
            f"{cleaned_village}, {taluka.strip()}, {cleaned_district}, {cleaned_state}, India"
        )

    village_lower = cleaned_village.lower()
    road_types = {"route", "street_address", "intersection", "premise", "subpremise"}

    def _score(item: dict[str, Any]) -> tuple[int, int, int]:
        display = item.get("displayName") or {}
        name_text = str(display.get("text") or "").lower().strip()
        addr_text = str(item.get("formattedAddress") or "").lower()
        types_set = set(str(t) for t in (item.get("types") or []))
        is_locality = 1 if (types_set & LOCALITY_TYPES) else 0
        not_road = 0 if (types_set & road_types and not is_locality) else 1
        exact_name = (
            2
            if name_text == village_lower
            else (1 if village_lower in name_text or village_lower in addr_text else 0)
        )
        return (is_locality, exact_name, not_road)

    best: dict[str, Any] | None = None
    best_score: tuple[int, int, int] = (-1, -1, -1)
    geo_query = candidate_queries[0]

    for q in candidate_queries:
        candidates = _post_places_text_search(
            api_key=api_key,
            field_mask=GEOCODE_FIELD_MASK,
            body={"textQuery": q, "languageCode": "en", "maxResultCount": 5},
            timeout_seconds=timeout_seconds,
        )
        if not candidates:
            continue
        top = max(candidates, key=_score)
        top_score = _score(top)
        if top_score > best_score:
            best = top
            best_score = top_score
            geo_query = q
        # Stop immediately once we find an exact-name locality match
        if top_score[0] == 1 and top_score[1] == 2:
            break

    if best is None:
        raise PlacesAPIError(
            f"Could not geocode '{cleaned_village}, {cleaned_district}, {cleaned_state}'.",
            status_code=404,
            google_status="LOCATION_NOT_FOUND",
        )
    loc = best.get("location") or {}
    lat = loc.get("latitude")
    lng = loc.get("longitude")
    if not isinstance(lat, (int, float)) or not isinstance(lng, (int, float)):
        raise PlacesAPIError(
            f"Geocoding result for '{cleaned_village}' did not include coordinates.",
            status_code=502,
            google_status="MISSING_COORDINATES",
        )

    display = best.get("displayName") or {}
    return {
        "query": geo_query,
        "resolved_name": display.get("text") or cleaned_village,
        "address": best.get("formattedAddress") or None,
        "latitude": float(lat),
        "longitude": float(lng),
        "types": [str(t) for t in (best.get("types") or []) if t],
        "geocoding_source": "google_places_api_new",
    }


def search_places_text(
    query: str,
    *,
    max_results: int = 10,
    language_code: str = "en",
    location_restriction_rect: dict[str, dict[str, float]] | None = None,
    timeout_seconds: float = 15.0,
) -> dict[str, Any]:
    """
    Execute a live Google Places API (New) Text Search.

    Raises:
        ValueError: if query is empty.
        PlacesNotConfiguredError: if GOOGLE_MAPS_API_KEY is missing/placeholder.
        PlacesAPIError: on network, timeout, HTTP, or upstream API errors.
    """
    cleaned_query = (query or "").strip()
    if not cleaned_query:
        raise ValueError("Search query must not be empty.")

    api_key = get_google_maps_api_key()
    if not api_key:
        raise PlacesNotConfiguredError(
            "GOOGLE_MAPS_API_KEY is not configured in backend/.env."
        )

    bounded_max = max(1, min(20, int(max_results)))
    body: dict[str, Any] = {
        "textQuery": cleaned_query,
        "languageCode": language_code,
        "maxResultCount": bounded_max,
    }
    if location_restriction_rect is not None:
        body["locationRestriction"] = {"rectangle": location_restriction_rect}

    raw_places = _post_places_text_search(
        api_key=api_key,
        field_mask=DEFAULT_FIELD_MASK,
        body=body,
        timeout_seconds=timeout_seconds,
    )

    places = [_normalize_place(item) for item in raw_places]

    return {
        "status": "success",
        "source": "google_places_api_new",
        "query": cleaned_query,
        "result_count": len(places),
        "evidence_status": "third_party",
        "notice": (
            "No matching places were returned by Google Places API for this query."
            if not places
            else (
                "Third-party listings returned by Google Places API (New). "
                "No prices are included. Verify active status, services, and local "
                "competitors on the ground before investing."
            )
        ),
        "places": places,
    }


def discover_local_competitors(
    *,
    category_id: str,
    state: str,
    district: str,
    village: str,
    taluka: str | None = None,
    radius_km: float = 5.0,
    max_results: int = 20,
    custom_query: str | None = None,
    timeout_seconds: float = 15.0,
) -> dict[str, Any]:
    """
    Discover real third-party competitors strictly within radius_km of the
    geocoded village/town using:
      1. Exact village/town geocoding via Places API (New)
      2. Bounding-rectangle locationRestriction on Places API (New) Text Search
      3. Strict Haversine distance filtering (distance_km <= radius_km)

    Never silently includes distant businesses outside the selected radius.
    """
    cleaned_cat = (category_id or "").strip().lower()
    if cleaned_cat not in CATEGORY_SEARCH_QUERIES and not (custom_query and custom_query.strip()):
        raise ValueError(f"Unsupported business category for competitor discovery: '{category_id}'.")

    radius = max(1.0, min(25.0, float(radius_km)))
    center = geocode_location_places(
        village=village,
        district=district,
        state=state,
        taluka=taluka,
        timeout_seconds=timeout_seconds,
    )

    base_keyword = (custom_query or "").strip() or CATEGORY_SEARCH_QUERIES[cleaned_cat]
    search_query = f"{base_keyword} near {village.strip()}, {district.strip()}, {state.strip()}"
    rect = _bounding_box_for_radius(center["latitude"], center["longitude"], radius)

    search_res = search_places_text(
        search_query,
        max_results=max_results,
        language_code="en",
        location_restriction_rect=rect,
        timeout_seconds=timeout_seconds,
    )

    within_radius: list[dict[str, Any]] = []
    excluded_outside = 0

    for place in search_res["places"]:
        p_lat = place.get("latitude")
        p_lng = place.get("longitude")
        if not isinstance(p_lat, (int, float)) or not isinstance(p_lng, (int, float)):
            excluded_outside += 1
            continue

        dist_km = haversine_distance_km(
            center["latitude"],
            center["longitude"],
            p_lat,
            p_lng,
        )
        if dist_km <= radius:
            within_radius.append({**place, "distance_km": round(dist_km, 2)})
        else:
            excluded_outside += 1

    within_radius.sort(key=lambda p: p["distance_km"])

    if not within_radius:
        notice = (
            f"No matching businesses were found in Google Places within {radius:g} km "
            f"of {center['resolved_name']}, {district.strip()}. "
            f"No distant listings outside the selected radius were included."
        )
    else:
        notice = (
            f"Showing {len(within_radius)} third-party listing(s) verified within "
            f"{radius:g} km of {center['resolved_name']} (exact Haversine distance filter)."
        )

    return {
        "status": "success",
        "source": "google_places_api_new",
        "source_label": "Google Places API (New)",
        "category_id": cleaned_cat,
        "query": search_query,
        "evidence_status": "third_party",
        "retrieved_at": datetime.now(timezone.utc).isoformat(),
        "center": center,
        "radius_km": radius,
        "raw_returned_count": len(search_res["places"]),
        "excluded_outside_radius_count": excluded_outside,
        "result_count": len(within_radius),
        "notice": notice,
        "verification_note": (
            "Third-party map listings only. Actual customer demand, competitor prices, "
            "service quality, and revenue require local field verification."
        ),
        "places": within_radius,
    }
