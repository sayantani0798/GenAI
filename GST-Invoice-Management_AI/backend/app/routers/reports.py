from datetime import date

from fastapi import APIRouter, Depends

from fastapi.responses import StreamingResponse

from sqlalchemy.orm import Session

from app.database import get_db

from app.helpers.dependencies import get_current_user

from app.schemas.report import SalesReportResponse

from app.services.report_service import ReportService

from app.services.export_service import ExportService

from app.schemas.report import (
    CustomerReportResponse,
    ProductReportResponse
)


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


@router.get("/sales/export/excel")
def export_sales_excel(

    from_date: date,

    to_date: date,

    db: Session = Depends(get_db)

):

    service = ReportService(db)

    report = service.get_sales_report(
        from_date,
        to_date
    )

    output = ExportService.export_sales_excel(
        report
    )

    filename = (
        f"Sales_Report_{from_date}_{to_date}.xlsx"
    )

    return StreamingResponse(

        output,

        media_type=(
            "application/vnd.openxmlformats-"
            "officedocument.spreadsheetml.sheet"
        ),

        headers={
            "Content-Disposition":
                f'attachment; filename="{filename}"',
            "Cache-Control": "no-store"
        }

    )


@router.get("/sales/export/csv")
def export_sales_csv(

    from_date: date,

    to_date: date,

    db: Session = Depends(get_db)

):

    service = ReportService(db)

    report = service.get_sales_report(
        from_date,
        to_date
    )

    output = ExportService.export_sales_csv(
        report
    )

    filename = (
        f"Sales_Report_{from_date}_{to_date}.csv"
    )

    return StreamingResponse(

        output,

        media_type="text/csv; charset=utf-8",

        headers={
            "Content-Disposition":
                f'attachment; filename="{filename}"',
            "Cache-Control": "no-store"
        }

    )
@router.get(
    "/customers",
    response_model=list[CustomerReportResponse]
)
def get_customer_report(

    from_date: date,
    to_date: date,

    db: Session = Depends(get_db)

):

    service = ReportService(db)

    return service.get_customer_report(
        from_date,
        to_date
    )


@router.get(
    "/products",
    response_model=list[ProductReportResponse]
)
def get_product_report(

    from_date: date,
    to_date: date,

    db: Session = Depends(get_db)

):

    service = ReportService(db)

    return service.get_product_report(
        from_date,
        to_date
    )