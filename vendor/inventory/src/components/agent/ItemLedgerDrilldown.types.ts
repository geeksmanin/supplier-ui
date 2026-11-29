import { AgentProductItem, AgentLedgerEntry, AgentBatchItem } from '../../hooks/useInventoryAgent';

export interface ItemLedgerDrilldownProps {
  product: AgentProductItem;
  activeTab?: 'all_entries' | 'batch_stock' | 'batch_entries';
  onSwitchTab?: (tab: 'all_entries' | 'batch_stock' | 'batch_entries') => void;
  selectedBatchCode?: string;
  onSelectBatch?: (batchCode: string) => void;
  ledgerEntries: AgentLedgerEntry[];
  loadingLedger: boolean;
  batches?: AgentBatchItem[];
  loadingBatches?: boolean;
  onClose: () => void;
  onOpenInChat?: (variantId: string | number, voucherRef?: string) => void;
  onRecordAction?: (operation: 'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER', product: AgentProductItem) => void;
  onShowLiveStock?: (product: AgentProductItem) => void;
  messages?: any[];
  onPostMovementToChat?: (content: string, metadata?: any) => Promise<void>;
  productsList?: AgentProductItem[];
  locationsList?: any[];
  onSearchProducts?: (query: string) => Promise<any[]>;
  onFetchStockBreakdown?: (variantId: string) => Promise<any>;
  onExecuteMovement?: (payload: any) => Promise<any>;
  onDismissEphemeral?: (id: string) => void;
  agentSettings?: any;
}
