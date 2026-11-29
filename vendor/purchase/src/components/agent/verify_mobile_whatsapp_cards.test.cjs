const fs = require('fs');
const path = require('path');
const assert = require('assert');

const mobileViewFile = path.resolve(__dirname, './PurchaseAgentView.mobile.tsx');
const mobileCardFile = path.resolve(__dirname, './PurchaseDocCard.mobile.tsx');

const mobileViewCode = fs.readFileSync(mobileViewFile, 'utf8');

console.log('--- Verifying Mobile WhatsApp Cards ---');

// 1. Mobile card component must exist
assert.ok(
  fs.existsSync(mobileCardFile),
  'PurchaseDocCard.mobile.tsx must exist to cleanly encapsulate WhatsApp-style cards'
);

// 2. Mobile view must NOT render ugly generic {idx + 1} badges
assert.ok(
  !mobileViewCode.includes('>{idx + 1}<'),
  'PurchaseAgentView.mobile.tsx must NOT contain ugly plain {idx + 1} circle index badges'
);

// 3. Must use 3D emblem icons (PurchaseOrder3DIcon / Invoices3DIcon)
const mobileCardCode = fs.readFileSync(mobileCardFile, 'utf8');
assert.ok(
  mobileCardCode.includes('PurchaseOrder3DIcon') && mobileCardCode.includes('Invoices3DIcon'),
  'PurchaseDocCard.mobile.tsx must render 3D icons for POs and Invoices'
);

// 4. Must display formatted total amount in Indian currency format
assert.ok(
  mobileCardCode.includes('toLocaleString') || mobileCardCode.includes('totalAmount'),
  'PurchaseDocCard.mobile.tsx must format totalAmount'
);

// 5. Issue #85: Switches (Desk, Order, Invoice) above search bar on mobile
assert.ok(
  mobileViewCode.includes('purchase-agent-segmented-wrap') &&
  mobileViewCode.includes("setActiveTab('desk')") &&
  mobileViewCode.includes("setActiveTab('orders')") &&
  mobileViewCode.includes("setActiveTab('invoices')"),
  'PurchaseAgentView.mobile.tsx must provide Desk, Order, and Invoice switches above search'
);

// 6. Issue #85: Sticky pinned + New card at top of list
assert.ok(
  mobileViewCode.includes('PurchaseAgentPinnedCreator') &&
  mobileViewCode.includes('onSelectNewPO') &&
  mobileViewCode.includes('onSelectNewInvoice'),
  'PurchaseAgentView.mobile.tsx must mount PurchaseAgentPinnedCreator with onSelectNewPO & onSelectNewInvoice'
);

// 7. Issue #85: Full-screen creation mode and slide-over WhatsApp detail card with action buttons
assert.ok(
  mobileViewCode.includes('QuickPurchaseCard') &&
  mobileViewCode.includes('approvePO') &&
  mobileViewCode.includes('directArrivePO') &&
  mobileViewCode.includes('approveInvoice'),
  'PurchaseAgentView.mobile.tsx must support full-screen creation and WhatsApp detail view with action buttons'
);

console.log('✅ Mobile WhatsApp cards verification passed!');
