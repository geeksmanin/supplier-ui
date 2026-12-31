export interface CustomerContactItem {
  id: string;
  code: string;
  display_name: string;
  legal_name: string | null;
  email: string | null;
  phone: string | null;
  mobile: string | null;
  status: string;
  customer_profile?: {
    credit_limit: number;
    payment_terms: string | null;
    tax_exempt: boolean;
  } | null;
}

export interface CustomerListMobileProps {
  data: CustomerContactItem[];
  loading: boolean;
  searchVal: string;
  setSearchVal: (val: string) => void;
  handleOpenCreate: () => void;
}
