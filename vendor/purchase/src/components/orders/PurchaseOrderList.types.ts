import type { DirectReceiveItemLine } from '../DirectReceiveModal';

export interface PurchaseOrder {
  id: string | number;
  purchase_order_number: string;
  company_id?: number;
  branch_id?: number;
  supplier_id?: number | string;
  supplier_name?: string;
  order_date?: string;
  created_at?: string;
  total_amount?: number;
  grand_total?: number;
  status: string;
}

export interface SelectedPOForReceive {
  poId: string | number;
  poNumber: string;
  supplierId?: string | number;
  supplierName?: string;
  items: DirectReceiveItemLine[];
}

export interface PurchaseOrderListViewProps {
  data: PurchaseOrder[];
  total: number;
  loading: boolean;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  pageSize: number;
  setPageSize: (size: number) => void;
  searchVal: string;
  setSearchVal: (val: string) => void;
  columnFilters: Record<string, string>;
  setColumnFilters: (filters: Record<string, string>) => void;
  isMaxxEnabled: boolean;
  selectedPOForReceive: SelectedPOForReceive | null;
  onCloseDirectReceive: () => void;
  onOpenDirectReceive: (row: PurchaseOrder) => void;
  onNavigate: (path: string) => void;
  onRefreshData: () => void;
  onOpenCreateModal: () => void;
  onDeletePO: (id: string | number) => void;
  onExportAll: () => Promise<any[]>;
}
