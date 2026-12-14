from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import (
    BaseModel,
    Field,
    ConfigDict,
    model_validator
)


class InvoiceItemCreate(BaseModel):

    product_id: int = Field(gt=0)

    quantity: int = Field(
        gt=0,
        le=1000000
    )


class InvoiceCreate(BaseModel):

    customer_id: int = Field(gt=0)

    place_of_supply_state_code: str = Field(
        pattern=r"^[0-9]{2}$"
    )

    items: list[InvoiceItemCreate] = Field(
        min_length=1,
        max_length=100
    )

    @model_validator(mode="after")
    def validate_products(self):

        product_ids = [
            item.product_id
            for item in self.items
        ]

        if len(product_ids) != len(set(product_ids)):
            raise ValueError(
                "Duplicate products are not allowed"
            )

        return self


class InvoiceItemResponse(BaseModel):

    product_id: int
    product_name: str
    hsn_code: str | None

    quantity: int
    unit_price: Decimal
    gst_percentage: Decimal

    taxable_amount: Decimal

    cgst_amount: Decimal
    sgst_amount: Decimal
    igst_amount: Decimal

    total_gst: Decimal
    line_total: Decimal

    model_config = ConfigDict(
        from_attributes=True
    )


class InvoicePreviewResponse(BaseModel):

    customer_id: int

    supplier_state_code: str
    place_of_supply_state_code: str

    taxable_amount: Decimal

    cgst_amount: Decimal
    sgst_amount: Decimal
    igst_amount: Decimal

    total_gst: Decimal
    grand_total: Decimal

    items: list[InvoiceItemResponse]

    model_config = ConfigDict(
        from_attributes=True
    )


class InvoiceResponse(InvoicePreviewResponse):

    invoice_id: int
    invoice_number: str
    invoice_date: datetime
    payment_status: str
    created_at: datetime


class PaymentStatusUpdate(BaseModel):

    payment_status: Literal[
        "Pending",
        "Paid",
        "Partially Paid"
    ]