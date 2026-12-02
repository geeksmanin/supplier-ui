const fs = require('fs');
const path = require('path');
const assert = require('assert');

const purchaseIndexFile = path.resolve(__dirname, '../../index.ts');
const purchaseIndexCode = fs.readFileSync(purchaseIndexFile, 'utf8');

console.log('--- Verifying Purchase Agent & Separated Module Exports ---');

// 1. purchase-ui must export both PurchaseOrderAgentView and PurchaseInvoiceAgentView
assert.ok(
  purchaseIndexCode.includes('PurchaseOrderAgentView'),
  'purchase-ui/src/index.ts must export PurchaseOrderAgentView'
);
assert.ok(
  purchaseIndexCode.includes('PurchaseInvoiceAgentView'),
  'purchase-ui/src/index.ts must export PurchaseInvoiceAgentView'
);
assert.ok(
  purchaseIndexCode.includes('PurchaseAgentView'),
  'purchase-ui/src/index.ts must export PurchaseAgentView'
);

// 2. Specialized WhatsApp mobile cards
assert.ok(
  purchaseIndexCode.includes('PurchaseDocCardMobile'),
  'purchase-ui/src/index.ts must export PurchaseDocCardMobile'
);
assert.ok(
  purchaseIndexCode.includes('PurchaseOrderDocCardMobile'),
  'purchase-ui/src/index.ts must export PurchaseOrderDocCardMobile'
);
assert.ok(
  purchaseIndexCode.includes('PurchaseInvoiceDocCardMobile'),
  'purchase-ui/src/index.ts must export PurchaseInvoiceDocCardMobile'
);

// 3. Fast Voucher Entry Cards
assert.ok(
  purchaseIndexCode.includes('QuickPurchaseOrderCard'),
  'purchase-ui/src/index.ts must export QuickPurchaseOrderCard'
);
assert.ok(
  purchaseIndexCode.includes('QuickPurchaseInvoiceCard'),
  'purchase-ui/src/index.ts must export QuickPurchaseInvoiceCard'
);

// 4. Canonical Hooks
assert.ok(
  purchaseIndexCode.includes('usePurchaseOrders'),
  'purchase-ui/src/index.ts must export usePurchaseOrders'
);
assert.ok(
  purchaseIndexCode.includes('usePurchaseInvoices'),
  'purchase-ui/src/index.ts must export usePurchaseInvoices'
);
assert.ok(
  purchaseIndexCode.includes('usePurchaseAgent'),
  'purchase-ui/src/index.ts must export usePurchaseAgent'
);

// 5. Separate Orders, Invoices, and Settings directories
const ordersDir = path.resolve(__dirname, 'orders');
const invoicesDir = path.resolve(__dirname, 'invoices');
const settingsDir = path.resolve(__dirname, 'settings');
assert.ok(fs.existsSync(path.join(ordersDir, 'PurchaseOrderAgentView.tsx')), 'orders directory must contain PurchaseOrderAgentView.tsx');
assert.ok(fs.existsSync(path.join(invoicesDir, 'PurchaseInvoiceAgentView.tsx')), 'invoices directory must contain PurchaseInvoiceAgentView.tsx');
assert.ok(fs.existsSync(path.join(settingsDir, 'PurchaseAgentSettingsDrawer.tsx')), 'settings directory must contain PurchaseAgentSettingsDrawer.tsx');

console.log('✅ Purchase agent exports & separated module verification passed!');
