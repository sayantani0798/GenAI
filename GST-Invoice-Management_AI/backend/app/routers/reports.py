from datetime import date

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db

from app.helpers.dependencies import get_current_user

from app.schemas.report import SalesReportResponse

from app.services.report_service import ReportService


router = APIRouter(
    prefix="/api/reports",
    tags=["Reports and Analytics"],
    dependencies=[
        Depends(get_current_user)
    ]
)


@router.get(
    "/sales",
    response_model=SalesReportResponse
)
def get_sales_report(
    from_date: date,
    to_date: date,
    db: Session = Depends(get_db)
):

    service = ReportService(db)

    return service.get_sales_report(
        from_date,
        to_date
    )