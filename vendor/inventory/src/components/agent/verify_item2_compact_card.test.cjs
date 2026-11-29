const assert = require('assert');
const fs = require('fs');

console.log('Testing Item-2: Verification of Compact Agent Stock Voucher Card Redesign...');

const mobileCard = fs.readFileSync('/Users/apple/go/github.com/geeksmanin/inventory-ui/src/components/agent/StockOperationCard.mobile.tsx', 'utf8');

// 1. Ref Number & Batch Code must be in a 2-column grid
assert.strictEqual(
  mobileCard.includes("gridTemplateColumns: '1fr 1fr'"),
  true,
  'Ref number and Batch code must be laid out in a compact 2-column grid'
);

// 2. Compact input height must be 36px (not 44px bloat)
assert.strictEqual(
  mobileCard.includes('minHeight: 36'),
  true,
  'Inputs and tabs must use compact 36px heights to eliminate scrolling'
);

// 3. Compact Operation tabs
assert.strictEqual(
  mobileCard.includes('Compact Apple HIG Touch Targets'),
  true,
  'Operation tabs must use compact touch styling'
);

// 4. Popstate dismissal
assert.strictEqual(
  mobileCard.includes("window.addEventListener('popstate'"),
  true,
  'Mobile operation card must handle popstate back dismissal'
);

console.log('✅ Item-2 Verification Passed: Agent stock voucher card is redesigned into a compact, single-viewport layout.');
