const fs = require('fs');
const path = require('path');
const assert = require('assert');

// Test checks if AgentStockSettingsFormFields exists as the single source of truth component
const fieldsFile = path.join(__dirname, 'AgentStockSettingsFormFields.tsx');
console.log('Checking for single source of truth component AgentStockSettingsFormFields.tsx...');

if (!fs.existsSync(fieldsFile)) {
  console.error('[REPRO CONFIRMED] Item 6: AgentStockSettingsFormFields.tsx does not exist. Form fields are duplicated across AgentStockSettingsDrawer and EphemeralSettingsCard.');
  process.exit(1);
}

const content = fs.readFileSync(fieldsFile, 'utf8');
if (!content.includes('AgentStockPlaceholderFields') || !content.includes('imageMaxSizeKB')) {
  console.error('[REPRO CONFIRMED] Item 6: Form fields component missing placeholder or compression fields.');
  process.exit(1);
}

console.log('Verification passed.');
process.exit(0);
