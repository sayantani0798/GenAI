from datetime import datetime

from sqlalchemy import func, case, extract, BigInteger, cast
from sqlalchemy.orm import Session

from app.models.customer import Customer
from app.models.product import Product
from app.models.invoice import Invoice
from app.models.invoice_item import InvoiceItem


class DashboardRepository:

    def __init__(self, db: Session):

        self.db = db

    def get_summary(self):

        total_customers = self.db.query(
            func.count(Customer.customer_id)
        ).scalar()

        total_products = self.db.query(
            func.count(Product.product_id)
        ).scalar()

        invoice_summary = self.db.query(

            func.count(
                Invoice.invoice_id
            ).label("total_invoices"),

            func.coalesce(
                func.sum(Invoice.grand_total), 0
            ).label("total_sales"),

            func.coalesce(
                func.sum(Invoice.total_gst), 0
            ).label("total_gst"),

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
            ).label("paid_invoice_value"),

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
            ).label("pending_invoice_value"),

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
            ).label("partially_paid_invoice_value")

        ).one()

        low_stock_products = self.db.query(
            func.count(Product.product_id)
        ).filter(
            Product.stock_quantity <= 10
        ).scalar()

        return {
            "total_customers": total_customers,
            "total_products": total_products,
            **invoice_summary._mapping,
            "low_stock_products": low_stock_products
        }

    def get_monthly_sales(self, year: int):

        month = extract(
            "month",
            Invoice.invoice_date
        )

        start_date = datetime(year, 1, 1)
        end_date = datetime(year + 1, 1, 1)

        return (
            self.db.query(

                month.label("month"),

                func.count(
                    Invoice.invoice_id
                ).label("total_invoices"),

                func.sum(
                    Invoice.grand_total
                ).label("total_sales"),

                func.sum(
                    Invoice.total_gst
                ).label("total_gst")

            )
            .filter(
                Invoice.invoice_date >= start_date,
                Invoice.invoice_date < end_date
            )
            .group_by(month)
            .order_by(month)
            .all()
        )

    def get_payment_status(self):

        return (
            self.db.query(

                Invoice.payment_status,

                func.count(
                    Invoice.invoice_id
                ).label("total_invoices"),

                func.sum(
                    Invoice.grand_total
                ).label("total_amount")

            )
            .group_by(Invoice.payment_status)
            .all()
        )

    def get_top_products(self, limit: int):

        total_quantity = func.sum(
            cast(InvoiceItem.quantity, BigInteger)
        )

        return (
            self.db.query(

                Product.product_id,
                Product.product_name,

                total_quantity.label("total_quantity"),

                # GST-inclusive, like every other total_sales.
                func.sum(
                    InvoiceItem.line_total
                ).label("total_sales")

            )
            .join(
                InvoiceItem,
                Product.product_id == InvoiceItem.product_id
            )
            .group_by(
                Product.product_id,
                Product.product_name
            )
            .order_by(
                total_quantity.desc(),
                Product.product_id
            )
            .limit(limit)
            .all()
        )

    def get_top_customers(self, limit: int):

        total_sales = func.sum(
            Invoice.grand_total
        )

        return (
            self.db.query(

                Customer.customer_id,
                Customer.customer_name,

                func.count(
                    Invoice.invoice_id
                ).label("total_invoices"),

                total_sales.label("total_sales")

            )
            .join(
                Invoice,
                Customer.customer_id == Invoice.customer_id
            )
            .group_by(
                Customer.customer_id,
                Customer.customer_name
            )
            .order_by(
                total_sales.desc(),
                Customer.customer_id
            )
            .limit(limit)
            .all()
        )

    def get_low_stock(self, threshold: int):

        return (
            self.db.query(Product)
            .filter(
                Product.stock_quantity <= threshold
            )
            .order_by(
                Product.stock_quantity,
                Product.product_id
            )
            .all()
        )

    def get_recent_invoices(self, limit: int):

        return (
            self.db.query(

                Invoice.invoice_id,
                Invoice.invoice_number,
                Customer.customer_name,
                Invoice.invoice_date,
                Invoice.grand_total,
                Invoice.payment_status

            )
            .join(
                Customer,
                Invoice.customer_id == Customer.customer_id
            )
            .order_by(
                Invoice.invoice_date.desc(),
                Invoice.invoice_id.desc()
            )
            .limit(limit)
            .all()
        )

    def get_gst_summary(self):

        return self.db.query(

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
            ).label("grand_total")

        ).one()