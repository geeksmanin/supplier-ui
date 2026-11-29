const fs = require('fs');
const path = require('path');
const assert = require('assert');

const usePurchaseAgentFile = path.resolve(__dirname, '../../hooks/usePurchaseAgent.ts');
const quickCardMobileFile = path.resolve(__dirname, './QuickPurchaseCard.mobile.tsx');
const quickCardDesktopFile = path.resolve(__dirname, './QuickPurchaseCard.desktop.tsx');
const quickFormHookFile = path.resolve(__dirname, '../../hooks/useQuickPurchaseDeskForm.ts');

const usePurchaseAgentCode = fs.readFileSync(usePurchaseAgentFile, 'utf8');
const quickCardMobileCode = fs.readFileSync(quickCardMobileFile, 'utf8');
const quickCardDesktopCode = fs.readFileSync(quickCardDesktopFile, 'utf8');
const quickFormHookCode = fs.readFileSync(quickFormHookFile, 'utf8');

console.log('--- Verifying Purchase Hooks & Endpoints ---');

// 1. Must use canonical Go backend endpoint /purchaseinvoices via usePurchaseInvoices hook (no hyphen)
assert.ok(
  !usePurchaseAgentCode.includes("'/purchase-invoices'"),
  'usePurchaseAgent.ts must NOT use /purchase-invoices (with hyphen)'
);
assert.ok(
  usePurchaseAgentCode.includes('usePurchaseInvoices'),
  'usePurchaseAgent.ts must consume canonical usePurchaseInvoices hook'
);

// 2. createQuickInvoice must not post to /purchase-invoices directly
assert.ok(
  !usePurchaseAgentCode.includes("post('/purchase-invoices'"),
  'createQuickInvoice must NOT post to /purchase-invoices'
);

// 3. QuickPurchaseCard (Mobile & Desktop) must configure OrganisationSelect with baseFilter
assert.ok(
  quickCardMobileCode.includes("baseFilter={{ organisationType: 'supplier'") ||
  quickCardMobileCode.includes('baseFilter={'),
  'QuickPurchaseCard.mobile.tsx must configure baseFilter for OrganisationSelect'
);
assert.ok(
  quickCardDesktopCode.includes("baseFilter={{ organisationType: 'supplier'") ||
  quickCardDesktopCode.includes('baseFilter={'),
  'QuickPurchaseCard.desktop.tsx must configure baseFilter for OrganisationSelect'
);

// 4. QuickPurchaseCard must properly handle OrganisationSelect (val, org) signature
assert.ok(
  !quickCardMobileCode.includes('setSelectedSupplier({\n                    value: String(org.id)'),
  'QuickPurchaseCard.mobile.tsx must not map val to org.id directly'
);
assert.ok(
  !quickCardDesktopCode.includes('setSelectedSupplier({\n                    value: String(org.id)'),
  'QuickPurchaseCard.desktop.tsx must not map val to org.id directly'
);

console.log('✅ All purchase hooks and endpoint checks passed!');

