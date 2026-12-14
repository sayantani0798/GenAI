import re

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse

from sqlalchemy.orm import Session

from app.database import get_db

from app.helpers.dependencies import (
    get_current_user
)

from app.services.invoice_service import (
    InvoiceService
)

from app.services.pdf_service import (
    PDFService
)


router = APIRouter(
    prefix="/api/invoices",
    tags=["Invoice PDF"],
    dependencies=[Depends(get_current_user)]
)


@router.get(
    "/{invoice_id}/pdf",
    response_class=StreamingResponse,
    responses={
        200: {
            "content": {
                "application/pdf": {}
            },
            "description": "Invoice PDF"
        }
    }
)
def download_invoice(
    invoice_id: int,
    db: Session = Depends(get_db)
):

    invoice = InvoiceService(db).get_by_id(
        invoice_id
    )

    pdf_buffer = PDFService().generate_invoice(
        invoice
    )

    safe_number = re.sub(
        r"[^A-Za-z0-9_-]",
        "_",
        invoice.invoice_number
    )

    filename = f"{safe_number}.pdf"

    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
                f'attachment; filename="{filename}"',

            "Cache-Control": "no-store"
        }
    )