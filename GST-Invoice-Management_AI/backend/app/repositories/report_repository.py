from datetime import date, datetime, time, timedelta

from sqlalchemy import select, func, case
from sqlalchemy.orm import Session

from app.models.invoice import Invoice
from app.models.customer import Customer
from app.models.invoice_item import InvoiceItem


class ReportRepository:

    def __init__(self, db: Session):
        self.db = db

    def get_sales_report(
        self,
        from_date: date,
        to_date: date
    ):

        start = datetime.combine(
            from_date,
            time.min
        )

        end = datetime.combine(
            to_date + timedelta(days=1),
            time.min
        )

        statement = select(

            func.count(
                Invoice.invoice_id
            ).label("total_invoices"),

            func.coalesce(
                func.sum(Invoice.taxable_amount), 0
            ).label("taxable_amount"),

            func.coalesce(
                func.sum(Invoice.cgst_amount), 0
            ).label("cgst_amount"),

            func.coalesce(
                func.sum(Invoice.sgst_amount), 0
            ).label("sgst_amount"),

            func.coalesce(
                func.sum(Invoice.igst_amount), 0
            ).label("igst_amount"),

            func.coalesce(
                func.sum(Invoice.total_gst), 0
            ).label("total_gst"),

            func.coalesce(
                func.sum(Invoice.grand_total), 0
            ).label("total_sales"),

            func.coalesce(
                func.sum(
                    case(
                        (
                            Invoice.payment_status == "Paid",
                            Invoice.grand_total
                        ),
                        else_=0
                    )
                ), 0
            ).label("paid_amount"),

            func.coalesce(
                func.sum(
                    case(
                        (
                            Invoice.payment_status == "Pending",
                            Invoice.grand_total
                        ),
                        else_=0
                    )
                ), 0
            ).label("pending_amount"),

            func.coalesce(
                func.sum(
                    case(
                        (
                            Invoice.payment_status == "Partially Paid",
                            Invoice.grand_total
                        ),
                        else_=0
                    )
                ), 0
            ).label("partially_paid_amount")

        ).where(

            Invoice.invoice_date >= start,
            Invoice.invoice_date < end

        )

        return self.db.execute(
            statement
        ).mappings().one()

    def get_customer_report(
        self,
        from_date: date,
        to_date: date
    ):

        start = datetime.combine(
            from_date, time.min
        )

        end = datetime.combine(
            to_date + timedelta(days=1),
            time.min
        )

        statement = (
            select(
                Customer.customer_id,
                Customer.customer_name,

                func.count(
                    Invoice.invoice_id
                ).label("total_invoices"),

                func.sum(
                    Invoice.taxable_amount
                ).label("taxable_amount"),

                func.sum(
                    Invoice.total_gst
                ).label("total_gst"),

                func.sum(
                    Invoice.grand_total
                ).label("total_sales")
            )
            .select_from(Invoice)
            .join(
                Customer,
                Customer.customer_id == Invoice.customer_id
            )
            .where(
                Invoice.invoice_date >= start,
                Invoice.invoice_date < end
            )
            .group_by(
                Customer.customer_id,
                Customer.customer_name
            )
            .order_by(
                func.sum(Invoice.grand_total).desc(),
                Customer.customer_id
            )
        )

        return self.db.execute(
            statement
        ).mappings().all()

    def get_product_report(
        self,
        from_date: date,
        to_date: date
    ):

        start = datetime.combine(
            from_date, time.min
        )

        end = datetime.combine(
            to_date + timedelta(days=1),
            time.min
        )

        statement = (
            select(
                InvoiceItem.product_id,
                InvoiceItem.product_name,

                func.sum(
                    InvoiceItem.quantity
                ).label("total_quantity"),

                func.sum(
                    InvoiceItem.taxable_amount
                ).label("taxable_amount"),

                func.sum(
                    InvoiceItem.total_gst
                ).label("total_gst"),

                func.sum(
                    InvoiceItem.line_total
                ).label("total_sales")
            )
            .select_from(InvoiceItem)
            .join(
                Invoice,
                Invoice.invoice_id == InvoiceItem.invoice_id
            )
            .where(
                Invoice.invoice_date >= start,
                Invoice.invoice_date < end
            )
            .group_by(
                InvoiceItem.product_id,
                InvoiceItem.product_name
            )
            .order_by(
                func.sum(InvoiceItem.quantity).desc(),
                InvoiceItem.product_id
            )
        )

        return self.db.execute(
            statement
        ).mappings().all()