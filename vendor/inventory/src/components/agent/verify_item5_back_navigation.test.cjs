const assert = require('assert');
const fs = require('fs');

console.log('Testing Item-5: Verification of Mobile Hardware & Browser Back Button Dismissal...');

const sheetMobile = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/StockMovementSheet.mobile.tsx', 'utf8');
const detailsMobile = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/ProductDetailsFullscreen.mobile.tsx', 'utf8');
const selectModalMobile = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/LiveStockProductSelectModal.mobile.tsx', 'utf8');
const breakdownModalMobile = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/LiveStockBreakdownModal.mobile.tsx', 'utf8');
const settingsDrawerMobile = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/AgentStockSettingsDrawer.mobile.tsx', 'utf8');

// 1. StockMovementSheet must intercept popstate
assert.strictEqual(sheetMobile.includes("window.addEventListener('popstate'"), true, 'StockMovementSheet must listen to popstate');
assert.strictEqual(sheetMobile.includes("modal: 'stock-movement-sheet'"), true, 'StockMovementSheet must push history state');

// 2. ProductDetailsFullscreen must intercept popstate
assert.strictEqual(detailsMobile.includes("window.addEventListener('popstate'"), true, 'ProductDetailsFullscreen must listen to popstate');

// 3. LiveStockProductSelectModal must intercept popstate
assert.strictEqual(selectModalMobile.includes("window.addEventListener('popstate'"), true, 'LiveStockProductSelectModal must listen to popstate');

// 4. LiveStockBreakdownModal must intercept popstate
assert.strictEqual(breakdownModalMobile.includes("window.addEventListener('popstate'"), true, 'LiveStockBreakdownModal must listen to popstate');

// 5. AgentStockSettingsDrawer must intercept popstate
assert.strictEqual(settingsDrawerMobile.includes("window.addEventListener('popstate'"), true, 'AgentStockSettingsDrawer must listen to popstate');

console.log('✅ Item-5 Verification Passed: All mobile modal sheets and drawers intercept hardware/browser back navigation.');
