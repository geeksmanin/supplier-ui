const assert = require('assert');

// This test asserts the existence and behavior of chatDateUtils
let chatDateUtils;
try {
  chatDateUtils = require('./chatDateUtils.cjs');
} catch (e) {
  console.error("FAIL: chatDateUtils does not exist yet:", e.message);
  process.exit(1);
}

const { formatDateDivider, formatTime, formatCardTimestamp, isSameDay } = chatDateUtils;

// Test 1: Today
const now = new Date();
assert.strictEqual(formatDateDivider(now.toISOString()), 'Today', 'Must format today as Today');

// Test 2: Yesterday
const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
assert.strictEqual(formatDateDivider(yesterday.toISOString()), 'Yesterday', 'Must format yesterday as Yesterday');

// Test 3: Specific Date
const oldDate = new Date('2025-01-15T12:00:00Z');
assert.strictEqual(formatDateDivider(oldDate.toISOString()), '15 Jan 2025', 'Must format older date as DD MMM YYYY');

// Test 4: Time formatting
assert.ok(formatTime(now.toISOString()).match(/\d{1,2}:\d{2}/i), 'Must format time as HH:MM');

// Test 5: formatCardTimestamp
const todayCardTs = formatCardTimestamp(now.toISOString());
assert.ok(todayCardTs.startsWith('Today, '), `Must start with Today, got: ${todayCardTs}`);

const yesterdayCardTs = formatCardTimestamp(yesterday.toISOString());
assert.ok(yesterdayCardTs.startsWith('Yesterday, '), `Must start with Yesterday, got: ${yesterdayCardTs}`);

const oldCardTs = formatCardTimestamp(oldDate.toISOString());
assert.ok(oldCardTs.includes('15 Jan 2025'), `Must include 15 Jan 2025, got: ${oldCardTs}`);

// Test 6: isSameDay
assert.strictEqual(isSameDay(now.toISOString(), now.toISOString()), true);
assert.strictEqual(isSameDay(now.toISOString(), yesterday.toISOString()), false);

console.log("All chatDateUtils tests passed!");
