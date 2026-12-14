import logging

from decimal import Decimal

from fastapi import HTTPException

from sqlalchemy import select, update
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError, IntegrityError

from app.config import settings

from app.models.customer import Customer
from app.models.product import Product
from app.models.invoice import Invoice
from app.models.invoice_item import InvoiceItem

from app.schemas.invoice import InvoiceCreate

from app.helpers.gst_calculator import calculate_gst

from app.helpers.invoice_number import (
    generate_invoice_number
)

from app.repositories.invoice_repository import (
    InvoiceRepository
)


logger = logging.getLogger(__name__)

ZERO = Decimal("0.00")

MAX_MONEY = Decimal("9999999999999999.99")


class InvoiceService:

    def __init__(self, db: Session):

        self.db = db
        self.repository = InvoiceRepository(db)

    def calculate_invoice(
        self,
        request: InvoiceCreate,
        lock_products: bool = False
    ):

        customer = self.db.get(
            Customer,
            request.customer_id
        )

        if customer is None:

            raise HTTPException(
                status_code=404,
                detail="Customer not found"
            )

        supplier_state = settings.SUPPLIER_STATE_CODE

        place_of_supply = (
            request.place_of_supply_state_code
        )

        totals = {
            "taxable_amount": ZERO,
            "cgst_amount": ZERO,
            "sgst_amount": ZERO,
            "igst_amount": ZERO,
            "total_gst": ZERO,
            "grand_total": ZERO
        }

        invoice_items = []

        # Consistent ordering reduces deadlock risk.
        sorted_items = sorted(
            request.items,
            key=lambda item: item.product_id
        )

        for request_item in sorted_items:

            statement = select(Product).where(
                Product.product_id ==
                request_item.product_id
            )

            if lock_products:

                statement = statement.with_hint(
                    Product,
                    "WITH (UPDLOCK, HOLDLOCK)",
                    dialect_name="mssql"
                )

            product = self.db.execute(
                statement
            ).scalar_one_or_none()

            if product is None:

                raise HTTPException(
                    status_code=404,
                    detail=(
                        f"Product {request_item.product_id} "
                        "not found"
                    )
                )

            if product.stock_quantity < request_item.quantity:

                raise HTTPException(
                    status_code=409,
                    detail=(
                        f"Insufficient stock for "
                        f"{product.product_name}. "
                        f"Available: {product.stock_quantity}"
                    )
                )

            calculation = calculate_gst(
                unit_price=product.price,
                quantity=request_item.quantity,
                gst_percentage=product.gst_percentage,
                supplier_state_code=supplier_state,
                place_of_supply_state_code=place_of_supply
            )

            item = {
                "product_id": product.product_id,
                "product_name": product.product_name,
                "hsn_code": product.hsn_code,
                "quantity": request_item.quantity,
                "unit_price": product.price,
                "gst_percentage": product.gst_percentage,
                "taxable_amount": calculation["taxable_amount"],
                "cgst_amount": calculation["cgst_amount"],
                "sgst_amount": calculation["sgst_amount"],
                "igst_amount": calculation["igst_amount"],
                "total_gst": calculation["total_gst"],
                "line_total": calculation["grand_total"]
            }

            invoice_items.append(item)

            for key in totals:

                totals[key] += calculation[key]

                if totals[key] > MAX_MONEY:

                    raise HTTPException(
                        status_code=422,
                        detail="Invoice amount exceeds allowed limit"
                    )

        return {
            "customer_id": customer.customer_id,
            "supplier_state_code": supplier_state,
            "place_of_supply_state_code": place_of_supply,
            **totals,
            "items": invoice_items
        }

    def preview(self, request: InvoiceCreate):

        return self.calculate_invoice(request)

    def create(self, request: InvoiceCreate):

        try:

            calculation = self.calculate_invoice(
                request,
                lock_products=True
            )

            invoice_items = calculation.pop("items")

            invoice = Invoice(
                invoice_number=generate_invoice_number(),
                payment_status="Pending",
                **calculation
            )

            self.repository.create(invoice)

            for item in invoice_items:

                invoice_item = InvoiceItem(
                    invoice_id=invoice.invoice_id,
                    **item
                )

                self.repository.add_item(invoice_item)

                # Atomic stock deduction.
                statement = (
                    update(Product)
                    .where(
                        Product.product_id ==
                        item["product_id"],

                        Product.stock_quantity >=
                        item["quantity"]
                    )
                    .values(
                        stock_quantity=(
                            Product.stock_quantity -
                            item["quantity"]
                        )
                    )
                )

                result = self.db.execute(statement)

                if result.rowcount != 1:

                    raise HTTPException(
                        status_code=409,
                        detail="Product stock changed. Please retry."
                    )

            self.db.flush()

            invoice_id = invoice.invoice_id

            self.db.commit()

        except HTTPException:

            self.db.rollback()
            raise

        except IntegrityError:

            self.db.rollback()

            logger.exception(
                "Invoice integrity error"
            )

            raise HTTPException(
                status_code=409,
                detail="Invoice could not be created"
            )

        except SQLAlchemyError:

            self.db.rollback()

            logger.exception(
                "Invoice database transaction failed"
            )

            raise HTTPException(
                status_code=500,
                detail="Invoice generation failed"
            )

        return self.get_by_id(invoice_id)

    def get_all(self, skip: int, limit: int):

        return self.repository.get_all(
            skip, limit
        )

    def get_by_id(self, invoice_id: int):

        invoice = self.repository.get_by_id(
            invoice_id
        )

        if invoice is None:

            raise HTTPException(
                status_code=404,
                detail="Invoice not found"
            )

        return invoice

    def get_by_customer(
        self,
        customer_id: int,
        skip: int,
        limit: int
    ):

        return self.repository.get_by_customer(
            customer_id,
            skip,
            limit
        )

    def search(
        self,
        keyword: str,
        skip: int,
        limit: int
    ):

        return self.repository.search(
            keyword,
            skip,
            limit
        )

    def update_payment_status(
        self,
        invoice_id: int,
        payment_status: str
    ):

        invoice = self.get_by_id(invoice_id)

        try:

            self.repository.update_payment_status(
                invoice,
                payment_status
            )

            self.db.commit()

        except SQLAlchemyError:

            self.db.rollback()

            logger.exception(
                "Payment status update failed"
            )

            raise HTTPException(
                status_code=500,
                detail="Unable to update payment status"
            )

        return self.get_by_id(invoice_id)