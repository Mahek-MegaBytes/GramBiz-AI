from fastapi import APIRouter, HTTPException, status

from app.schemas.business import FinanceCalculationInput
from engines.financial_engine import SCHEMES, calculate_project_finance

router = APIRouter(prefix="/finance", tags=["P11 Financial Engine"])


@router.get("/schemes")
def get_p11_engine_schemes():
    """
    Expose the exact P11 financial engine scheme parameters directly
    from engines.financial_engine.SCHEMES without altering them.

    Strictly separated from general government reference schemes.
    """
    schemes_list = [
        {
            "scheme_id": scheme_id,
            "name": details["name"],
            "max_project_cost": details["max_project_cost"],
            "max_loan": details["max_loan"],
            "annual_interest_rate": details["annual_interest_rate"],
            "tenure_months": details["tenure_months"],
            "moratorium_months": details["moratorium_months"],
            "repayment_months": details["tenure_months"] - details["moratorium_months"],
            "source_type": "p11_engine_parameter",
            "calculated_by_engine": True,
        }
        for scheme_id, details in SCHEMES.items()
    ]

    return {
        "status": "success",
        "scope": "p11_engine_only",
        "note": (
            "Only these two P11 schemes are calculated by the GramBiz AI financial engine. "
            "Other government schemes shown in reference directories are informational only "
            "and are NOT calculated, verified, or approved by this engine."
        ),
        "modelling_assumptions": [
            "Project structuring assumes 10% beneficiary margin capital and 90% requested loan, capped at each scheme's maximum loan limit.",
            "Moratorium interest compounds monthly and is capitalized at the end of the moratorium period.",
            "Post-moratorium repayment uses equal quarterly installments; final installment clears rounding residue.",
            "Working capital is calculated separately (monthly operating cost × working capital months) and is not automatically added to project cost.",
        ],
        "schemes": schemes_list,
    }


@router.post("/calculate")
def calculate_finance(data: FinanceCalculationInput):
    """Call the unchanged P11 financial engine verbatim."""
    try:
        result = calculate_project_finance(
            available_margin_capital=data.available_capital,
            monthly_operating_cost=data.monthly_operating_cost,
            working_capital_months=data.working_capital_months,
        )

        return {
            "status": "success",
            "message": "Financial analysis completed using unchanged P11 engine.",
            "business_profile": {
                "location": data.location,
                "district": data.district,
                "state": data.state,
                "business_category": data.business_category,
                "experience": data.experience,
            },
            "financial_analysis": result,
        }
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )
