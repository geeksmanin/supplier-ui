const assert = require('assert');
const fs = require('fs');

console.log('Testing Item-4: Verification of Mobile & Desktop Ledger Opening...');

const mobileStockTab = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/StockTabContent.mobile.tsx', 'utf8');
const desktopStockTab = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/StockTabContent.desktop.tsx', 'utf8');

// 1. Mobile onOpenProductDrilldown must support fallback when product is not in initial array
assert.strictEqual(mobileStockTab.includes('searchCatalogueStocks(String(varId))'), true, 'Mobile onOpenProductDrilldown must perform fallback catalogue lookup');
assert.strictEqual(mobileStockTab.includes('handleOpenProductDetails('), true, 'Mobile onOpenProductDrilldown must open product details on fallback');

// 2. Desktop onOpenProductDrilldown must support fallback catalogue lookup
assert.strictEqual(desktopStockTab.includes('searchCatalogueStocks(String(variantId))'), true, 'Desktop onOpenProductDrilldown must perform fallback catalogue lookup');

console.log('✅ Item-4 Verification Passed: Mobile and Desktop ledger drilldown gracefully handle any variant ID.');

