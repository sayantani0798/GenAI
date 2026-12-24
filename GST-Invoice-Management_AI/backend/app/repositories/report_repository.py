from datetime import date, datetime, time, timedelta

from sqlalchemy import select, func, case
from sqlalchemy.orm import Session

from app.models.invoice import Invoice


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