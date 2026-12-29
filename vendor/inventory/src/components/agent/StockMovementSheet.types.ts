import { AgentProductItem, AgentLocation, StockMovementPayload, StockBreakdownResponse } from '../../hooks/useInventoryAgent';
import type { useStockMovementForm } from '../../hooks/useStockMovementForm';

export interface StockMovementSheetProps {
  isOpen: boolean;
  onClose: () => void;
  initialOperation?: 'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER';
  initialProduct?: AgentProductItem | null;
  isProductLocked?: boolean;
  freezeProductSelection?: boolean;
  productsList?: AgentProductItem[];
  locationsList: AgentLocation[];
  onSearchProducts?: (query: string, locationId?: string) => Promise<AgentProductItem[]>;
  onFetchStockBreakdown?: (variantId: string) => Promise<StockBreakdownResponse | null>;
  onSubmit: (payload: StockMovementPayload) => Promise<{ success: boolean; error?: string }>;
  enableImageEditor?: boolean;
  enableDocumentViewer?: boolean;
}

export type StockMovementSheetViewProps = StockMovementSheetProps &
  ReturnType<typeof useStockMovementForm>;
