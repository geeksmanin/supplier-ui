const assert = require('assert');
const fs = require('fs');
const path = require('path');

console.log('--- Verifying Creation Redirect to Detail Card ---');

// 1. Verify PurchaseAgentView.desktop.tsx onSuccess handler
const desktopViewPath = path.resolve(__dirname, 'PurchaseAgentView.desktop.tsx');
const desktopViewSrc = fs.readFileSync(desktopViewPath, 'utf8');

assert(
  desktopViewSrc.includes("onSuccess={(createdDoc) => {"),
  'PurchaseAgentView.desktop.tsx must accept createdDoc in onSuccess callback'
);
assert(
  desktopViewSrc.includes("setDesktopMode('stream');"),
  'PurchaseAgentView.desktop.tsx must switch desktopMode to stream in onSuccess'
);
assert(
  desktopViewSrc.includes("setSelectedDoc(createdDoc);"),
  'PurchaseAgentView.desktop.tsx must set selectedDoc to createdDoc in onSuccess'
);
console.log('✓ PurchaseAgentView.desktop.tsx navigates to detail card on creation');

// 2. Verify PurchaseAgentView.mobile.tsx onSuccess handler
const mobileViewPath = path.resolve(__dirname, 'PurchaseAgentView.mobile.tsx');
const mobileViewSrc = fs.readFileSync(mobileViewPath, 'utf8');

assert(
  mobileViewSrc.includes("onSuccess={(createdDoc) => {"),
  'PurchaseAgentView.mobile.tsx must accept createdDoc in onSuccess callback'
);
assert(
  mobileViewSrc.includes("setWorkspaceMode('feed');"),
  'PurchaseAgentView.mobile.tsx must set workspaceMode to feed in onSuccess'
);
assert(
  mobileViewSrc.includes("setSelectedDoc(createdDoc);"),
  'PurchaseAgentView.mobile.tsx must set selectedDoc to createdDoc in onSuccess'
);
assert(
  mobileViewSrc.includes("setIsDetailOpen(true);"),
  'PurchaseAgentView.mobile.tsx must open detail slideover (setIsDetailOpen(true)) in onSuccess'
);
console.log('✓ PurchaseAgentView.mobile.tsx navigates to detail sheet on creation');

// 3. Verify useQuickPurchaseDeskForm.ts does not accidentally call onClose() on successful save
const formHookPath = path.resolve(__dirname, '../../hooks/useQuickPurchaseDeskForm.ts');
const formHookSrc = fs.readFileSync(formHookPath, 'utf8');

assert(
  !formHookSrc.includes('onSuccess(created);\n        onClose();'),
  'useQuickPurchaseDeskForm.ts must not call onClose() immediately after onSuccess(created)'
);
console.log('✓ useQuickPurchaseDeskForm.ts cleanly delegates post-create flow to onSuccess without resetting via onClose');

// 4. Verify usePurchaseAgent.ts normalizes lines and createdDoc for instant detail rendering
const agentHookPath = path.resolve(__dirname, '../../hooks/usePurchaseAgent.ts');
const agentHookSrc = fs.readFileSync(agentHookPath, 'utf8');

assert(
  agentHookSrc.includes('toPurchaseAgentDoc(created || payload, \'PO\', companyState, payload)'),
  'createQuickPO must return toPurchaseAgentDoc normalized document'
);
assert(
  agentHookSrc.includes('toPurchaseAgentDoc(created || payload, \'INVOICE\', companyState, payload)'),
  'createQuickInvoice must return toPurchaseAgentDoc normalized document'
);
assert(
  agentHookSrc.includes('normalizedLines'),
  'toPurchaseAgentDoc must normalize line items for instant detail table rendering'
);
console.log('✓ usePurchaseAgent.ts returns complete PurchaseAgentDoc with normalized line items');

console.log('\nAll Creation Navigation & Detail Card checks passed successfully!');
