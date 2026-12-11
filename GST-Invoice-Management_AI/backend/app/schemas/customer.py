from pydantic import (
    BaseModel,
    EmailStr,
    Field,
    ConfigDict,
    field_validator
)

from datetime import datetime


class CustomerBase(BaseModel):

    customer_name: str = Field(
        min_length=2,
        max_length=150
    )

    email: EmailStr | None = Field(
        default=None,
        max_length=256
    )

    phone: str | None = Field(
        default=None,
        max_length=20
    )

    gstin: str | None = Field(
        default=None,
        pattern=r"^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$"
    )

    address: str | None = Field(
        default=None,
        max_length=500
    )

    state_code: str = Field(
        pattern=r"^[0-9]{2}$"
    )

    @field_validator("gstin", mode="before")
    @classmethod
    def normalize_gstin(cls, value):
        if isinstance(value, str):
            return value.strip().upper() or None
        return value


class CustomerCreate(CustomerBase):
    pass


class CustomerUpdate(CustomerBase):
    pass


class CustomerResponse(CustomerBase):

    customer_id: int
    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )