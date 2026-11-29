const assert = require('assert');
const fs = require('fs');

console.log('Testing Item-5: Verification of Stock In Location Selection Fix...');

const desktopCard = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/StockOperationCard.desktop.tsx', 'utf8');
const mobileCard = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/StockOperationCard.mobile.tsx', 'utf8');
const formHook = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/hooks/useStockMovementForm.ts', 'utf8');

// 1. Assert neither card accesses e.target.value directly
assert.strictEqual(desktopCard.includes('setDestinationLocationId(e.target.value)'), false, 'Desktop card must not access e.target.value');
assert.strictEqual(mobileCard.includes('setDestinationLocationId(e.target.value)'), false, 'Mobile card must not access e.target.value');

// 2. Assert both cards handle typeof val === 'string'
assert.strictEqual(desktopCard.includes("typeof val === 'string'"), true, 'Desktop card must handle string value from Select');
assert.strictEqual(mobileCard.includes("typeof val === 'string'"), true, 'Mobile card must handle string value from Select');

// 3. Assert useStockMovementForm tracks user selection and guards auto-overwrite
assert.strictEqual(formHook.includes('hasUserSelectedDestLocation'), true, 'Form hook must track user selection state');
assert.strictEqual(formHook.includes('hasUserSelectedDestLocation) return;'), true, 'Form hook must guard against overwriting user-chosen destination');

console.log('✅ Item-5 Verification Passed: Select onChange fixed and user selection override protected.');

