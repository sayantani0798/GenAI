from sqlalchemy import (
    Column, Integer, Unicode, Numeric,
    ForeignKey, CheckConstraint
)
from sqlalchemy.orm import relationship

from app.database import Base


class InvoiceItem(Base):

    __tablename__ = "InvoiceItems"

    __table_args__ = (
        CheckConstraint(
            "quantity > 0",
            name="ck_invoice_item_quantity"
        ),
    )

    invoice_item_id = Column(
        Integer, primary_key=True, autoincrement=True
    )

    invoice_id = Column(
        Integer,
        ForeignKey("Invoices.invoice_id"),
        nullable=False,
        index=True
    )

    product_id = Column(
        Integer,
        ForeignKey("Products.product_id"),
        nullable=False,
        index=True
    )

    product_name = Column(Unicode(150), nullable=False)

    hsn_code = Column(Unicode(8), nullable=True)

    quantity = Column(Integer, nullable=False)

    unit_price = Column(Numeric(18, 2), nullable=False)

    gst_percentage = Column(Numeric(5, 2), nullable=False)

    taxable_amount = Column(Numeric(18, 2), nullable=False)

    cgst_amount = Column(
        Numeric(18, 2), nullable=False, default=0
    )

    sgst_amount = Column(
        Numeric(18, 2), nullable=False, default=0
    )

    igst_amount = Column(
        Numeric(18, 2), nullable=False, default=0
    )

    total_gst = Column(Numeric(18, 2), nullable=False)

    line_total = Column(Numeric(18, 2), nullable=False)

    invoice = relationship(
        "Invoice", back_populates="items"
    )

    product = relationship(
        "Product", back_populates="invoice_items"
    )
