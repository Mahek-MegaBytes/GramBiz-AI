"""
GramBiz AI - Research Router

Identifies the selected business category and returns its
required research fields, conditional onboarding fields, and
field-verification tips.
"""

from typing import Any

from research.category_registry import (
    get_all_categories,
    get_category,
)


def route_research(category_id: str) -> dict[str, Any]:
    """
    Select the appropriate research requirements for the
    entrepreneur's business category.
    """
    normalized_id = category_id.strip().lower()
    category = get_category(normalized_id)

    if category is None:
        raise ValueError(f"Unsupported business category: {category_id}")

    return {
        "category_id": normalized_id,
        "category_name": category["name"],
        "icon": category.get("icon", "Briefcase"),
        "required_research_fields": list(category["research_fields"]),
        "conditional_fields": list(category.get("conditional_fields", [])),
        "verification_tips": list(category.get("verification_tips", [])),
        "live_data_connected": False,
    }


def get_supported_categories() -> list[dict[str, Any]]:
    """Return all available business categories with metadata."""
    categories = get_all_categories()

    return [
        {
            "category_id": category_id,
            "category_name": details["name"],
            "icon": details.get("icon", "Briefcase"),
            "research_field_count": len(details["research_fields"]),
            "conditional_field_count": len(details.get("conditional_fields", [])),
        }
        for category_id, details in categories.items()
    ]
