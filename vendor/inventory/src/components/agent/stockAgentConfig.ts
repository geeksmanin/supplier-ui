import React from 'react';
import { StockTabContent } from './StockTabContent';

export const stockAgentDefinition = {
  id: 'stock',
  name: 'Agent Stock',
  handle: '@stock',
  description: 'Inventory, Batch Stock & Double-Entry Ledger Assistant',
  isVerified: true,
  isPinned: true,
  initialTabId: 'stock_ledger',
  tabs: [
    {
      id: 'chat',
      label: 'CHAT',
      order: 1,
    },
    {
      id: 'stock_ledger',
      label: 'STOCK & LEDGER',
      order: 2,
      component: StockTabContent,
    },
  ],
  quickPrompts: [],
};
