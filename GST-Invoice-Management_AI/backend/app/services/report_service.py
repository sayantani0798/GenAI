from datetime import date

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.repositories.report_repository import (
    ReportRepository
)

from app.schemas.report import SalesReportResponse


class ReportService:

    def __init__(self, db: Session):

        self.repository = ReportRepository(db)

    def get_sales_report(
        self,
        from_date: date,
        to_date: date
    ):

        if from_date > to_date:

            raise HTTPException(
                status_code=400,
                detail="From date cannot be after to date."
            )

        if to_date == date.max:

            raise HTTPException(
                status_code=400,
                detail="Invalid end date."
            )

        result = self.repository.get_sales_report(
            from_date,
            to_date
        )

        return SalesReportResponse(
            from_date=from_date,
            to_date=to_date,
            **dict(result)
        )