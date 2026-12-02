const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('--- Verifying Purchase Agent Pinned Creator ---');

const baseDir = path.resolve(__dirname, '../../../../');
const pinnedCreatorPath = path.join(baseDir, 'purchase-ui/src/components/agent/PurchaseAgentPinnedCreator.tsx');
const desktopViewPath = path.join(baseDir, 'purchase-ui/src/components/agent/PurchaseAgentView.desktop.tsx');
const mobileViewPath = path.join(baseDir, 'purchase-ui/src/components/agent/PurchaseAgentView.mobile.tsx');
const indexPath = path.join(baseDir, 'purchase-ui/src/index.ts');

assert.ok(fs.existsSync(pinnedCreatorPath), 'PurchaseAgentPinnedCreator.tsx must exist');
const creatorContent = fs.readFileSync(pinnedCreatorPath, 'utf8');

assert.ok(
  creatorContent.includes('QuickPurchaseOrderCard') && creatorContent.includes('QuickPurchaseInvoiceCard'),
  'PurchaseAgentPinnedCreator must embed QuickPurchaseOrderCard and QuickPurchaseInvoiceCard'
);

assert.ok(
  creatorContent.includes('Purchase Order') && creatorContent.includes('Purchase Invoice'),
  'PurchaseAgentPinnedCreator must offer creation triggers for both Purchase Order and Purchase Invoice'
);

const desktopContent = fs.readFileSync(desktopViewPath, 'utf8');
assert.ok(
  desktopContent.includes('<PurchaseAgentPinnedCreator') || desktopContent.includes('PurchaseAgentPinnedCreator'),
  'PurchaseAgentView.desktop.tsx must mount PurchaseAgentPinnedCreator'
);

const mobileContent = fs.readFileSync(mobileViewPath, 'utf8');
assert.ok(
  mobileContent.includes('<PurchaseAgentPinnedCreator') || mobileContent.includes('PurchaseAgentPinnedCreator'),
  'PurchaseAgentView.mobile.tsx must mount PurchaseAgentPinnedCreator'
);

const indexContent = fs.readFileSync(indexPath, 'utf8');
assert.ok(
  indexContent.includes('PurchaseAgentPinnedCreator'),
  'purchase-ui/src/index.ts must export PurchaseAgentPinnedCreator'
);

console.log('✅ Purchase Agent Pinned Creator verification passed!');
