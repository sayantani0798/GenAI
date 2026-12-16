export interface CustomerRequest {

  customer_name: string;
  email: string | null;
  phone: string | null;
  gstin: string | null;
  address: string | null;
  state_code: string;

}

export interface Customer extends CustomerRequest {

  customer_id: number;
  created_at: string;

}
