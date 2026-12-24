export type ReportMoney = number | string;


export interface SalesReport {

  from_date: string;
  to_date: string;

  total_invoices: number;

  taxable_amount: ReportMoney;

  cgst_amount: ReportMoney;
  sgst_amount: ReportMoney;
  igst_amount: ReportMoney;

  total_gst: ReportMoney;
  total_sales: ReportMoney;

  paid_amount: ReportMoney;
  pending_amount: ReportMoney;
  partially_paid_amount: ReportMoney;

}


export interface CustomerReport {

  customer_id: number;
  customer_name: string;

  total_invoices: number;

  taxable_amount: ReportMoney;
  total_gst: ReportMoney;
  total_sales: ReportMoney;

}


export interface ProductReport {

  product_id: number;
  product_name: string;

  total_quantity: number;

  taxable_amount: ReportMoney;
  total_gst: ReportMoney;
  total_sales: ReportMoney;

}