import json

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.business_report import BusinessReport
from app.models.user import User
from app.schemas.business import (
    ReportDetailResponse,
    ReportSummaryResponse,
    SaveReportRequest,
)
from app.utils.security import get_current_user

router = APIRouter(prefix="/reports", tags=["Saved Feasibility Reports"])


def _to_summary(report: BusinessReport) -> ReportSummaryResponse:
    return ReportSummaryResponse(
        id=report.id,
        title=report.title,
        category_id=report.category_id,
        category_name=report.category_name,
        state=report.state,
        district=report.district,
        village=report.village,
        language=report.language,
        scheme_name=report.scheme_name,
        project_cost=report.project_cost,
        eligible_loan=report.eligible_loan,
        available_capital=report.available_capital,
        created_at=report.created_at.isoformat() if report.created_at else "",
    )


def _to_detail(report: BusinessReport) -> ReportDetailResponse:
    summary = _to_summary(report)
    return ReportDetailResponse(
        **summary.model_dump(),
        business_profile=json.loads(report.profile_json),
        category_research=json.loads(report.category_research_json),
        research_data=json.loads(report.research_json),
        financial_analysis=json.loads(report.financial_json),
        advisory_text=report.advisory_text,
    )


@router.get("/", response_model=list[ReportSummaryResponse])
def list_my_reports(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return ONLY reports owned by the authenticated user."""
    reports = (
        db.query(BusinessReport)
        .filter(BusinessReport.user_id == current_user.id)
        .order_by(BusinessReport.created_at.desc())
        .all()
    )
    return [_to_summary(r) for r in reports]


@router.post(
    "/",
    response_model=ReportDetailResponse,
    status_code=status.HTTP_201_CREATED,
)
def save_report(
    data: SaveReportRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Save a feasibility report under the authenticated user's account."""
    profile = data.business_profile
    cat = data.category_research
    fin = data.financial_analysis
    fin_summary = fin.get("financial_summary", {})
    scheme = fin.get("scheme_details", {})

    category_id = str(cat.get("category_id") or profile.get("business_category") or "general")
    category_name = str(cat.get("category_name") or category_id.title())
    state = str(profile.get("state") or "Gujarat")
    district = str(profile.get("district") or "")
    village = str(profile.get("village") or profile.get("location") or district)
    title = data.title or f"{category_name} — {village}, {district}".strip(" ,—")

    report = BusinessReport(
        user_id=current_user.id,
        title=title[:200],
        category_id=category_id[:60],
        category_name=category_name[:120],
        state=state[:80],
        district=district[:100],
        village=village[:120],
        language=data.language,
        scheme_name=scheme.get("scheme_name"),
        project_cost=fin_summary.get("project_cost"),
        eligible_loan=fin_summary.get("eligible_loan"),
        available_capital=fin_summary.get("available_margin_capital"),
        profile_json=json.dumps(profile, ensure_ascii=False),
        category_research_json=json.dumps(cat, ensure_ascii=False),
        research_json=json.dumps(data.research_data, ensure_ascii=False),
        financial_json=json.dumps(fin, ensure_ascii=False),
        advisory_text=data.advisory_text,
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return _to_detail(report)


@router.get("/{report_id}", response_model=ReportDetailResponse)
def get_my_report(
    report_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Fetch a single report only if owned by the authenticated user."""
    report = (
        db.query(BusinessReport)
        .filter(
            BusinessReport.id == report_id,
            BusinessReport.user_id == current_user.id,
        )
        .first()
    )
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found.",
        )
    return _to_detail(report)


@router.delete("/{report_id}")
def delete_my_report(
    report_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a report only if owned by the authenticated user."""
    report = (
        db.query(BusinessReport)
        .filter(
            BusinessReport.id == report_id,
            BusinessReport.user_id == current_user.id,
        )
        .first()
    )
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found.",
        )
    db.delete(report)
    db.commit()
    return {"status": "success", "message": "Report deleted."}
