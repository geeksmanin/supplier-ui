/**
 * repro_product_chat_scroll.test.cjs
 *
 * Verifies that AgentChatStream (Desktop and Mobile) enforces instant bottom anchoring
 * when an individual product chat is opened, preventing top-to-bottom scroll jump.
 *
 * Under unpatched code:
 *   const behavior = messages.length <= 1 ? 'auto' : 'smooth';
 * causes any product chat with more than 1 message to execute a smooth scroll
 * animation from top to bottom on initial mount or product switch.
 */

const fs = require('fs');
const path = require('path');

const desktopFile = path.resolve(__dirname, 'src/components/agent/AgentChatStream.desktop.tsx');
const mobileFile = path.resolve(__dirname, 'src/components/agent/AgentChatStream.mobile.tsx');

const desktopContent = fs.readFileSync(desktopFile, 'utf8');
const mobileContent = fs.readFileSync(mobileFile, 'utf8');

console.log('Testing AgentChatStream scroll behavior on product chat load...');

let hasErrors = false;

// 1. Check for flawed smooth scroll trigger on message load
const flawedSmoothScrollRegex = /const\s+behavior\s*=\s*messages\.length\s*<=\s*1\s*\?\s*['"]auto['"]\s*:\s*['"]smooth['"]/;

if (flawedSmoothScrollRegex.test(desktopContent)) {
  console.error('❌ BUG DETECTED in AgentChatStream.desktop.tsx: Smooth scrolls from top on mount when messages.length > 1');
  hasErrors = true;
}

if (flawedSmoothScrollRegex.test(mobileContent)) {
  console.error('❌ BUG DETECTED in AgentChatStream.mobile.tsx: Smooth scrolls from top on mount when messages.length > 1');
  hasErrors = true;
}

// 2. Check for instant mount guard and product change anchoring
const hasMountOrProductGuardDesktop = /(isInitialMountRef|prevProduct|productChange|instantBottom)/i.test(desktopContent);
const hasMountOrProductGuardMobile = /(isInitialMountRef|prevProduct|productChange|instantBottom)/i.test(mobileContent);

if (!hasMountOrProductGuardDesktop) {
  console.error('❌ BUG DETECTED in AgentChatStream.desktop.tsx: Missing initial mount / product change guard for instant bottom anchoring');
  hasErrors = true;
}

if (!hasMountOrProductGuardMobile) {
  console.error('❌ BUG DETECTED in AgentChatStream.mobile.tsx: Missing initial mount / product change guard for instant bottom anchoring');
  hasErrors = true;
}

if (hasErrors) {
  console.error('\nUnder TDD SOP: Reproduction CONFIRMED. Product chat animates from top to bottom.');
  process.exit(1);
}

console.log('✅ PASS: Instant bottom anchoring verified for individual product chat.');
process.exit(0);

