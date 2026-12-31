export interface TreeNodeData {
  id: string;
  name: string;
  parent_id?: string;
  balance: number;
  children?: TreeNodeData[];
}

export interface StockLedgerEntry {
  id: number;
  transaction_date: string;
  voucher_type: string;
  voucher_number?: string;
  variant_id: string;
  variant_name?: string;
  entry_type: 'DEBIT' | 'CREDIT';
  qty: number;
  unit: string;
  running_balance: number;
  narration?: string;
}

export interface Location360ViewProps {
  id: string;
  loading: boolean;
  treeData: TreeNodeData | null;
  locationInfo: any;
  activeTab: 'hierarchy' | 'ledger';
  handleTabChange: (tab: 'hierarchy' | 'ledger') => void;
  ledgerEntries: StockLedgerEntry[];
  ledgerLoading: boolean;
  expandedNodes: Record<string, boolean>;
  toggleExpand: (nodeId: string) => void;
  onRefresh: () => void;
  onBack: () => void;
}
