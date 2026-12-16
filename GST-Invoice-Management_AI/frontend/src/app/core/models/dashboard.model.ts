export type Money = number | string;

export interface DashboardSummary {

  total_customers: number;
  total_products: number;
  total_invoices: number;

  total_sales: Money;
  total_gst: Money;

  paid_invoice_value: Money;
  pending_invoice_value: Money;
  partially_paid_invoice_value: Money;

  low_stock_products: number;

}

export interface MonthlySales {

  month: number;
  month_name: string;
  year: number;

  total_invoices: number;
  total_sales: Money;
  total_gst: Money;

}

export interface PaymentStatus {

  payment_status: string;
  total_invoices: number;
  total_amount: Money;

}

export interface TopProduct {

  product_id: number;
  product_name: string;
  total_quantity: number;
  total_sales: Money;

}

export interface TopCustomer {

  customer_id: number;
  customer_name: string;
  total_invoices: number;
  total_sales: Money;

}

export interface LowStockProduct {

  product_id: number;
  product_name: string;
  stock_quantity: number;

}

export interface RecentInvoice {

  invoice_id: number;
  invoice_number: string;
  customer_name: string;
  invoice_date: string;
  grand_total: Money;
  payment_status: string;

}

export interface GstSummary {

  taxable_amount: Money;
  cgst_amount: Money;
  sgst_amount: Money;
  igst_amount: Money;
  total_gst: Money;
  grand_total: Money;

}