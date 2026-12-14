import calendar

from decimal import Decimal
from sqlalchemy.orm import Session

from app.repositories.dashboard_repository import (
    DashboardRepository
)


class DashboardService:

    def __init__(self, db: Session):

        self.repository = DashboardRepository(db)

    def get_summary(self):

        return self.repository.get_summary()

    def get_monthly_sales(self, year: int):

        records = self.repository.get_monthly_sales(year)

        monthly_data = {
            int(record.month): record
            for record in records
        }

        result = []

        for month in range(1, 13):

            record = monthly_data.get(month)

            result.append({
                "month": month,

                "month_name": calendar.month_abbr[month],

                "year": year,

                "total_invoices": (
                    record.total_invoices
                    if record else 0
                ),

                "total_sales": (
                    record.total_sales
                    if record else Decimal("0.00")
                ),

                "total_gst": (
                    record.total_gst
                    if record else Decimal("0.00")
                )
            })

        return result

    def get_payment_status(self):

        records = self.repository.get_payment_status()

        status_data = {
            record.payment_status: record
            for record in records
        }

        result = []

        for status in [
            "Paid",
            "Pending",
            "Partially Paid"
        ]:

            record = status_data.get(status)

            result.append({
                "payment_status": status,

                "total_invoices": (
                    record.total_invoices
                    if record else 0
                ),

                "total_amount": (
                    record.total_amount
                    if record else Decimal("0.00")
                )
            })

        return result

    def get_top_products(self, limit: int):

        return [
            dict(record._mapping)
            for record in
            self.repository.get_top_products(limit)
        ]

    def get_top_customers(self, limit: int):

        return [
            dict(record._mapping)
            for record in
            self.repository.get_top_customers(limit)
        ]

    def get_low_stock(self, threshold: int):

        return self.repository.get_low_stock(
            threshold
        )

    def get_recent_invoices(self, limit: int):

        return [
            dict(record._mapping)
            for record in
            self.repository.get_recent_invoices(limit)
        ]

    def get_gst_summary(self):

        record = self.repository.get_gst_summary()

        return dict(record._mapping)