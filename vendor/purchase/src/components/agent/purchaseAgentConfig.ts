import React from 'react';
import { PurchaseAgentView } from './PurchaseAgentView';

export const purchaseAgentDefinition = {
  id: 'purchase',
  name: 'Purchase Agent',
  handle: '@purchase',
  description: 'Smart procurement desk, fast voucher entry, activity timeline, and auto-stock inwarding',
  isVerified: true,
  isPinned: true,
  initialTabId: 'purchase_desk',
  tabs: [
    {
      id: 'purchase_desk',
      label: 'PROCUREMENT & DESK',
      order: 1,
      component: PurchaseAgentView,
    },
  ],
  quickPrompts: [],
};
