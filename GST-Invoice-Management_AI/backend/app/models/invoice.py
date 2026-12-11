from sqlalchemy import (
    Column, Integer, Unicode, Numeric,
    DateTime, ForeignKey, func
)
from sqlalchemy.orm import relationship

from app.database import Base


class Invoice(Base):

    __tablename__ = "Invoices"

    invoice_id = Column(
        Integer, primary_key=True, autoincrement=True
    )

    invoice_number = Column(
        Unicode(16), unique=True, nullable=False
    )

    customer_id = Column(
        Integer,
        ForeignKey("Customers.customer_id"),
        nullable=False,
        index=True
    )

    invoice_date = Column(
        DateTime,
        nullable=False,
        server_default=func.sysutcdatetime()
    )

    supplier_state_code = Column(
        Unicode(2), nullable=False
    )

    place_of_supply_state_code = Column(
        Unicode(2), nullable=False
    )

    taxable_amount = Column(
        Numeric(18, 2), nullable=False, default=0
    )

    cgst_amount = Column(
        Numeric(18, 2), nullable=False, default=0
    )

    sgst_amount = Column(
        Numeric(18, 2), nullable=False, default=0
    )

    igst_amount = Column(
        Numeric(18, 2), nullable=False, default=0
    )

    total_gst = Column(
        Numeric(18, 2), nullable=False, default=0
    )

    grand_total = Column(
        Numeric(18, 2), nullable=False, default=0
    )

    payment_status = Column(
        Unicode(20), nullable=False, default="Pending"
    )

    created_at = Column(
        DateTime,
        nullable=False,
        server_default=func.sysutcdatetime()
    )

    customer = relationship(
        "Customer", back_populates="invoices"
    )

    items = relationship(
        "InvoiceItem", back_populates="invoice"
    )
