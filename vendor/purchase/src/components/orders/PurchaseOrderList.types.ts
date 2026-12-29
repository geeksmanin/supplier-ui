export interface PurchaseOrder {
  id: string | number;
  purchase_order_number: string;
  supplier_name?: string;
  supplier_id?: number | string;
  order_date?: string;
  total_amount?: number;
  grand_total?: number;
  status: string;
}

export interface PurchaseOrderListMobileProps {
  data: PurchaseOrder[];
  loading: boolean;
  searchVal: string;
  setSearchVal: (val: string) => void;
  onRefreshData?: () => void;
  onOpenCreateModal: () => void;
  onDeletePO?: (id: string | number) => void;
}
