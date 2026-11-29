/**
 * repro_item_followup_2.test.cjs
 *
 * Checks that AgentStockSettingsFormFields allows free-text typing for imageMaxSizeKB.
 * On unpatched code, onChange clamps on every keystroke:
 *   onChange={(e) => setImageMaxSizeKB(Math.max(20, Math.min(2048, Number(e.target.value) || 100)))}
 * which prevents clearing the field or typing numbers freely (e.g. typing 50 becomes clamped to 100 on empty backspace).
 */

const fs = require('fs');
const path = require('path');

const file = path.resolve(__dirname, 'src/components/agent/AgentStockSettingsFormFields.tsx');
const content = fs.readFileSync(file, 'utf8');

console.log('Asserting free-text input behavior for imageMaxSizeKB...');

const hasStrictClampingOnChange = /Math\.max\(\s*20\s*,\s*Math\.min\(\s*2048\s*,\s*Number\(e\.target\.value\)\s*\|\|\s*100\s*\)\)/.test(content);

if (hasStrictClampingOnChange) {
  console.error('❌ BUG DETECTED: AgentStockSettingsFormFields clamps input on every keystroke with Math.max/min, preventing free-text editing!');
  process.exit(1);
}

console.log('✅ PASS: Free-text input supported.');
process.exit(0);

