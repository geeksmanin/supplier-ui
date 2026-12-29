export const QC_TYPE_PASS = 'pass' as const;

export type InventoryOrderStatus = 'pending_approval' | 'approved' | 'cancelled';
export type NullableString = string | { String: string; Valid: boolean } | null;
export type NullableInt = number | { Int64: number; Valid: boolean } | null;
export type NullableTime = string | { Time: string; Valid: boolean } | null;

export interface InventoryOrderItem {
  id: number;
  inventory_order_id: number;
  variant_id: string;
  sku_code: string;
  batch_id: NullableInt;
  location_id: string;
  qc_type: 'pass' | 'fail';
  quantity: number;
}

export interface InventoryOrder {
  id: number;
  order_number: string;
  customer_name: string;
  customer_phone: NullableString;
  customer_email: NullableString;
  customer_address: NullableString;
  status: InventoryOrderStatus;
  total_quantity: number;
  created_at?: NullableTime;
  created_by?: NullableString;
  items?: InventoryOrderItem[];
}

export interface InventoryOrderListViewProps {
  performingAction: boolean;
  handleApproveOrder: (orderId: number) => void;
  handleCancelOrder: (orderId: number) => void;
  data: InventoryOrder[];
  total: number;
  loading: boolean;
  searchVal: string;
  setSearchVal: (val: string) => void;
  statusFilter: string;
  setStatusFilter: (val: string) => void;
  currentPage: number;
  setCurrentPage: (val: number) => void;
  pageSize: number;
  setPageSize: (val: number) => void;
  fetchData: () => void;
  openOrderDetail: (order: InventoryOrder) => void;
  onCreateOrder: () => void;
  showSidebar: boolean;
  closeSidebar: () => void;
  activeOrder: InventoryOrder | null;
  loadingDetail: boolean;
  resolveLocLabel: (val: string) => string;
  resolveBatchName: (variantId: string, batchId: NullableInt) => string;
  formatNullableString: (val: NullableString) => string;
  formatNullableTime: (val: NullableTime | undefined) => string;
  isDesktop: boolean;
  attachmentUrls: string[];
  handleAttachmentChange: (urls: string[]) => void | Promise<void>;
  syncingAttachments: boolean;
}
