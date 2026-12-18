export type GstMoney = number | string;

export interface GstCalculationRequest {

  unit_price: number;
  quantity: number;
  gst_percentage: number;
  place_of_supply_state_code: string;

}

export interface GstCalculationResponse {

  transaction_type: 'Intra-State' | 'Inter-State';

  supplier_state_code: string;
  place_of_supply_state_code: string;

  unit_price: GstMoney;
  quantity: number;
  gst_percentage: GstMoney;

  taxable_amount: GstMoney;

  cgst_percentage: GstMoney;
  sgst_percentage: GstMoney;
  igst_percentage: GstMoney;

  cgst_amount: GstMoney;
  sgst_amount: GstMoney;
  igst_amount: GstMoney;

  total_gst: GstMoney;
  grand_total: GstMoney;

}