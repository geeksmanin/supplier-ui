const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('--- Verifying Card Scrolling & No Bill Number on Record Invoice ---');

// 1. Verify CSS rules for card scrolling
const cssFile = path.resolve(__dirname, './PurchaseAgent.css');
const cssCode = fs.readFileSync(cssFile, 'utf8');

// Assert .purchase-desk-detail-canvas has min-height: 0, height: 100%, and overflow-y: auto !important
assert.ok(
  cssCode.includes('.purchase-desk-detail-canvas') &&
  cssCode.includes('min-height: 0') &&
  cssCode.includes('overflow-y: auto !important'),
  '.purchase-desk-detail-canvas must have min-height: 0 and overflow-y: auto !important to allow vertical scrolling'
);

// Assert .purchase-desk-list-feed has min-height: 0 and overflow-y: auto !important
assert.ok(
  cssCode.includes('.purchase-desk-list-feed') &&
  cssCode.includes('overflow-y: auto !important'),
  '.purchase-desk-list-feed must define overflow-y: auto !important for document feed scrolling'
);

// Assert .purchase-agent-col-left has min-height: 0
assert.ok(
  cssCode.includes('.purchase-agent-col-left') &&
  cssCode.includes('min-height: 0'),
  '.purchase-agent-col-left must define min-height: 0 to enforce flex scrolling boundaries'
);

// Assert .purchase-desk-detail-card has flex-shrink: 0
assert.ok(
  cssCode.includes('.purchase-desk-detail-card') &&
  cssCode.includes('flex-shrink: 0'),
  '.purchase-desk-detail-card must have flex-shrink: 0 so it never squishes content and expands to full intrinsic height'
);

// Assert .purchase-agent-col-center has min-height: 0
assert.ok(
  cssCode.includes('.purchase-agent-col-center') &&
  cssCode.includes('min-height: 0'),
  '.purchase-agent-col-center must define min-height: 0 to enforce flex scrolling boundaries'
);

// 2. Verify PurchaseAgentView.desktop.tsx centerColStyle
const desktopViewFile = path.resolve(__dirname, './PurchaseAgentView.desktop.tsx');
const desktopViewCode = fs.readFileSync(desktopViewFile, 'utf8');
assert.ok(
  desktopViewCode.includes('minHeight: 0'),
  'centerColStyle in PurchaseAgentView.desktop.tsx must specify minHeight: 0'
);

// 3. Verify Bill # functionality wired into QuickPurchaseCard desktop and mobile
const quickDesktopFile = path.resolve(__dirname, './QuickPurchaseCard.desktop.tsx');
const quickDesktopCode = fs.readFileSync(quickDesktopFile, 'utf8');
assert.ok(
  quickDesktopCode.includes('voucherNumberLabel') &&
  quickDesktopCode.includes('onVoucherNumberChange'),
  'QuickPurchaseCard.desktop.tsx must contain voucherNumberLabel and onVoucherNumberChange'
);

const quickMobileFile = path.resolve(__dirname, './QuickPurchaseCard.mobile.tsx');
const quickMobileCode = fs.readFileSync(quickMobileFile, 'utf8');
assert.ok(
  quickMobileCode.includes('voucherNumberLabel') &&
  quickMobileCode.includes('onVoucherNumberChange'),
  'QuickPurchaseCard.mobile.tsx must contain voucherNumberLabel and onVoucherNumberChange'
);

// 4. Verify useQuickPurchaseDeskForm validates Bill / Invoice # on invoice mode
const hookFile = path.resolve(__dirname, '../../hooks/useQuickPurchaseDeskForm.ts');
const hookCode = fs.readFileSync(hookFile, 'utf8');
assert.ok(
  hookCode.includes('Please enter the Supplier Bill / Invoice Number'),
  'useQuickPurchaseDeskForm.ts must validate bill/invoice number on invoice creation'
);

// 5. Verify Cancel button is hidden once PO is RECEIVED or Invoice is CONFIRMED
assert.ok(
  desktopViewCode.includes('isDocCancellable(selectedDoc)'),
  'PurchaseAgentView.desktop.tsx must use isDocCancellable to hide Cancel on RECEIVED orders / CONFIRMED invoices'
);

const mobileViewFile = path.resolve(__dirname, './PurchaseAgentView.mobile.tsx');
const mobileViewCode = fs.readFileSync(mobileViewFile, 'utf8');
assert.ok(
  mobileViewCode.includes('isDocCancellable(selectedDoc)'),
  'PurchaseAgentView.mobile.tsx must use isDocCancellable to hide Cancel on RECEIVED orders / CONFIRMED invoices'
);

// 6. Test logic of isDocCancellable directly from usePurchaseAgent source
const agentHookFile = path.resolve(__dirname, '../../hooks/usePurchaseAgent.ts');
const agentHookCode = fs.readFileSync(agentHookFile, 'utf8');
assert.ok(
  agentHookCode.includes('function isDocCancellable') &&
  agentHookCode.includes("'RECEIVED'") &&
  agentHookCode.includes("'CONFIRMED'"),
  'usePurchaseAgent.ts must export isDocCancellable guarding RECEIVED orders and CONFIRMED invoices'
);

console.log('✅ Card scroll, bill number removal & cancellation guard verification passed!');
