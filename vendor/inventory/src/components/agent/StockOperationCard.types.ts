import type { useStockOperationCard } from '../../hooks/useStockOperationCard';
import { AgentProductItem, StockMovementPayload } from '../../hooks/useInventoryAgent';

export interface StockOperationCardProps {
  initialOperation?: 'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER';
  initialProduct?: AgentProductItem | null;
  productsList?: AgentProductItem[];
  locationsList?: any[];
  agentSettings?: any;
  isProductLocked?: boolean;
  freezeProductSelection?: boolean;
  isPhotoMandatory?: boolean;
  isBalancePhotoMandatory?: boolean;
  isReferenceMandatory?: boolean;
  isNarrationMandatory?: boolean;
  isOnlyDefaultLocationAllowed?: boolean;
  onlyDefaultLocationAllowed?: boolean;
  resolveDefaultLocations?: (
    locations: any[],
    op: 'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER',
    product?: AgentProductItem | null
  ) => { sourceId: string; destId: string };
  onFetchLocations?: () => Promise<any>;
  onSearchProducts?: (query: string) => Promise<AgentProductItem[]>;
  onFetchStockBreakdown?: (variantId: string) => Promise<any>;
  onSubmit: (payload: StockMovementPayload) => Promise<any>;
  onClose: () => void;
  onZoomPhoto?: (url: string) => void;
}

export type StockOperationCardViewProps = StockOperationCardProps & ReturnType<typeof useStockOperationCard>;

