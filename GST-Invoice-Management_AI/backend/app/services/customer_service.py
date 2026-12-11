from fastapi import HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.customer import Customer

from app.repositories.customer_repository import (
    CustomerRepository
)

from app.schemas.customer import (
    CustomerCreate,
    CustomerUpdate
)


class CustomerService:

    def __init__(self, db: Session):

        self.db = db
        self.repository = CustomerRepository(db)

    def get_all(self, skip: int, limit: int):

        return self.repository.get_all(skip, limit)

    def get_by_id(self, customer_id: int):

        customer = self.repository.get_by_id(
            customer_id
        )

        if customer is None:
            raise HTTPException(
                status_code=404,
                detail="Customer not found"
            )

        return customer

    def validate_customer(self, request):

        if request.gstin:

            if request.gstin[:2] != request.state_code:

                raise HTTPException(
                    status_code=422,
                    detail="GSTIN and state code do not match"
                )

    def create(self, request: CustomerCreate):

        self.validate_customer(request)

        customer = Customer(
            **request.model_dump()
        )

        try:

            self.repository.create(customer)
            self.db.commit()
            self.db.refresh(customer)

            return customer

        except IntegrityError:

            self.db.rollback()

            raise HTTPException(
                status_code=409,
                detail="Unable to create customer"
            )

    def update(
        self,
        customer_id: int,
        request: CustomerUpdate
    ):

        customer = self.get_by_id(customer_id)

        self.validate_customer(request)

        try:

            self.repository.update(
                customer,
                request.model_dump()
            )

            self.db.commit()
            self.db.refresh(customer)

            return customer

        except IntegrityError:

            self.db.rollback()

            raise HTTPException(
                status_code=409,
                detail="Unable to update customer"
            )

    def delete(self, customer_id: int):

        customer = self.get_by_id(customer_id)

        try:

            if customer.invoices:

                raise HTTPException(
                    status_code=409,
                    detail="Customer has existing invoices"
                )

            self.repository.delete(customer)
            self.db.commit()

            return {
                "message": "Customer deleted successfully"
            }

        except IntegrityError:

            self.db.rollback()

            raise HTTPException(
                status_code=409,
                detail="Customer cannot be deleted"
            )

    def search(self, keyword: str, skip: int, limit: int):

        return self.repository.search(
            keyword, skip, limit
        )