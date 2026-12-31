/**
 * repro_item3_animation.test.cjs
 *
 * Checks that StockChatTabContent renders the dual-card loading animation
 * (green card on the left for inward movements, red card on the right for outward movements)
 * when messages are loading/processing.
 *
 * On unpatched code, this test FAILS (exit code 1) because StockChatTabContent only renders
 * a plain text italic bubble: "Agent Stock is checking warehouse ledgers..."
 */

const fs = require('fs');
const path = require('path');

const tabContentFile = path.resolve(__dirname, 'src/agents/stock/StockChatTabContent.tsx');
const cssFile = path.resolve(__dirname, 'src/agents/stock/StockChat.css');

const tabContent = fs.readFileSync(tabContentFile, 'utf8');
const cssContent = fs.readFileSync(cssFile, 'utf8');

console.log('Asserting Agent Stock dual-card loading animation (green card left, red card right)...');

const hasGreenCardLeft = /stock-loading-card-left|stock-card-loading-green|stock-loading-green/i.test(tabContent);
const hasRedCardRight = /stock-loading-card-right|stock-card-loading-red|stock-loading-red/i.test(tabContent);
const hasAnimationCSS = /@keyframes\s+stock-card-pulse|stock-card-shimmer/i.test(cssContent);

if (!hasGreenCardLeft || !hasRedCardRight || !hasAnimationCSS) {
  console.error('❌ BUG DETECTED: StockChatTabContent lacks dual-card green (left) and red (right) loading card animations!');
  process.exit(1);
}

console.log('✅ PASS: Dual-card loading animation present.');
process.exit(0);

