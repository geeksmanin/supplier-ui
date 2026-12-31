# Samwad Pluggable Agent Architecture & Configuration Specification

## 1. Overview & Core Philosophy
Samwad is an enterprise WhatsApp-first operational communication application. An **Agent** in Samwad acts like Meta AI in consumer WhatsApp, but is customized for operational ERP tasks.

An Agent is a specialized, verified conversational entity that:
1. Appears in the conversation list with a **Verified Blue Tick** badge (`VerifiedBlueTick`).
2. Provides a Meta-AI style iridescent launcher in the top search bar.
3. Renders a universal **Two-Tab WhatsApp Room Container** (`[ CHAT ]` and a dynamic domain tab, e.g., `[ STOCK & LEDGER ]`).
4. Binds domain UI components imported from specialized frontend packages (such as `@geeksman/inventory`) without leaking Samwad chat internals into those domain packages.
5. Captures real ERP transactional operations (e.g., Stock In, Stock Out) and links them bi-directionally to chat messages via **structured message metadata**.

---

## 2. Pluggable Agent TypeScript Contract

```typescript
export interface SamwadAgentContext {
  agentId: string;
  tenantCode: string;
  businessCode?: string;
  userEmail: string;
  currentUserId: string;
  navigate: (path: string) => void;
  showToast: (msg: string, type?: 'info' | 'success' | 'error') => void;
  activeLocationId?: string;
  setActiveLocationId?: (id: string) => void;
  openDrawer?: (drawerId: string, payload?: any) => void;
}

export interface SamwadAgentTabProps {
  agent: SamwadAgent;
  context: SamwadAgentContext;
  onNavigateToTab: (tabId: string) => void;
  onPostMessage: (content: string, metadata?: any) => Promise<void>;
}

export interface SamwadAgentTab {
  id: string; // e.g. 'chat', 'stock_ledger'
  label: string; // e.g. 'CHAT', 'STOCK & LEDGER'
  icon?: React.ReactNode;
  component: React.ComponentType<SamwadAgentTabProps>;
  badgeCount?: number;
}

export interface SamwadAgentAction {
  id: string;
  label: string;
  icon?: React.ReactNode;
  action: (context: SamwadAgentContext) => void | Promise<void>;
  variant?: 'default' | 'danger' | 'primary';
}

export interface SamwadAgentQuickPrompt {
  id: string;
  label: string;
  prompt: string;
  icon?: React.ReactNode;
  autoSend?: boolean;
}

export interface SamwadAgent {
  id: string; // Unique channel ID, e.g. 'agent-stock'
  slug: string; // URL slug, e.g. 'stock'
  name: string; // Display name, e.g. 'Agent Stock'
  description: string;
  subtitle?: string; // Subtitle e.g. 'Verified Stock & Ledger Assistant'
  avatarIcon?: React.ReactNode; // Minimalist Apple HIG translucent squircle with glyph
  avatarBg?: string; // Background color/accent e.g. 'rgba(0, 122, 255, 0.12)'
  isVerified: boolean; // Renders official Blue Tick badge
  isPinned: boolean; // Pinned to top of conversations list
  searchTriggerKeyword?: string; // Search shortcut keyword e.g. 'stock'
  searchPlaceholder?: string; // Placeholder e.g. 'Ask Stock Agent or Search...'

  // Dynamic Tabs inside the Room
  tabs: SamwadAgentTab[];

  // Header Actions (Right 3-dot or toolbar menu)
  headerActions?: SamwadAgentAction[];

  // Interactive Prompt Chips in Chat Tab
  quickPrompts?: SamwadAgentQuickPrompt[];

  // Custom Message Card Renderer
  customMessageCardRenderer?: (msg: any, helpers: { onNavigateToLedger: (voucherNo: string) => void }) => React.ReactNode | null;

  // Custom Open Handler (optional)
  onOpen?: (navigate: (path: string) => void) => void;
}
```

---

## 3. Stock Agent Specification (`StockAgentConfig`)

Exported from `@geeksman/inventory` and imported by `samwad-ui`:

```typescript
export const stockAgentConfig: SamwadAgent = {
  id: 'agent-stock',
  slug: 'stock',
  name: 'Agent Stock',
  description: 'Instant live stock balance, ledger statements, batch breakdowns, and stock movement logging.',
  subtitle: 'Live Stock & Ledger Assistant',
  isVerified: true,
  isPinned: true,
  searchPlaceholder: 'Ask Stock Agent or Search...',
  avatarBg: 'rgba(0, 122, 255, 0.12)',
  tabs: [
    {
      id: 'chat',
      label: 'CHAT',
      component: StockChatTabContent, // Conversational assistant with prompt chips & cards
    },
    {
      id: 'stock_ledger',
      label: 'STOCK & LEDGER',
      component: StockLedgerTabContent, // From @geeksman/inventory (Product List, Drill-down, Batches)
    },
  ],
  headerActions: [
    {
      id: 'switch_location',
      label: 'Filter Warehouse / Location',
      action: (ctx) => ctx.openDrawer('warehouse_switcher'),
    },
    {
      id: 'filter_toggles',
      label: 'Stock Filter Toggles (Low / Out / Expiring)',
      action: (ctx) => ctx.openDrawer('stock_filters'),
    },
    {
      id: 'quick_voucher',
      label: '⚡ Quick Stock In / Out (Voucher)',
      action: (ctx) => ctx.openDrawer('quick_voucher_modal'),
    },
  ],
  quickPrompts: [
    { id: 'check_stock', label: '📦 Check item stock', prompt: 'Check live stock balance for ' },
    { id: 'low_stock', label: '⚠️ Show low stock items', prompt: 'List all items below reorder level' },
    { id: 'expiring', label: '⏳ Expiring batches', prompt: 'Show batches expiring in next 30 days' },
    { id: 'summary', label: '📊 Consolidated summary', prompt: 'Show consolidated warehouse stock summary' },
  ],
};
```

---

## 4. Real Ledger Operations & Message Metadata Protocol

When a Stock In or Stock Out voucher is posted (`POST /inventory/vouchers`), the operation is saved to the double-entry stock ledger, and a structured message is posted to the Agent Stock thread:

```typescript
export interface StockVoucherMessageMetadata {
  type: 'stock_voucher';
  voucher_id: number;
  voucher_number: string;
  action: 'STOCK_IN' | 'STOCK_OUT' | 'TRANSFER';
  variant_id: string | number;
  variant_name: string;
  sku_code: string;
  quantity: number;
  batch_code: string;
  expiry_date?: string;
  location_id: string;
  location_name: string;
  previous_balance: number;
  new_balance: number;
  narration?: string;
  photo_urls?: string[];
  posted_by: {
    user_id: string;
    user_name: string;
  };
}
```

### Bi-directional Linkage:
1. **Chat ➔ Ledger**: The chat card renders `[ 📄 View in Ledger ]`. Clicking it passes `voucher_number`, switches to the `STOCK & LEDGER` tab, opens `ItemLedgerDrilldown`, and highlights the matching voucher row.
2. **Ledger ➔ Chat**: The ledger row checks if a chat message exists with `metadata.voucher_number == row.voucher_number`. If so, it renders:
   - 📷 **Photos Pill**: Clicking opens the full-screen WhatsApp photo Lightbox.
   - 💬 **Chat Jump**: Clicking navigates to the chat tab at the exact message.

