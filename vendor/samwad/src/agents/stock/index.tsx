import React from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { registerSamwadAgent } from '../registry';
import { SamwadAgent } from '../types';

import { StockTabContent } from '@geeksman/inventory';

export const stockAgentConfig: SamwadAgent = {
  id: 'agent-stock',
  slug: 'stock',
  name: 'Agent Stock • Live Activity Stream',
  type: 'workspace',
  description: 'Live 1.5 Lakhs catalogue stock balances, double-entry ledger history, and photo-verified Stock In / Stock Out operations.',
  subtitle: 'Live warehouse movements, remarks & instant vouchers',
  isVerified: true,
  isPinned: true,
  searchPlaceholder: 'Search catalogue variants or ask Stock Agent...',
  avatarBg: '#FFFFFF',
  avatarIcon: 'agent-stock',
  applications: ['samwad', 'staff'],
  tags: ['samwad', 'staff', 'operations', 'stock', 'inventory'],
  tabs: [
    {
      id: 'stock_workspace',
      label: 'STOCK & ACTIVITY WORKSPACE',
      component: ({ agentHeader, onPostMessage, onRetryMessage, messages, isLoading, onRefreshMessages, onLoadOlderMessages, hasOlderMessages, loadingOlderMessages }: any) => (
        <StockTabContent
          leftHeader={agentHeader}
          messages={messages || []}
          isLoading={isLoading}
          onOpenLedgerInChat={() => { }}
          onPostMovementToChat={onPostMessage}
          onRetryMessage={onRetryMessage}
          onRefreshMessages={onRefreshMessages}
          hideHeader={true}
          onLoadOlderMessages={onLoadOlderMessages}
          hasOlderMessages={hasOlderMessages}
          loadingOlderMessages={loadingOlderMessages}
        />
      ),
    },
  ],
  headerActions: [
    {
      id: 'toggle-compact-view',
      menuOnly: true,
      label: () => {
        const isCompact =
          typeof localStorage !== 'undefined' &&
          localStorage.getItem('agent_stock_compact_view') === 'true';
        return isCompact ? 'Detailed Cards View' : 'Compact Cards View';
      },
      icon: () => {
        const isCompact =
          typeof localStorage !== 'undefined' &&
          localStorage.getItem('agent_stock_compact_view') === 'true';
        return isCompact ? (
          <Maximize2 size={16} color="#008069" />
        ) : (
          <Minimize2 size={16} color="#008069" />
        );
      },
      action: () => {
        const isCompact =
          typeof localStorage !== 'undefined' &&
          localStorage.getItem('agent_stock_compact_view') === 'true';
        const next = !isCompact;
        try {
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('agent_stock_compact_view', String(next));
          }
        } catch {
          // Ignore storage quota errors
        }
        window.dispatchEvent(
          new CustomEvent('agent_stock_compact_view_changed', { detail: { isCompact: next } })
        );
      },
    },
  ],
  quickPrompts: [],
};

// Register agent automatically upon import
registerSamwadAgent(stockAgentConfig);
