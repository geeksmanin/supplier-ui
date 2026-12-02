import React from 'react';
import { AgentProductItem, StockBreakdownResponse } from '../../hooks/useInventoryAgent';

export interface LiveStockBreakdownModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: AgentProductItem | null;
  breakdown: StockBreakdownResponse | null;
  isLoading?: boolean;
  onRefresh?: () => void;
  onStockIn?: (product: AgentProductItem) => void;
  onStockOut?: (product: AgentProductItem) => void;
  onStockTransfer?: (product: AgentProductItem) => void;
}

export interface StockAreaItem {
  id: string;
  title: string;
  description: string;
  quantity: number;
  color: string;
  bg: string;
  border: string;
  icon: React.ReactNode;
  batches?: Array<{
    batch_code: string;
    batch_id?: number | string;
    quantity: number;
  }>;
  childLocations?: Array<{
    location_id: string;
    location_name: string;
    role: string;
    balance: number;
    batches?: Array<{
      batch_code: string;
      batch_id?: number | string;
      quantity: number;
    }>;
  }>;
}

