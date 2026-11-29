import React from 'react';
import { AgentProductItem, AgentLocation } from '../../../hooks/useInventoryAgent';

export type StockOperationType = 'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER';

export interface LocationResolutionResult {
  sourceId: string;
  destId: string;
}

export type LocationResolverFn = (
  locations: AgentLocation[],
  operation: StockOperationType,
  product?: AgentProductItem | null
) => LocationResolutionResult;

export interface StockOperationButtonProps {
  product?: AgentProductItem | null;
  freezeProduct?: boolean;
  enableProductSearch?: boolean;
  resolveDefaultLocations?: LocationResolverFn;
  onTrigger: (operation: StockOperationType, product?: AgentProductItem | null) => void;
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
  size?: 'sm' | 'md' | 'lg';
}

export interface LiveStockButtonProps {
  product?: AgentProductItem | null;
  freezeProduct?: boolean;
  onShowLiveStock: (product?: AgentProductItem | null) => void;
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
  size?: 'sm' | 'md' | 'lg';
}

export interface StockActionBarProps {
  product?: AgentProductItem | null;
  freezeProduct?: boolean;
  enableProductSearch?: boolean;
  resolveDefaultLocations?: LocationResolverFn;
  onTriggerOperation: (operation: StockOperationType, product?: AgentProductItem | null) => void;
  onShowLiveStock?: (product?: AgentProductItem | null) => void;
  showStockIn?: boolean;
  showStockOut?: boolean;
  showStockTransfer?: boolean;
  showLiveStock?: boolean;
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
  size?: 'sm' | 'md' | 'lg';
}

