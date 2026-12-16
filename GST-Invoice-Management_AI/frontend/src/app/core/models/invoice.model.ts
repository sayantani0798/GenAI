export type InvoiceMoney = number | string;

export type PaymentStatus =
  'Pending' | 'Paid' | 'Partially Paid';

export interface InvoiceItemRequest {

  product_id: number;
  quantity: number;

}

export interface InvoiceRequest {

  customer_id: number;
  place_of_supply_state_code: string;
  items: InvoiceItemRequest[];

}

export interface InvoiceItem {

  product_id: number;
  product_name: string;
  hsn_code: string | null;
  quantity: number;

  unit_price: InvoiceMoney;
  gst_percentage: InvoiceMoney;

  taxable_amount: InvoiceMoney;

  cgst_amount: InvoiceMoney;
  sgst_amount: InvoiceMoney;
  igst_amount: InvoiceMoney;

  total_gst: InvoiceMoney;
  line_total: InvoiceMoney;

}

export interface InvoicePreview {

  customer_id: number;

  supplier_state_code: string;
  place_of_supply_state_code: string;

  taxable_amount: InvoiceMoney;

  cgst_amount: InvoiceMoney;
  sgst_amount: InvoiceMoney;
  igst_amount: InvoiceMoney;

  total_gst: InvoiceMoney;
  grand_total: InvoiceMoney;

  items: InvoiceItem[];

}

export interface Invoice extends InvoicePreview {

  invoice_id: number;
  invoice_number: string;
  invoice_date: string;
  payment_status: PaymentStatus;
  created_at: string;

}

export interface PaymentStatusRequest {

  payment_status: PaymentStatus;

}