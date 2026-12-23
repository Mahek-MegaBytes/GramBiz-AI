from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.sql import func

from app.database.session import Base


class BusinessReport(Base):
    """Saved feasibility report owned strictly by a registered user."""

    __tablename__ = "business_reports"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)

    title = Column(String(200), nullable=False)
    category_id = Column(String(60), index=True, nullable=False)
    category_name = Column(String(120), nullable=False)
    state = Column(String(80), nullable=False)
    district = Column(String(100), nullable=False)
    village = Column(String(120), nullable=False)
    language = Column(String(10), default="en", nullable=False)

    # Indexed summary values copied verbatim from P11 financial_engine output
    scheme_name = Column(String(120), nullable=True)
    project_cost = Column(Float, nullable=True)
    eligible_loan = Column(Float, nullable=True)
    available_capital = Column(Float, nullable=True)

    # Serialized JSON payloads
    profile_json = Column(Text, nullable=False)
    category_research_json = Column(Text, nullable=False)
    research_json = Column(Text, nullable=False)
    financial_json = Column(Text, nullable=False)
    advisory_text = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
