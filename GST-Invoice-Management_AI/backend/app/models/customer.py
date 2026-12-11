from sqlalchemy import Column, Integer, Unicode, DateTime, func
from sqlalchemy.orm import relationship

from app.database import Base


class Customer(Base):

    __tablename__ = "Customers"

    customer_id = Column(
        Integer, primary_key=True, autoincrement=True
    )

    customer_name = Column(Unicode(150), nullable=False)

    email = Column(Unicode(256), nullable=True)

    phone = Column(Unicode(20), nullable=True)

    gstin = Column(Unicode(15), nullable=True)

    address = Column(Unicode(500), nullable=True)

    state_code = Column(Unicode(2), nullable=False)

    created_at = Column(
        DateTime,
        nullable=False,
        server_default=func.sysutcdatetime()
    )

    invoices = relationship(
        "Invoice", back_populates="customer"
    )
