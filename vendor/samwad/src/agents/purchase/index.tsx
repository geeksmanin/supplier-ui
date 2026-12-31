import React from 'react';
import { PurchaseOrder3DIcon, Invoices3DIcon } from '@geeksman/core-ui';
import { registerSamwadAgent } from '../registry';
import { SamwadAgent } from '../types';
import { 
  PurchaseAgentView,
  PurchaseOrderAgentView, 
  PurchaseInvoiceAgentView 
} from '@geeksman/purchase';

// 1. Unified Procurement Desk (Agent Stock Layout Parity - Issue #85)
export const purchaseAgentConfig: SamwadAgent = {
  id: 'agent-purchase',
  slug: 'purchase',
  name: 'Purchase • Procurement Desk',
  type: 'workspace',
  description: 'Document-centric desk for Purchase Orders & Invoices, fast voucher entry, companion timeline, and auto-stock inwarding.',
  subtitle: 'Live orders, supplier bills & instant vouchers',
  isVerified: true,
  isPinned: true,
  searchPlaceholder: 'Search purchase orders, bills or suppliers...',
  avatarIcon: <PurchaseOrder3DIcon size={30} />,
  avatarBg: '#FFFFFF',
  applications: ['samwad', 'staff'],
  tags: ['samwad', 'staff', 'operations', 'purchase', 'procurement', 'orders', 'invoices'],
  tabs: [
    {
      id: 'purchase_workspace',
      label: 'PROCUREMENT WORKSPACE',
      component: () => (
        <PurchaseAgentView hideHeader={true} />
      ),
    },
  ],
  headerActions: [],
  quickPrompts: [],
};

// 2. Dedicated Purchase Order Agent
export const purchaseOrderAgentConfig: SamwadAgent = {
  id: 'agent-purchase-order',
  slug: 'purchase-order',
  name: 'Purchase Orders • Procurement Desk',
  type: 'workspace',
  description: 'Procurement pipeline, supplier orders, fast PO creation, and double-entry stock inwarding.',
  subtitle: 'Supplier purchase orders & warehouse intakes',
  isVerified: true,
  isPinned: true,
  searchPlaceholder: 'Search purchase orders, suppliers or PO#...',
  avatarIcon: <PurchaseOrder3DIcon size={30} />,
  avatarBg: '#FFFFFF',
  applications: ['samwad', 'staff'],
  tags: ['samwad', 'staff', 'operations', 'purchase', 'procurement', 'orders'],
  tabs: [
    {
      id: 'purchase_orders_tab',
      label: 'PURCHASE ORDERS',
      component: () => (
        <PurchaseOrderAgentView hideHeader={true} />
      ),
    },
  ],
  headerActions: [],
  quickPrompts: [],
};

// 3. Dedicated Purchase Invoice Agent
export const purchaseInvoiceAgentConfig: SamwadAgent = {
  id: 'agent-purchase-invoice',
  slug: 'purchase-invoice',
  name: 'Purchase Invoices • Supplier Bills',
  type: 'workspace',
  description: 'Supplier bills, intake vouchers, trade commitments, and financial obligations.',
  subtitle: 'Supplier bills, taxes & voucher intake',
  isVerified: true,
  isPinned: true,
  searchPlaceholder: 'Search bills, vendor invoices or suppliers...',
  avatarIcon: <Invoices3DIcon size={30} />,
  avatarBg: '#FFFFFF',
  applications: ['samwad', 'staff'],
  tags: ['samwad', 'staff', 'operations', 'purchase', 'invoices', 'bills'],
  tabs: [
    {
      id: 'purchase_invoices_tab',
      label: 'PURCHASE INVOICES',
      component: () => (
        <PurchaseInvoiceAgentView hideHeader={true} />
      ),
    },
  ],
  headerActions: [],
  quickPrompts: [],
};

// Register unified procurement desk automatically upon import
// (Separate Order and Invoice chats removed per user request in favor of unified desk)
registerSamwadAgent(purchaseAgentConfig);
