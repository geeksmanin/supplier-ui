import React from 'react';

export interface SalesMessage {
  id: string;
  sender_type: 'agent' | 'user' | 'system';
  sender_name: string;
  body: string;
  created_at: string;
  card_data?: any;
}

export interface SalesChatTabProps {
  context?: any;
  onNavigateToTab: (tabId: string) => void;
  openCartTrigger?: number;
}

export interface SalesQuickAction {
  id: string;
  label: string;
  onClick: () => void;
}

export interface SalesChatTabViewProps {
  context?: any;
  messages: SalesMessage[];
  inputText: string;
  onInputChange: (val: string) => void;
  loading: boolean;
  onSend: (customText?: string) => void;
  onNavigateToTab: (tabId: string) => void;
  onAddProductCard: (product: any) => void;
  onOrderPlaced: (orderNumber: string, totalAmount: number) => void;
  quickActions: SalesQuickAction[];
  onShowQuickActions: () => void;
  messagesEndRef: React.RefObject<HTMLDivElement>;
}
