from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict


class DashboardSummary(BaseModel):

    total_customers: int
    total_products: int
    total_invoices: int

    total_sales: Decimal
    total_gst: Decimal

    paid_invoice_value: Decimal
    pending_invoice_value: Decimal
    partially_paid_invoice_value: Decimal

    low_stock_products: int


class MonthlySalesResponse(BaseModel):

    month: int
    month_name: str
    year: int

    total_invoices: int
    total_sales: Decimal
    total_gst: Decimal


class PaymentStatusResponse(BaseModel):

    payment_status: str
    total_invoices: int
    total_amount: Decimal


class TopProductResponse(BaseModel):

    product_id: int
    product_name: str

    total_quantity: int
    total_sales: Decimal


class TopCustomerResponse(BaseModel):

    customer_id: int
    customer_name: str

    total_invoices: int
    total_sales: Decimal


class LowStockResponse(BaseModel):

    product_id: int
    product_name: str
    stock_quantity: int

    model_config = ConfigDict(
        from_attributes=True
    )


class RecentInvoiceResponse(BaseModel):

    invoice_id: int
    invoice_number: str
    customer_name: str

    invoice_date: datetime
    grand_total: Decimal
    payment_status: str


class GSTSummaryResponse(BaseModel):

    taxable_amount: Decimal
    cgst_amount: Decimal
    sgst_amount: Decimal
    igst_amount: Decimal
    total_gst: Decimal
    grand_total: Decimal