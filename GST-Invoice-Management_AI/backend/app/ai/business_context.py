from datetime import datetime, timezone

from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.models.product import Product
from app.services.report_service import ReportService


class BusinessContext:

    def __init__(self, db: Session):

        self.db = db

        self.report_service = ReportService(db)


    def get_sales_summary(self):

        today = datetime.now(timezone.utc).date()

        first_day = today.replace(day=1)

        report = self.report_service.get_sales_report(
            first_day,
            today
        )

        return report.model_dump(mode="json")


    def get_top_products(self):

        today = datetime.now(timezone.utc).date()

        first_day = today.replace(day=1)

        products = (
            self.report_service.get_product_report(
                first_day,
                today
            )
        )

        products = sorted(
            products,
            key=lambda product: product.total_quantity,
            reverse=True
        )

        return [

            product.model_dump(mode="json")

            for product in products[:5]

        ]


    def get_inventory_summary(self):

        total_products = self.db.scalar(

            select(func.count(Product.product_id))

        ) or 0


        total_stock = self.db.scalar(

            select(
                func.coalesce(
                    func.sum(Product.stock_quantity),
                    0
                )
            )

        ) or 0


        low_stock_count = self.db.scalar(

            select(func.count(Product.product_id))
            .where(
                Product.stock_quantity > 0,
                Product.stock_quantity <= 10
            )

        ) or 0


        out_of_stock_count = self.db.scalar(

            select(func.count(Product.product_id))
            .where(Product.stock_quantity == 0)

        ) or 0


        return {

            "total_products": total_products,

            "total_stock": total_stock,

            "low_stock_count": low_stock_count,

            "out_of_stock_count": out_of_stock_count,

            "low_stock_threshold": 10

        }


    def get_low_stock_products(self):

        statement = (

            select(

                Product.product_id,

                Product.product_name,

                Product.stock_quantity

            )

            .where(Product.stock_quantity <= 10)

            .order_by(
                Product.stock_quantity.asc(),
                Product.product_id.asc()
            )

            .limit(20)

        )

        products = self.db.execute(
            statement
        ).mappings().all()


        return [

            dict(product)

            for product in products

        ]


    def get_business_context(self):

        return {

            "generated_at": datetime.now(
                timezone.utc
            ).isoformat(),

            "currency": "INR",

            "report_period": "Current month to date (UTC)",

            "sales_summary":
                self.get_sales_summary(),

            "top_selling_products":
                self.get_top_products(),

            "inventory_summary":
                self.get_inventory_summary(),

            "low_stock_products":
                self.get_low_stock_products()

        }