import React from 'react';
import { AgentStockSettings, AgentLocation } from '../../hooks/useInventoryAgent';

export interface AgentChatMessage {
  id: string | number;
  type?: 'text' | 'stock_voucher' | 'stock_chat_comment' | string;
  content?: string;
  text?: string;
  sender_name?: string;
  sender_avatar?: string;
  user_avatar?: string;
  avatar_url?: string;
  isSelf?: boolean;
  sender_id?: string;
  timestamp?: string;
  created_at?: string;
  metadata?: any;
  // Direct voucher fields
  client_msg_id?: string;
  status?: 'pending' | 'confirmed' | 'failed' | string;
  voucher_number?: string;
  operation?: 'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER';
  variant_id?: string | number;
  item_name?: string;
  sku_code?: string;
  quantity?: number;
  unit_name?: string;
  batch_code?: string;
  running_balance?: number;
  reference_number?: string;
  location_id?: string;
  location_name?: string;
  destination_location_id?: string;
  destination_location_name?: string;
  narration?: string;
  media_url?: string;
  media_type?: string;
  photos?: string[];
  balance_photos?: string[];
  recorded_by?: string;
}

export interface AgentChatHeaderSearchControls {
  isSearchOpen: boolean;
  toggleSearch: () => void;
}

export interface AgentChatStreamProps {
  header: React.ReactNode | ((controls: AgentChatHeaderSearchControls) => React.ReactNode);
  messages: AgentChatMessage[];
  emptyState?: React.ReactNode;
  isLoading?: boolean;
  loadingText?: string;
  isProcessing?: boolean;
  processingText?: string;
  chatInput?: string;
  onChatInputChange?: (val: string) => void;
  onSendMessage?: (e: React.FormEvent) => void;
  chatPhotos?: string[];
  onPhotoUpload?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onCameraClick?: () => void;
  onRemovePhoto?: (idx: number) => void;
  inputPlaceholder?: string;
  onStockIn?: (product?: any) => void;
  onStockOut?: (product?: any) => void;
  onStockTransfer?: (product?: any) => void;
  onShowLiveStock?: (product?: any) => void;
  onOpenSettings?: () => void;
  agentSettings?: AgentStockSettings | null;
  locationsList?: AgentLocation[];
  onSaveSettings?: (settings: AgentStockSettings) => Promise<boolean>;
  onZoomPhoto?: (url: string, allPhotos?: string[], index?: number) => void;
  onOpenProductDrilldown?: (variantId: string | number, fallbackItemName?: string, fallbackSku?: string, fallbackUnit?: string) => void;
  onDismissEphemeral?: (id: string | number) => void;
  productsList?: any[];
  onSearchProducts?: (query: string) => Promise<any[]>;
  onFetchStockBreakdown?: (variantId: string) => Promise<any>;
  onExecuteMovement?: (payload: any) => Promise<any>;
  hideChatInput?: boolean;
  hideProductHeader?: boolean;
  selectedProduct?: any;
  onFetchLocations?: () => Promise<any>;
  resolveDefaultLocations?: (locations: any[], op: any, product?: any) => { sourceId: string; destId: string };
  onLoadOlderMessages?: () => Promise<void> | void;
  hasOlderMessages?: boolean;
  loadingOlderMessages?: boolean;
  onRetryMessage?: (msgId: string) => Promise<void> | void;
}
