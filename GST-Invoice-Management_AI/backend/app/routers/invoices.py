from fastapi import APIRouter, Depends, Query

from sqlalchemy.orm import Session

from app.database import get_db

from app.helpers.dependencies import (
    get_current_user,
    require_admin
)

from app.schemas.invoice import (
    InvoiceCreate,
    InvoiceResponse,
    InvoicePreviewResponse,
    PaymentStatusUpdate
)

from app.services.invoice_service import (
    InvoiceService
)


router = APIRouter(
    prefix="/api/invoices",
    tags=["Invoices"],
    dependencies=[Depends(get_current_user)]
)


@router.post(
    "/preview",
    response_model=InvoicePreviewResponse
)
def preview(
    request: InvoiceCreate,
    db: Session = Depends(get_db)
):

    return InvoiceService(db).preview(request)


@router.post(
    "",
    response_model=InvoiceResponse,
    status_code=201
)
def create(
    request: InvoiceCreate,
    db: Session = Depends(get_db)
):

    return InvoiceService(db).create(request)


@router.get(
    "",
    response_model=list[InvoiceResponse]
)
def get_all(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):

    return InvoiceService(db).get_all(
        skip,
        limit
    )


@router.get(
    "/search",
    response_model=list[InvoiceResponse]
)
def search(
    keyword: str = Query(
        min_length=1,
        max_length=16
    ),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):

    return InvoiceService(db).search(
        keyword,
        skip,
        limit
    )


@router.get(
    "/customer/{customer_id}",
    response_model=list[InvoiceResponse]
)
def get_by_customer(
    customer_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):

    return InvoiceService(db).get_by_customer(
        customer_id,
        skip,
        limit
    )


@router.get(
    "/{invoice_id}",
    response_model=InvoiceResponse
)
def get_by_id(
    invoice_id: int,
    db: Session = Depends(get_db)
):

    return InvoiceService(db).get_by_id(
        invoice_id
    )


@router.patch(
    "/{invoice_id}/payment-status",
    response_model=InvoiceResponse,
    dependencies=[Depends(require_admin)]
)
def update_payment_status(
    invoice_id: int,
    request: PaymentStatusUpdate,
    db: Session = Depends(get_db)
):

    return InvoiceService(db).update_payment_status(
        invoice_id,
        request.payment_status
    )