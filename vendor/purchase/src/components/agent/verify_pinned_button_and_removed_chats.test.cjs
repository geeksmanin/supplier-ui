const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('--- Verifying Pinned Button Geometry Parity & Single Procurement Desk Registration ---');

const baseDir = path.resolve(__dirname, '../../../../');
const samwadPurchaseIndexPath = path.join(baseDir, 'samwad-ui/src/agents/purchase/index.tsx');
const pinnedCreatorPath = path.join(baseDir, 'purchase-ui/src/components/agent/PurchaseAgentPinnedCreator.tsx');
const cssPath = path.join(baseDir, 'purchase-ui/src/components/agent/PurchaseAgent.css');

// 1. Verify Samwad UI only registers the unified procurement desk
const samwadIndexContent = fs.readFileSync(samwadPurchaseIndexPath, 'utf8');
assert.ok(
  samwadIndexContent.includes('registerSamwadAgent(purchaseAgentConfig)'),
  'samwad-ui must register unified purchaseAgentConfig'
);
assert.ok(
  !samwadIndexContent.includes('registerSamwadAgent(purchaseOrderAgentConfig)'),
  'samwad-ui must NOT register separate purchaseOrderAgentConfig in chat sidebar'
);
assert.ok(
  !samwadIndexContent.includes('registerSamwadAgent(purchaseInvoiceAgentConfig)'),
  'samwad-ui must NOT register separate purchaseInvoiceAgentConfig in chat sidebar'
);

// 2. Verify PurchaseAgentPinnedCreator uses standard purchase-desk-list-item class and structure
const creatorContent = fs.readFileSync(pinnedCreatorPath, 'utf8');
assert.ok(
  creatorContent.includes('purchase-desk-list-item'),
  'PurchaseAgentPinnedCreator must use purchase-desk-list-item class for 1:1 geometry parity'
);
assert.ok(
  creatorContent.includes('purchase-desk-item-body') &&
  creatorContent.includes('purchase-desk-item-header') &&
  creatorContent.includes('purchase-desk-item-supplier') &&
  creatorContent.includes('purchase-desk-item-footer'),
  'PurchaseAgentPinnedCreator must match the 3-row layout of document feed items'
);

// 3. Verify CSS rules in PurchaseAgent.css
const cssContent = fs.readFileSync(cssPath, 'utf8');
assert.ok(
  !cssContent.includes('1.5px dashed #008069'),
  'PurchaseAgent.css must not contain old 1.5px dashed border on pinned container'
);
assert.ok(
  cssContent.includes('.purchase-pinned-container') &&
  cssContent.includes('border: 1px solid #E9EDEF;') &&
  cssContent.includes('margin: 0 12px 8px;'),
  'PurchaseAgent.css must give pinned container identical border and margins to standard list items'
);

console.log('✅ Pinned button geometry parity & removed chat threads verification passed!');
