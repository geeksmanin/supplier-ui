export interface Enquiry {
  id: number;
  enquiry_number: string;
  company_id: string;
  customer_id: string;
  enquiry_date: string;
  status: string;
  remarks?: string;
}

export interface EnquiryLine {
  product_id: string;
  variant_id?: string;
  quantity: number;
  uom?: string;
}
