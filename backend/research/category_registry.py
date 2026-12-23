"""
GramBiz AI - Business Category Registry

Data-driven registry of supported business categories, their
category-specific research requirements, conditional onboarding
questions, and practical field-verification tips.

Adding a new category here automatically exposes it across the
API, onboarding form, and research checklist without rewriting
application logic.
"""

from typing import Any

CATEGORY_REGISTRY: dict[str, dict[str, Any]] = {
    "dairy": {
        "name": "Dairy and Livestock",
        "icon": "Milk",
        "research_fields": [
            "milk_procurement_prices",
            "cattle_purchase_costs",
            "feed_suppliers",
            "milk_collection_centres",
            "dairy_competitors",
            "potential_buyers",
            "livestock_health_services",
        ],
        "conditional_fields": [
            {
                "field_id": "livestock_type",
                "type": "select",
                "options": ["cow", "buffalo", "mixed", "goat_sheep", "unsure"],
            },
            {
                "field_id": "planned_animal_count",
                "type": "number",
                "min": 1,
                "max": 200,
            },
            {
                "field_id": "milk_selling_channel",
                "type": "select",
                "options": ["cooperative", "direct_households", "dairy_shop", "mixed", "unsure"],
            },
            {
                "field_id": "shed_or_fodder_available",
                "type": "select",
                "options": ["both", "shed_only", "fodder_only", "none", "unsure"],
            },
        ],
        "verification_tips": [
            "Confirm current fat/SNF-based milk procurement rates with the nearest dairy cooperative or private collector.",
            "Check local cattle prices, fodder availability, and veterinary clinic distance before purchasing livestock.",
        ],
    },
    "clothing": {
        "name": "Clothing and Textiles",
        "icon": "Shirt",
        "research_fields": [
            "garment_wholesale_prices",
            "local_clothing_shops",
            "customer_preferences",
            "target_customer_segments",
            "seasonal_demand",
            "textile_suppliers",
            "competitor_pricing",
        ],
        "conditional_fields": [
            {
                "field_id": "clothing_focus",
                "type": "select",
                "options": ["readymade", "tailoring", "sarees_ethnic", "fabric_material", "mixed", "unsure"],
            },
            {
                "field_id": "sales_model",
                "type": "select",
                "options": ["retail_shop", "home_based", "weekly_market", "online_whatsapp", "mixed", "unsure"],
            },
            {
                "field_id": "seasonal_focus",
                "type": "select",
                "options": ["daily_wear", "festive_wedding", "school_work", "all_year", "unsure"],
            },
        ],
        "verification_tips": [
            "Compare wholesale garment pricing and minimum order quantities at the nearest district textile market.",
            "Observe footfall, popular sizes, and price ranges in 2-3 nearby clothing shops.",
        ],
    },
    "grocery": {
        "name": "Grocery and Retail",
        "icon": "ShoppingBasket",
        "research_fields": [
            "wholesale_product_prices",
            "local_grocery_stores",
            "daily_consumer_demand",
            "product_categories",
            "suppliers",
            "competitor_pricing",
        ],
        "conditional_fields": [
            {
                "field_id": "store_format",
                "type": "select",
                "options": ["kirana", "general_store", "mini_mart", "specialty_staples", "unsure"],
            },
            {
                "field_id": "footfall_location",
                "type": "select",
                "options": ["main_road", "residential_lane", "bus_stand_market", "weekly_haat", "unsure"],
            },
            {
                "field_id": "home_delivery_planned",
                "type": "select",
                "options": ["yes", "no", "maybe"],
            },
        ],
        "verification_tips": [
            "Count existing kirana stores within 1-2 km and note credit practices and delivery gaps.",
            "Check wholesale margins and transport costs from district FMCG distributors.",
        ],
    },
    "food": {
        "name": "Food and Beverages",
        "icon": "UtensilsCrossed",
        "research_fields": [
            "ingredient_prices",
            "food_business_competitors",
            "customer_demand",
            "food_suppliers",
            "food_safety_requirements",
            "local_pricing",
        ],
        "conditional_fields": [
            {
                "field_id": "food_type",
                "type": "select",
                "options": ["tiffin_meals", "tea_snacks", "bakery_sweets", "packaged_processing", "beverages", "unsure"],
            },
            {
                "field_id": "operating_model",
                "type": "select",
                "options": ["stall_cart", "home_kitchen", "small_shop", "catering", "unsure"],
            },
            {
                "field_id": "fssai_status",
                "type": "select",
                "options": ["registered", "applied", "not_yet", "unsure"],
            },
        ],
        "verification_tips": [
            "Verify FSSAI registration requirements for your scale and food category on the official portal.",
            "Check daily wholesale ingredient prices and typical plate/item pricing in your locality.",
        ],
    },
    "electronics": {
        "name": "Electronics and Repair",
        "icon": "Wrench",
        "research_fields": [
            "electronics_suppliers",
            "repair_competitors",
            "equipment_costs",
            "spare_part_prices",
            "customer_demand",
            "service_pricing",
        ],
        "conditional_fields": [
            {
                "field_id": "service_focus",
                "type": "select",
                "options": ["mobile_repair", "home_appliances", "solar_inverter", "electrical_wiring", "mixed", "unsure"],
            },
            {
                "field_id": "business_mix",
                "type": "select",
                "options": ["repair_only", "sales_only", "repair_and_accessories", "unsure"],
            },
            {
                "field_id": "technical_training",
                "type": "select",
                "options": ["certified", "apprenticeship", "self_taught", "planning_training"],
            },
        ],
        "verification_tips": [
            "Check spare-parts availability, delivery time, and warranty terms from district suppliers.",
            "Compare repair turnaround time and service fees charged by nearby technicians.",
        ],
    },
    "beauty": {
        "name": "Beauty and Personal Care",
        "icon": "Scissors",
        "research_fields": [
            "salon_competitors",
            "equipment_costs",
            "cosmetic_suppliers",
            "service_pricing",
            "customer_preferences",
        ],
        "conditional_fields": [
            {
                "field_id": "salon_focus",
                "type": "select",
                "options": ["ladies_parlour", "gents_salon", "unisex", "home_service", "unsure"],
            },
            {
                "field_id": "station_count",
                "type": "number",
                "min": 1,
                "max": 30,
            },
            {
                "field_id": "beautician_training",
                "type": "select",
                "options": ["certified", "experience_only", "planning_training", "unsure"],
            },
        ],
        "verification_tips": [
            "Check local rates for common grooming and festive/bridal services in nearby villages/towns.",
            "Compare chair, mirror, and genuine cosmetic supply costs before finalizing budget.",
        ],
    },
    "agriculture": {
        "name": "Agriculture-related",
        "icon": "Sprout",
        "research_fields": [
            "seed_and_fertilizer_prices",
            "agricultural_suppliers",
            "farmer_customer_base",
            "local_crop_patterns",
            "equipment_costs",
            "competitors",
        ],
        "conditional_fields": [
            {
                "field_id": "agri_activity",
                "type": "select",
                "options": ["input_shop", "custom_hiring", "nursery", "produce_processing", "vermicompost", "unsure"],
            },
            {
                "field_id": "main_local_crops",
                "type": "text",
            },
            {
                "field_id": "storage_space_available",
                "type": "select",
                "options": ["yes", "no", "rentable", "unsure"],
            },
        ],
        "verification_tips": [
            "Verify licensing requirements for selling seeds, fertilizers, or pesticides locally.",
            "Check seasonal cropping calendars and peak demand months with local farmers and Krishi Vigyan Kendra.",
        ],
    },
    "manufacturing": {
        "name": "Manufacturing and Handicrafts",
        "icon": "Hammer",
        "research_fields": [
            "raw_material_prices",
            "equipment_costs",
            "local_skilled_labor",
            "potential_buyers",
            "distribution_channels",
            "competitors",
        ],
        "conditional_fields": [
            {
                "field_id": "product_craft_type",
                "type": "text",
            },
            {
                "field_id": "production_scale",
                "type": "select",
                "options": ["household", "micro_workshop", "small_unit", "unsure"],
            },
            {
                "field_id": "raw_material_source",
                "type": "select",
                "options": ["local_village", "district_market", "outside_state", "unsure"],
            },
            {
                "field_id": "skilled_workers_available",
                "type": "select",
                "options": ["yes", "partial", "no", "unsure"],
            },
        ],
        "verification_tips": [
            "Confirm raw material bulk pricing, transport reliability, and buyer payment cycles before scaling.",
            "Verify workshop power, space, and local pollution/municipal permissions if applicable.",
        ],
    },
    "education": {
        "name": "Education and Services",
        "icon": "GraduationCap",
        "research_fields": [
            "student_population",
            "educational_institutions",
            "service_competitors",
            "equipment_costs",
            "service_pricing",
            "customer_demand",
        ],
        "conditional_fields": [
            {
                "field_id": "education_type",
                "type": "select",
                "options": ["tuition_coaching", "computer_centre", "skill_training", "preschool", "csc_digital_services", "unsure"],
            },
            {
                "field_id": "target_age_group",
                "type": "select",
                "options": ["primary_school", "high_school", "college_youth", "adults", "all_ages", "unsure"],
            },
            {
                "field_id": "seat_or_system_capacity",
                "type": "number",
                "min": 1,
                "max": 300,
            },
        ],
        "verification_tips": [
            "Check nearby school/college numbers and typical monthly tuition or course fees in the 5-10 km area.",
            "Confirm reliable electricity and internet connectivity if planning computer or digital services.",
        ],
    },
    "transport": {
        "name": "Transport and Logistics",
        "icon": "Truck",
        "research_fields": [
            "road_connectivity",
            "transport_competitors",
            "local_transport_demand",
            "vehicle_costs",
            "fuel_costs",
            "distribution_requirements",
        ],
        "conditional_fields": [
            {
                "field_id": "transport_type",
                "type": "select",
                "options": ["goods_tempo", "auto_passenger", "two_wheeler_delivery", "tractor_trolley", "unsure"],
            },
            {
                "field_id": "vehicle_status",
                "type": "select",
                "options": ["already_own", "planning_to_buy", "lease_rent", "unsure"],
            },
            {
                "field_id": "route_type",
                "type": "select",
                "options": ["village_to_town", "mandi_market", "highway_corridor", "local_delivery", "unsure"],
            },
        ],
        "verification_tips": [
            "Check permit, insurance, and commercial driving license requirements locally.",
            "Record current local fuel/EV-charging rates and average freight/fare rates on target routes.",
        ],
    },
}


def get_category(category_id: str) -> dict[str, Any] | None:
    """Return category configuration if supported."""
    if not category_id:
        return None
    normalized = category_id.strip().lower()
    return CATEGORY_REGISTRY.get(normalized)


def get_all_categories() -> dict[str, dict[str, Any]]:
    """Return all supported business categories."""
    return CATEGORY_REGISTRY
