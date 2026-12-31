import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { OrdersDesktop } from './Orders.desktop';
import { OrdersMobile } from './Orders.mobile';
import { useCustomerOrdersPage } from './useCustomerOrdersPage';

export interface OrderLine {
  id: string;
  product_name_snapshot: string;
  quantity: number;
  unit_price: number;
  line_total: number;
}

export interface Order {
  id: string;
  order_number: string;
  order_date: string;
  total_amount: number;
  status: 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'CONFIRMED' | 'PARTIALLY_FULFILLED' | 'FULFILLED' | 'CANCELLED' | 'CLOSED';
}

export interface TimelineEvent {
  id: string;
  actor_name: string;
  action: string;
  created_at: string;
  remark?: string;
}

export interface OrdersProps {
  orders: Order[];
  loading: boolean;
  error: string | null;
  search: string;
  setSearch: (val: string) => void;
  selectedOrder: Order | null;
  setSelectedOrder: (order: Order | null) => void;
  orderLines: OrderLine[];
  timeline: TimelineEvent[];
  loadingDetail: boolean;
  fetchOrderDetail: (order: Order) => Promise<void>;
  draftCart: any[];
  resolvedDraftLines: any[];
  loadingDraft: boolean;
  showDraftDetail: boolean;
  setShowDraftDetail: (val: boolean) => void;
  updateDraftQty: (productId: string, qty: number) => void;
  removeDraftItem: (productId: string) => void;
  submitDraftOrder: (remarks?: string) => Promise<void>;
  fetchOrders: () => Promise<void>;
}

export const Orders: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const props = useCustomerOrdersPage();

  return isDesktop ? <OrdersDesktop {...props} /> : <OrdersMobile {...props} />;
};
