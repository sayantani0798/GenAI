from fastapi import HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.product import Product

from app.repositories.product_repository import (
    ProductRepository
)

from app.schemas.product import (
    ProductCreate,
    ProductUpdate
)


class ProductService:

    def __init__(self, db: Session):

        self.db = db
        self.repository = ProductRepository(db)

    def get_all(self, skip: int, limit: int):

        return self.repository.get_all(
            skip, limit
        )

    def get_by_id(self, product_id: int):

        product = self.repository.get_by_id(
            product_id
        )

        if product is None:

            raise HTTPException(
                status_code=404,
                detail="Product not found"
            )

        return product

    def create(self, request: ProductCreate):

        product = Product(
            **request.model_dump()
        )

        try:

            self.repository.create(product)
            self.db.commit()
            self.db.refresh(product)

            return product

        except IntegrityError:

            self.db.rollback()

            raise HTTPException(
                status_code=409,
                detail="Unable to create product"
            )

    def update(
        self,
        product_id: int,
        request: ProductUpdate
    ):

        product = self.get_by_id(product_id)

        data = request.model_dump()

        # Keep the current stock when the client omits it,
        # instead of resetting it to the schema default of 0.
        if "stock_quantity" not in request.model_fields_set:
            data.pop("stock_quantity")

        try:

            self.repository.update(
                product,
                data
            )

            self.db.commit()
            self.db.refresh(product)

            return product

        except IntegrityError:

            self.db.rollback()

            raise HTTPException(
                status_code=409,
                detail="Unable to update product"
            )

    def delete(self, product_id: int):

        product = self.get_by_id(product_id)

        if product.invoice_items:

            raise HTTPException(
                status_code=409,
                detail="Product is associated with existing invoices"
            )

        try:

            self.repository.delete(product)
            self.db.commit()

            return {
                "message": "Product deleted successfully"
            }

        except IntegrityError:

            self.db.rollback()

            raise HTTPException(
                status_code=409,
                detail="Product cannot be deleted"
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

    def get_low_stock(
        self,
        threshold: int,
        skip: int,
        limit: int
    ):

        return self.repository.get_low_stock(
            threshold,
            skip,
            limit
        )