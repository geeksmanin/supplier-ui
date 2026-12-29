export interface CustomerContact {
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

export interface CustomerListDesktopProps {
  data: CustomerContact[];
  total: number;
  loading: boolean;
  currentPage: number;
  setCurrentPage: (p: number) => void;
  pageSize: number;
  setPageSize: (size: number) => void;
  searchVal: string;
  setSearchVal: (val: string) => void;
  onRefresh: () => void;
  handleOpenCreate: () => void;
  onExportAll?: () => Promise<CustomerContact[]>;
  onRowClick?: (row: CustomerContact) => void;
}
