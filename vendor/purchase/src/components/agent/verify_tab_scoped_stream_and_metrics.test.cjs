const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('--- Verifying Tab-Scoped Metrics & Activity Stream (Issue #85) ---');

// 1. Verify usePurchaseAgent.ts timelineEvents filtering by activeTab
const hookFile = path.resolve(__dirname, '../../hooks/usePurchaseAgent.ts');
const hookCode = fs.readFileSync(hookFile, 'utf8');

assert.ok(
  hookCode.includes("activeTab === 'orders'") &&
  hookCode.includes("activeTab === 'invoices'"),
  'usePurchaseAgent.ts must scope timelineEvents by activeTab'
);

assert.ok(
  hookCode.includes('orders: normalizedOrders') &&
  hookCode.includes('invoices: normalizedInvoices'),
  'usePurchaseAgent.ts must expose orders and invoices arrays'
);

// 2. Verify PurchaseAgentView.desktop.tsx tab-scoped titles and metrics
const desktopViewFile = path.resolve(__dirname, './PurchaseAgentView.desktop.tsx');
const desktopViewCode = fs.readFileSync(desktopViewFile, 'utf8');

assert.ok(
  desktopViewCode.includes('Purchase Orders Pulse') &&
  desktopViewCode.includes('Purchase Invoices Pulse') &&
  desktopViewCode.includes('Procurement Pulse & Desk'),
  'PurchaseAgentView.desktop.tsx must render tab-specific header titles'
);

assert.ok(
  desktopViewCode.includes('pulseMetrics.ordersVolume') &&
  desktopViewCode.includes('pulseMetrics.invoicesVolume') &&
  desktopViewCode.includes('pulseMetrics.totalVolume'),
  'PurchaseAgentView.desktop.tsx must calculate and render tab-scoped volumes'
);

assert.ok(
  desktopViewCode.includes('Order Audit History') &&
  desktopViewCode.includes('Invoice Audit History') &&
  desktopViewCode.includes('Live Audit Activity Stream'),
  'PurchaseAgentView.desktop.tsx must render tab-scoped activity stream headings'
);

console.log('✅ Tab-scoped stream and metrics verification passed!');
