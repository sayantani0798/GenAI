from sqlalchemy.orm import Session, selectinload

from app.models.invoice import Invoice
from app.models.invoice_item import InvoiceItem


class InvoiceRepository:

    def __init__(self, db: Session):

        self.db = db

    def base_query(self):

        return self.db.query(Invoice).options(
            selectinload(Invoice.items)
        )

    def get_all(self, skip: int, limit: int):

        return (
            self.base_query()
            .order_by(Invoice.invoice_id.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )

    def get_by_id(self, invoice_id: int):

        return (
            self.base_query()
            .filter(
                Invoice.invoice_id == invoice_id
            )
            .first()
        )

    def get_by_customer(
        self,
        customer_id: int,
        skip: int,
        limit: int
    ):

        return (
            self.base_query()
            .filter(
                Invoice.customer_id == customer_id
            )
            .order_by(Invoice.invoice_id.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )

    def search(
        self,
        keyword: str,
        skip: int,
        limit: int
    ):

        return (
            self.base_query()
            .filter(
                Invoice.invoice_number.contains(
                    keyword,
                    autoescape=True
                )
            )
            .order_by(Invoice.invoice_id.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )

    def create(self, invoice: Invoice):

        self.db.add(invoice)
        self.db.flush()

        return invoice

    def add_item(self, item: InvoiceItem):

        self.db.add(item)

    def update_payment_status(
        self,
        invoice: Invoice,
        payment_status: str
    ):

        invoice.payment_status = payment_status

        self.db.flush()

        return invoice