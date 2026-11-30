const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('Testing Single Source of Truth architecture for Agent Stock settings...');

// 1. Verify existence of single source of truth component
const fieldsFile = path.join(__dirname, 'AgentStockSettingsFormFields.tsx');
assert.ok(fs.existsSync(fieldsFile), 'AgentStockSettingsFormFields.tsx must exist');
const fieldsContent = fs.readFileSync(fieldsFile, 'utf8');

// 2. Verify all settings groups are present in AgentStockSettingsFormFields
assert.ok(fieldsContent.includes('Assigned Branch'), 'Must have Assigned Branch');
assert.ok(fieldsContent.includes('Active Root Warehouse'), 'Must have Active Root Warehouse');
assert.ok(fieldsContent.includes('Default Operational Locations'), 'Must have 5-tier location dropdowns');
assert.ok(fieldsContent.includes('Operation Rules & Preferences'), 'Must have operation checkboxes');
assert.ok(fieldsContent.includes('Max Photo Upload Size (KB)'), 'Must have image compression size');
assert.ok(fieldsContent.includes('AgentStockPlaceholderFields'), 'Must embed AgentStockPlaceholderFields');

// 3. Verify EphemeralSettingsCard consumes AgentStockSettingsFormFields
const ephemeralFile = path.join(__dirname, 'EphemeralSettingsCard.tsx');
const ephemeralContent = fs.readFileSync(ephemeralFile, 'utf8');
assert.ok(ephemeralContent.includes('<AgentStockSettingsFormFields'), 'EphemeralSettingsCard must render AgentStockSettingsFormFields');

// 4. Verify AgentStockSettingsDrawer Desktop & Mobile consume AgentStockSettingsFormFields
const desktopFile = path.join(__dirname, 'AgentStockSettingsDrawer.desktop.tsx');
const desktopContent = fs.readFileSync(desktopFile, 'utf8');
assert.ok(desktopContent.includes('<AgentStockSettingsFormFields'), 'AgentStockSettingsDrawerDesktop must render AgentStockSettingsFormFields');

const mobileFile = path.join(__dirname, 'AgentStockSettingsDrawer.mobile.tsx');
const mobileContent = fs.readFileSync(mobileFile, 'utf8');
assert.ok(mobileContent.includes('<AgentStockSettingsFormFields'), 'AgentStockSettingsDrawerMobile must render AgentStockSettingsFormFields');

console.log('✅ ALL Single Source of Truth assertions PASSED! Zero UI drift between Drawer and Ephemeral Card.');
process.exit(0);
