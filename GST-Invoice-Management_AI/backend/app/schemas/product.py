from datetime import datetime
from decimal import Decimal

from pydantic import (
    BaseModel,
    Field,
    ConfigDict
)


class ProductBase(BaseModel):

    product_name: str = Field(
        min_length=2,
        max_length=150
    )

    description: str | None = Field(
        default=None,
        max_length=500
    )

    hsn_code: str | None = Field(
        default=None,
        pattern=r"^(?:[0-9]{4}|[0-9]{6}|[0-9]{8})$"
    )

    price: Decimal = Field(
        ge=0,
        max_digits=18,
        decimal_places=2
    )

    gst_percentage: Decimal = Field(
        ge=0,
        le=100,
        max_digits=5,
        decimal_places=2
    )

    stock_quantity: int = Field(
        default=0,
        ge=0,
        le=2147483647
    )


class ProductCreate(ProductBase):
    pass


class ProductUpdate(ProductBase):
    pass


class ProductResponse(ProductBase):

    product_id: int
    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )