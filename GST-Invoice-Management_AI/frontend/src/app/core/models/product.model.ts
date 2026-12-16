export interface ProductRequest {

  product_name: string;
  description: string | null;
  hsn_code: string | null;
  price: number;
  gst_percentage: number;
  stock_quantity: number;

}

export interface Product {

  product_id: number;
  product_name: string;
  description: string | null;
  hsn_code: string | null;
  price: number | string;
  gst_percentage: number | string;
  stock_quantity: number;
  created_at: string;

}