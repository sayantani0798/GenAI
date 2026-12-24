from datetime import date
from decimal import Decimal

from pydantic import BaseModel


class SalesReportResponse(BaseModel):

    from_date: date
    to_date: date

    total_invoices: int
    taxable_amount: Decimal

    cgst_amount: Decimal
    sgst_amount: Decimal
    igst_amount: Decimal

    total_gst: Decimal
    total_sales: Decimal

    paid_amount: Decimal
    pending_amount: Decimal
    partially_paid_amount: Decimal

class CustomerReportResponse(BaseModel):

    customer_id: int
    customer_name: str
    total_invoices: int
    taxable_amount: Decimal
    total_gst: Decimal
    total_sales: Decimal


class ProductReportResponse(BaseModel):

    product_id: int
    product_name: str
    total_quantity: int
    taxable_amount: Decimal
    total_gst: Decimal
    total_sales: Decimal