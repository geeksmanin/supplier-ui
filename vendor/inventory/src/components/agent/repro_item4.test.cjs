const assert = require('assert');
const fs = require('fs');

console.log('Testing Item-4: Mobile Ledger Opening & Desktop Variant Name Bug Reproduction...');

const mobileStockTab = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/StockTabContent.mobile.tsx', 'utf8');
const desktopChat = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/AgentChatStream.desktop.tsx', 'utf8');

// Bug 1: mobile onOpenProductDrilldown only looks in local `products` array
const hasMobileBug = mobileStockTab.includes('const found = products.find((p) => String(p.variant_id) === String(varId));\n              if (found) {\n                handleOpenProductDetails(found);\n              }');

// Bug 2: Desktop doesn't resolve variant name if meta only has variant_id or raw ID
const hasDesktopUuidDisplay = desktopChat.includes('Variant #${msg.variant_id}') || desktopChat.includes('Variant #${vId}') || desktopChat.includes('meta?.item_name || variantId');

console.log(`Mobile onOpenProductDrilldown requires preloaded product in array: ${hasMobileBug}`);

if (hasMobileBug) {
  console.log('[REPRO CONFIRMED] Item-4: Mobile onOpenProductDrilldown silently ignores variants not present in initial products list!');
  process.exit(1);
} else {
  console.log('Item-4 bug not present.');
  process.exit(0);
}

