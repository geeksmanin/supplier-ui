import React from 'react';

export interface EphemeralLiveStockProduct {
  variant_id: string | number;
  variant_name?: string;
  item_name?: string;
  sku_code?: string;
  unit?: string;
  base_unit?: string;
  unit_name?: string;
  available_quantity?: number;
  is_variant?: boolean;
  variants?: any[];
}

export interface VariantStockItem {
  variant_id: string | number;
  variant_name: string;
  sku_code?: string;
  storage: number;
  total_stock: number;
  unit?: string;
}

export interface EphemeralLiveStockBreakdown {
  storage?: number;
  gate_entry?: number;
  qc_quarantine?: number;
  reserved?: number;
  damaged?: number;
  total_stock?: number;
  variant_breakdowns?: VariantStockItem[];
}

export interface EphemeralLiveStockCardProps {
  product?: EphemeralLiveStockProduct | null;
  breakdown?: EphemeralLiveStockBreakdown | null;
  isLoading?: boolean;
  timestamp?: string | number | Date;
  onDismiss?: () => void;
  onStockIn?: (product: EphemeralLiveStockProduct) => void;
  onStockOut?: (product: EphemeralLiveStockProduct) => void;
  onStockTransfer?: (product: EphemeralLiveStockProduct) => void;
  onSelectProduct?: (product: EphemeralLiveStockProduct) => void;
  productsList?: any[];
  onSearchProducts?: (query: string) => Promise<any[]>;
  onFetchStockBreakdown?: (variantId: string) => Promise<any>;
}

export interface EphemeralLiveStockViewProps extends EphemeralLiveStockCardProps {
  selectedProd: EphemeralLiveStockProduct | null;
  internalBreakdown: EphemeralLiveStockBreakdown | null;
  internalLoading: boolean;
  isLive: boolean;
  isRefreshing: boolean;
  unit: string;
  itemName: string;
  sku: string;
  storageQty: number;
  gateQty: number;
  qcQty: number;
  reservedQty: number;
  damagedQty: number;
  totalQty: number;
  handleRefresh: () => void;
  handleProductSelect: (item: any) => void;
  handleClearSelectedProduct: () => void;
}
