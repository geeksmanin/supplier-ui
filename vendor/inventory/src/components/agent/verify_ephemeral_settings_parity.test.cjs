const fs = require('fs');
const path = require('path');
const assert = require('assert');

// Test that EphemeralSettingsCard renders all placeholder inputs and compression settings
const cardPath = path.join(__dirname, 'EphemeralSettingsCard.tsx');
const cardCode = fs.readFileSync(cardPath, 'utf8');

const fieldsPath = path.join(__dirname, 'AgentStockPlaceholderFields.tsx');
const fieldsCode = fs.readFileSync(fieldsPath, 'utf8');

console.log('Testing EphemeralSettingsCard & AgentStockPlaceholderFields for settings parity...');

// 1. Verify placeholder integration
assert.ok(cardCode.includes('AgentStockPlaceholderFields'), 'EphemeralSettingsCard must import and render AgentStockPlaceholderFields');
assert.ok(cardCode.includes('stockInRefPlaceholder'), 'EphemeralSettingsCard must pass stockInRefPlaceholder');
assert.ok(cardCode.includes('stockInNarrationPlaceholder'), 'EphemeralSettingsCard must pass stockInNarrationPlaceholder');
assert.ok(cardCode.includes('stockOutRefPlaceholder'), 'EphemeralSettingsCard must pass stockOutRefPlaceholder');
assert.ok(cardCode.includes('stockOutNarrationPlaceholder'), 'EphemeralSettingsCard must pass stockOutNarrationPlaceholder');
assert.ok(cardCode.includes('transferRefPlaceholder'), 'EphemeralSettingsCard must pass transferRefPlaceholder');
assert.ok(cardCode.includes('transferNarrationPlaceholder'), 'EphemeralSettingsCard must pass transferNarrationPlaceholder');

// 2. Verify compression settings integration
assert.ok(cardCode.includes('imageMaxSizeKB'), 'EphemeralSettingsCard must bind imageMaxSizeKB');
assert.ok(cardCode.includes('Max Photo Upload Size (KB)'), 'EphemeralSettingsCard must render photo compression label');

// 3. Verify placeholder inputs exist in AgentStockPlaceholderFields
assert.ok(fieldsCode.includes('Vendor Invoice # / Challan #'), 'Stock In ref placeholder input must be rendered');
assert.ok(fieldsCode.includes('Inward consignment inspection notes'), 'Stock In narration placeholder input must be rendered');
assert.ok(fieldsCode.includes('Delivery Order # / Sales Challan #'), 'Stock Out ref placeholder input must be rendered');
assert.ok(fieldsCode.includes('Transfer Challan # / Memo #'), 'Transfer ref placeholder input must be rendered');

console.log('✅ ALL EphemeralSettingsCard parity assertions PASSED!');
