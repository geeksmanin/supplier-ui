import type React from 'react';

export interface StockTabContentProps {
  leftHeader?: React.ReactNode;
  onOpenLedgerInChat?: (variantId?: string | number, voucherRef?: string) => void;
  onPostMovementToChat?: (content: string, metadata?: any) => Promise<void>;
  messages?: any[];
  isLoading?: boolean;
  initialFeedOpen?: boolean;
  onRefreshMessages?: () => Promise<void> | void;
  hideHeader?: boolean;
  onLoadOlderMessages?: () => Promise<void> | void;
  hasOlderMessages?: boolean;
  loadingOlderMessages?: boolean;
  onRetryMessage?: (msgId: string) => Promise<void> | void;
}

