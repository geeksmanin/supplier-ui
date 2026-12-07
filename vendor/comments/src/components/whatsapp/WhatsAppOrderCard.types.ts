import React from 'react';

export interface OrderLineItem {
  id: string;
  productName: string;
  sku?: string;
  orderedQty: number;
  packedQty: number;
  uom?: string;
}

export interface WhatsAppOrderCardProps {
  orderId: string;
  customerName: string;
  orderDate?: string;
  status: 'pending' | 'picking' | 'packed' | 'dispatched';
  items: OrderLineItem[];
  onUpdatePackedQty?: (itemId: string, newQty: number) => void;
  onMarkPacked?: () => void;
  onAttachPhoto?: () => void;
}
