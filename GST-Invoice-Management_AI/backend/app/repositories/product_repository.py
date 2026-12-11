from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.models.product import Product


class ProductRepository:

    def __init__(self, db: Session):
        self.db = db

    def get_all(self, skip: int, limit: int):

        return (
            self.db.query(Product)
            .order_by(Product.product_id)
            .offset(skip)
            .limit(limit)
            .all()
        )

    def get_by_id(self, product_id: int):

        return self.db.get(
            Product,
            product_id
        )

    def create(self, product: Product):

        self.db.add(product)
        self.db.flush()

        return product

    def update(self, product: Product, data: dict):

        for key, value in data.items():
            setattr(product, key, value)

        self.db.flush()

        return product

    def delete(self, product: Product):

        self.db.delete(product)
        self.db.flush()

    def search(
        self,
        keyword: str,
        skip: int,
        limit: int
    ):

        return (
            self.db.query(Product)
            .filter(
                or_(
                    Product.product_name.contains(
                        keyword,
                        autoescape=True
                    ),
                    Product.hsn_code.contains(
                        keyword,
                        autoescape=True
                    )
                )
            )
            .order_by(Product.product_id)
            .offset(skip)
            .limit(limit)
            .all()
        )

    def get_low_stock(
        self,
        threshold: int,
        skip: int,
        limit: int
    ):

        return (
            self.db.query(Product)
            .filter(
                Product.stock_quantity <= threshold
            )
            .order_by(
                Product.stock_quantity,
                Product.product_id
            )
            .offset(skip)
            .limit(limit)
            .all()
        )