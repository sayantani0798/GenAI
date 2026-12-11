from sqlalchemy import (
    Column,
    Integer,
    Unicode,
    Numeric,
    DateTime,
    CheckConstraint,
    func
)

from sqlalchemy.orm import relationship
from app.database import Base


class Product(Base):

    __tablename__ = "Products"

    __table_args__ = (
        CheckConstraint(
            "price >= 0",
            name="ck_product_price"
        ),
        CheckConstraint(
            "stock_quantity >= 0",
            name="ck_product_stock"
        ),
        CheckConstraint(
            "gst_percentage BETWEEN 0 AND 100",
            name="ck_product_gst"
        ),
    )

    product_id = Column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    product_name = Column(
        Unicode(150),
        nullable=False
    )

    description = Column(
        Unicode(500),
        nullable=True
    )

    hsn_code = Column(
        Unicode(8),
        nullable=True
    )

    price = Column(
        Numeric(18, 2),
        nullable=False
    )

    gst_percentage = Column(
        Numeric(5, 2),
        nullable=False
    )

    stock_quantity = Column(
        Integer,
        nullable=False,
        default=0
    )

    created_at = Column(
        DateTime,
        nullable=False,
        server_default=func.sysutcdatetime()
    )

    invoice_items = relationship(
        "InvoiceItem",
        back_populates="product"
    )