
"""
GramBiz AI - Financial Engine
P11: AI-Driven Hyper-Local Business Advisory
and Financial Structuring Assistant.

Calculates:
1. Feasible project cost
2. Scheme selection
3. Eligible loan amount
4. Moratorium interest
5. Quarterly repayment schedule
6. Operational cost and working capital estimate

IMPORTANT:
Scheme figures are taken from the faculty-provided P11 statement.
Moratorium interest capitalization is an explicit modelling assumption.
"""

import math


# ------------------------------------------
# SCHEME CONFIGURATION
# ------------------------------------------

SCHEMES = {
    "micro_finance": {
        "name": "Micro Finance Scheme",
        "max_project_cost": 140000,
        "max_loan": 125000,
        "annual_interest_rate": 6.5,
        "tenure_months": 36,
        "moratorium_months": 3
    },

    "term_loan": {
        "name": "Term Loan Scheme",
        "max_project_cost": 5000000,
        "max_loan": 4500000,
        "annual_interest_rate": 8.0,
        "tenure_months": 84,
        "moratorium_months": 6
    }
}


# ------------------------------------------
# 1. INPUT VALIDATION
# ------------------------------------------

def validate_positive(value, field_name, allow_zero=False):
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ValueError(f"{field_name} must be a number")

    if not math.isfinite(value):
        raise ValueError(f"{field_name} must be finite")

    if allow_zero and value == 0:
        return

    if value <= 0:
        raise ValueError(f"{field_name} must be positive")


# ------------------------------------------
# 2. SCHEME SELECTION
# ------------------------------------------

def select_loan_scheme(project_cost):

    if project_cost <= SCHEMES["micro_finance"]["max_project_cost"]:
        return SCHEMES["micro_finance"]

    if project_cost <= SCHEMES["term_loan"]["max_project_cost"]:
        return SCHEMES["term_loan"]

    raise ValueError(
        "Project cost exceeds the maximum "
        "eligible limit of Rs. 50 lakh."
    )


# ------------------------------------------
# 3. MORATORIUM INTEREST
# ------------------------------------------

def calculate_moratorium_interest(
    loan_amount,
    annual_interest_rate,
    moratorium_months
):
    """
    Assumption:
    Interest compounds monthly during moratorium.
    No regular principal repayment occurs.
    Accrued interest is capitalized at moratorium end.
    """

    monthly_rate = annual_interest_rate / (12 * 100)

    outstanding_amount = (
        loan_amount * (1 + monthly_rate) ** moratorium_months
    )

    interest = outstanding_amount - loan_amount

    return outstanding_amount, interest


# ------------------------------------------
# 4. QUARTERLY REPAYMENT SCHEDULE
# ------------------------------------------

def generate_quarterly_schedule(
    outstanding_amount,
    annual_interest_rate,
    repayment_months
):
    """
    Calculates equal quarterly installments
    after the moratorium.

    The remaining repayment period must
    contain complete three-month quarters.
    """

    if repayment_months % 3 != 0:
        raise ValueError(
            "Repayment period must contain complete quarters."
        )

    number_of_quarters = repayment_months // 3

    quarterly_rate = annual_interest_rate / (4 * 100)

    if quarterly_rate == 0:
        quarterly_payment = outstanding_amount / number_of_quarters

    else:
        quarterly_payment = (
            outstanding_amount
            * quarterly_rate
            * (1 + quarterly_rate) ** number_of_quarters
            / ((1 + quarterly_rate) ** number_of_quarters - 1)
        )

    balance = outstanding_amount
    schedule = []
    total_repayment = 0
    total_repayment_interest = 0

    for quarter in range(1, number_of_quarters + 1):

        opening_balance = balance

        interest = opening_balance * quarterly_rate

        # Adjust final installment to clear rounding differences.
        if quarter == number_of_quarters:
            payment = opening_balance + interest
        else:
            payment = quarterly_payment

        principal = payment - interest
        balance = max(0, balance - principal)

        total_repayment += payment
        total_repayment_interest += interest

        schedule.append({
            "quarter": quarter,
            "opening_balance": round(opening_balance, 2),
            "interest": round(interest, 2),
            "principal": round(principal, 2),
            "installment": round(payment, 2),
            "closing_balance": round(balance, 2)
        })

    return {
        "quarterly_installment": round(quarterly_payment, 2),
        "number_of_installments": number_of_quarters,
        "schedule": schedule,
        "total_repayment": round(total_repayment, 2),
        "repayment_interest": round(total_repayment_interest, 2)
    }


# ------------------------------------------
# 5. MAIN FINANCIAL CALCULATION
# ------------------------------------------

def calculate_project_finance(
    available_margin_capital,
    monthly_operating_cost=0,
    working_capital_months=0
):
    """
    Main financial engine for GramBiz AI.

    User inputs:
    - Available margin capital
    - Optional monthly operating cost
    - Optional working capital months
    """

    validate_positive(
        available_margin_capital,
        "Available margin capital"
    )

    validate_positive(
        monthly_operating_cost,
        "Monthly operating cost",
        allow_zero=True
    )

    validate_positive(
        working_capital_months,
        "Working capital months",
        allow_zero=True
    )

    if working_capital_months > 0 and monthly_operating_cost == 0:
        raise ValueError(
            "Enter monthly operating cost to calculate working capital."
        )

    # --------------------------------------
    # Financial structuring: 10% + 90%
    # --------------------------------------

    project_cost = available_margin_capital / 0.10

    requested_loan = project_cost * 0.90

    # --------------------------------------
    # Automatic scheme selection
    # --------------------------------------

    scheme = select_loan_scheme(project_cost)

    # --------------------------------------
    # Maximum loan eligibility
    # --------------------------------------

    eligible_loan = min(
        requested_loan,
        scheme["max_loan"]
    )

    required_own_contribution = project_cost - eligible_loan

    additional_contribution_required = max(
        0,
        required_own_contribution - available_margin_capital
    )

    # --------------------------------------
    # Moratorium calculation
    # --------------------------------------

    outstanding_after_moratorium, moratorium_interest = (
        calculate_moratorium_interest(
            eligible_loan,
            scheme["annual_interest_rate"],
            scheme["moratorium_months"]
        )
    )

    # --------------------------------------
    # Repayment calculation
    # --------------------------------------

    repayment_months = (
        scheme["tenure_months"]
        - scheme["moratorium_months"]
    )

    repayment = generate_quarterly_schedule(
        outstanding_after_moratorium,
        scheme["annual_interest_rate"],
        repayment_months
    )

    total_interest = (
        moratorium_interest + repayment["repayment_interest"]
    )

    # --------------------------------------
    # Working capital calculation
    # --------------------------------------

    working_capital_required = (
        monthly_operating_cost * working_capital_months
    )

    # --------------------------------------
    # Final result
    # --------------------------------------

    return {
        "status": "success",

        "financial_summary": {
            "available_margin_capital": round(
                available_margin_capital, 2
            ),
            "project_cost": round(project_cost, 2),
            "requested_loan": round(requested_loan, 2),
            "eligible_loan": round(eligible_loan, 2),
            "required_own_contribution": round(
                required_own_contribution, 2
            ),
            "additional_contribution_required": round(
                additional_contribution_required, 2
            )
        },

        "scheme_details": {
            "scheme_name": scheme["name"],
            "annual_interest_rate": scheme["annual_interest_rate"],
            "total_tenure_months": scheme["tenure_months"],
            "moratorium_months": scheme["moratorium_months"],
            "repayment_months": repayment_months
        },

        "moratorium": {
            "interest_accrued": round(moratorium_interest, 2),
            "outstanding_after_moratorium": round(
                outstanding_after_moratorium, 2
            ),
            "interest_method": "Monthly compounding and capitalization"
        },

        "repayment": {
            "quarterly_installment": repayment[
                "quarterly_installment"
            ],
            "number_of_installments": repayment[
                "number_of_installments"
            ],
            "total_repayment": repayment["total_repayment"],
            "repayment_interest": repayment["repayment_interest"],
            "total_interest": round(total_interest, 2),
            "schedule": repayment["schedule"]
        },

        "business_costs": {
            "monthly_operating_cost": round(
                monthly_operating_cost, 2
            ),
            "working_capital_months": working_capital_months,
            "working_capital_required": round(
                working_capital_required, 2
            )
        },

        "disclaimer": (
            "This is an indicative financial projection based on "
            "P11 scheme parameters and stated modelling assumptions. "
            "Final eligibility, interest treatment and repayment terms "
            "must be confirmed by the lending agency."
        )
    }
