from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field


class GSTCalculationRequest(BaseModel):

    unit_price: Decimal = Field(
        ge=0,
        max_digits=18,
        decimal_places=2
    )

    quantity: int = Field(
        gt=0,
        le=1000000
    )

    gst_percentage: Decimal = Field(
        ge=0,
        le=100,
        max_digits=5,
        decimal_places=2
    )

    place_of_supply_state_code: str = Field(
        pattern=r"^[0-9]{2}$"
    )


class GSTCalculationResponse(BaseModel):

    transaction_type: Literal[
        "Intra-State",
        "Inter-State"
    ]

    supplier_state_code: str
    place_of_supply_state_code: str

    unit_price: Decimal
    quantity: int
    gst_percentage: Decimal

    taxable_amount: Decimal

    cgst_percentage: Decimal
    sgst_percentage: Decimal
    igst_percentage: Decimal

    cgst_amount: Decimal
    sgst_amount: Decimal
    igst_amount: Decimal

    total_gst: Decimal
    grand_total: Decimal