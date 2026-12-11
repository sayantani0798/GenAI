from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.models.customer import Customer


class CustomerRepository:

    def __init__(self, db: Session):
        self.db = db

    def get_all(self, skip: int, limit: int):

        return (
            self.db.query(Customer)
            .order_by(Customer.customer_id)
            .offset(skip)
            .limit(limit)
            .all()
        )

    def get_by_id(self, customer_id: int):

        return self.db.get(
            Customer,
            customer_id
        )

    def create(self, customer: Customer):

        self.db.add(customer)
        self.db.flush()

        return customer

    def update(self, customer: Customer, data: dict):

        for key, value in data.items():
            setattr(customer, key, value)

        self.db.flush()

        return customer

    def delete(self, customer: Customer):

        self.db.delete(customer)
        self.db.flush()

    def search(self, keyword: str, skip: int, limit: int):

        return (
            self.db.query(Customer)
            .filter(
                or_(
                    Customer.customer_name.contains(
                        keyword, autoescape=True
                    ),
                    Customer.email.contains(
                        keyword, autoescape=True
                    ),
                    Customer.gstin.contains(
                        keyword, autoescape=True
                    ),
                    Customer.phone.contains(
                        keyword, autoescape=True
                    )
                )
            )
            .order_by(Customer.customer_id)
            .offset(skip)
            .limit(limit)
            .all()
        )