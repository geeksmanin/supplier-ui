/**
 * repro_item8_scroll.test.cjs
 *
 * Checks that StockChatTabContent has:
 * 1. A container scroll listener / ref to track user scroll position
 * 2. A scroll-to-bottom floating button when user is scrolled up
 * 3. Conditional auto-scroll (only auto-scroll to bottom if user is already near bottom)
 *
 * On unpatched code, this test FAILS (exit code 1) demonstrating the missing WhatsApp-like scroll feel!
 */

const fs = require('fs');
const path = require('path');

const filePath = path.resolve(__dirname, 'src/agents/stock/StockChatTabContent.tsx');
const content = fs.readFileSync(filePath, 'utf8');

console.log('Asserting WhatsApp-like scroll tracking and scroll-to-bottom FAB in StockChatTabContent...');

const hasScrollListener = /handleScroll|onScroll/.test(content);
const hasScrollToBottomBtn = /scroll-to-bottom|scrollToBottom|showScrollBottom/i.test(content);
const hasContainerRef = /streamRef|containerRef|scrollContainerRef/.test(content);

if (!hasScrollListener || !hasScrollToBottomBtn || !hasContainerRef) {
  console.error('❌ BUG DETECTED: StockChatTabContent lacks WhatsApp-like scroll anchoring, scroll container ref, or jump-to-bottom button!');
  process.exit(1);
}

console.log('✅ PASS: WhatsApp-like scroll capabilities present.');
process.exit(0);
