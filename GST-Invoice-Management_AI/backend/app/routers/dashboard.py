from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Query

from sqlalchemy.orm import Session

from app.database import get_db

from app.helpers.dependencies import get_current_user

from app.services.dashboard_service import (
    DashboardService
)

from app.schemas.dashboard import (
    DashboardSummary,
    MonthlySalesResponse,
    PaymentStatusResponse,
    TopProductResponse,
    TopCustomerResponse,
    LowStockResponse,
    RecentInvoiceResponse,
    GSTSummaryResponse
)


router = APIRouter(
    prefix="/api/dashboard",
    tags=["Dashboard"],
    dependencies=[Depends(get_current_user)]
)


@router.get(
    "/summary",
    response_model=DashboardSummary
)
def get_summary(
    db: Session = Depends(get_db)
):

    return DashboardService(db).get_summary()


@router.get(
    "/monthly-sales",
    response_model=list[MonthlySalesResponse]
)
def get_monthly_sales(
    year: int | None = Query(
        default=None,
        ge=2000,
        le=2100
    ),
    db: Session = Depends(get_db)
):

    selected_year = (
        year or datetime.now(timezone.utc).year
    )

    return DashboardService(db).get_monthly_sales(
        selected_year
    )


@router.get(
    "/payment-status",
    response_model=list[PaymentStatusResponse]
)
def get_payment_status(
    db: Session = Depends(get_db)
):

    return DashboardService(db).get_payment_status()


@router.get(
    "/top-products",
    response_model=list[TopProductResponse]
)
def get_top_products(
    limit: int = Query(5, ge=1, le=50),
    db: Session = Depends(get_db)
):

    return DashboardService(db).get_top_products(
        limit
    )


@router.get(
    "/top-customers",
    response_model=list[TopCustomerResponse]
)
def get_top_customers(
    limit: int = Query(5, ge=1, le=50),
    db: Session = Depends(get_db)
):

    return DashboardService(db).get_top_customers(
        limit
    )


@router.get(
    "/low-stock",
    response_model=list[LowStockResponse]
)
def get_low_stock(
    threshold: int = Query(10, ge=0, le=2147483647),
    db: Session = Depends(get_db)
):

    return DashboardService(db).get_low_stock(
        threshold
    )


@router.get(
    "/recent-invoices",
    response_model=list[RecentInvoiceResponse]
)
def get_recent_invoices(
    limit: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db)
):

    return DashboardService(db).get_recent_invoices(
        limit
    )


@router.get(
    "/gst-summary",
    response_model=GSTSummaryResponse
)
def get_gst_summary(
    db: Session = Depends(get_db)
):

    return DashboardService(db).get_gst_summary()