const assert = require('assert');
const fs = require('fs');

console.log('Testing Item-5: Stock In Location Selection Bug Reproduction...');

// Read StockOperationCard files
const desktopCard = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/StockOperationCard.desktop.tsx', 'utf8');
const mobileCard = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/StockOperationCard.mobile.tsx', 'utf8');
const formHook = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/hooks/useStockMovementForm.ts', 'utf8');

// Bug 1: Select receives raw val string (e.g. "LOC-STORE-2"), but onChange expects synthetic event `e.target.value`
// Check if bug exists:
const hasDesktopBug = desktopCard.includes('setDestinationLocationId(e.target.value)');
const hasMobileBug = mobileCard.includes('setDestinationLocationId(e.target.value)');

// Bug 2: Check if useStockMovementForm lacks user-override tracking for destinationLocationId
const hasTrackingFlag = formHook.includes('userSelectedDest') || formHook.includes('isUserSelectedDest') || formHook.includes('userDestinationLocationId');

if (hasDesktopBug || hasMobileBug || !hasTrackingFlag) {
  console.log(`[REPRO CONFIRMED] Item-5: Stock In Location selection has bugs:
  - Desktop Card uses e.target.value: ${hasDesktopBug}
  - Mobile Card uses e.target.value: ${hasMobileBug}
  - Form hook lacks user override tracking: ${!hasTrackingFlag}`);
  process.exit(1);
} else {
  console.log('Item-5 bugs not present.');
  process.exit(0);
}

