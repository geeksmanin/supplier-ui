import React from 'react';
import { OrderLineItem } from './WhatsAppOrderCard.types';
import { GroupMemberItem } from './WhatsAppGroupInfo.types';

export interface WhatsAppOrderInfoProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: string;
  orderCode: string;
  customerName: string;
  status: 'pending' | 'picking' | 'packed' | 'dispatched' | string;
  totalAmount?: number | string;
  currency?: string;
  orderDate?: string;
  expectedDeliveryDate?: string;
  shippingAddress?: string;
  billingAddress?: string;
  paymentStatus?: string;
  fulfillmentStatus?: string;
  items: OrderLineItem[];
  participants: GroupMemberItem[];
  currentUserId?: string;
  onUpdatePackedQty?: (itemId: string, newQty: number) => void;
  onMarkPacked?: () => void;
  onAttachPhoto?: () => void;
  onSelectParticipant?: (participant: GroupMemberItem) => void;
}
