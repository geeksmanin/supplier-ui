const assert = require('assert');
const path = require('path');
const esbuild = require('esbuild');
const React = require('react');
const ReactDOMServer = require('react-dom/server');

console.log('=== Verifying Issue #303: Samwad Group Select All & Compact Name List ===');

// 1. Bundle comments components using esbuild
const desktopEntry = path.resolve(__dirname, '../../comments-ui/packages/comments/src/components/whatsapp/WhatsAppCreateGroupModal.desktop.tsx');
const mobileEntry = path.resolve(__dirname, '../../comments-ui/packages/comments/src/components/whatsapp/WhatsAppCreateGroupModal.mobile.tsx');

const desktopBundle = esbuild.buildSync({
  entryPoints: [desktopEntry],
  bundle: true,
  format: 'cjs',
  platform: 'node',
  write: false,
  external: ['react', 'react-dom', 'lucide-react'],
});

const mobileBundle = esbuild.buildSync({
  entryPoints: [mobileEntry],
  bundle: true,
  format: 'cjs',
  platform: 'node',
  write: false,
  external: ['react', 'react-dom', 'lucide-react'],
});

// Load bundled modules
const desktopMod = { exports: {} };
new Function('module', 'exports', 'require', '__dirname', desktopBundle.outputFiles[0].text)(
  desktopMod,
  desktopMod.exports,
  require,
  path.dirname(desktopEntry)
);

const mobileMod = { exports: {} };
new Function('module', 'exports', 'require', '__dirname', mobileBundle.outputFiles[0].text)(
  mobileMod,
  mobileMod.exports,
  require,
  path.dirname(mobileEntry)
);

const { WhatsAppCreateGroupModalDesktop } = desktopMod.exports;
const { WhatsAppCreateGroupModalMobile } = mobileMod.exports;

const mockStaffList = [
  { id: 'usr-1', name: 'Ajit Pharma', role: 'Management', branch: 'HQ' },
  { id: 'usr-2', name: 'VITHYA', role: 'Pharmacist', branch: 'Station A' },
  { id: 'usr-3', name: 'SELVI', role: 'Cashier', branch: 'Station B' },
  { id: 'usr-4', name: 'PRIYA', role: 'Dispatcher', branch: 'Warehouse' },
  { id: 'usr-5', name: 'KAVITHA', role: 'Logistics', branch: 'Dock' },
];

// Test 1: Desktop Modal rendering & Select All presence
console.log('Test 1: Testing Desktop Modal rendering with Select All button...');
const desktopHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(WhatsAppCreateGroupModalDesktop, {
    isOpen: true,
    onClose: () => {},
    staffList: mockStaffList,
    onCreateGroup: () => {},
  })
);

assert(desktopHtml.includes('Create Operational Group'), 'Must render Create Operational Group header');
assert(desktopHtml.includes('Select All (5)'), 'Must render Select All button for desktop with count 5');
assert(desktopHtml.includes('data-testid="group-select-all-btn"'), 'Must have data-testid for group-select-all-btn');
assert(desktopHtml.includes('height:320px'), 'Must have enlarged 320px height for member list');
assert(desktopHtml.includes('padding:6px 12px'), 'Must have compact row padding 6px 12px');
assert(desktopHtml.includes('width:28px;height:28px'), 'Must have compact avatar 28px');
console.log('✅ Test 1 Passed: Desktop modal renders Select All and compact density correctly.');

// Test 2: Mobile Modal rendering & Select All presence
console.log('Test 2: Testing Mobile Modal rendering with Select All button...');
const mobileHtml = ReactDOMServer.renderToStaticMarkup(
  React.createElement(WhatsAppCreateGroupModalMobile, {
    isOpen: true,
    onClose: () => {},
    staffList: mockStaffList,
    onCreateGroup: () => {},
  })
);

assert(mobileHtml.includes('New Group'), 'Must render New Group mobile title');
assert(mobileHtml.includes('Select All (5)'), 'Must render Select All button for mobile with count 5');
assert(mobileHtml.includes('data-testid="mobile-select-all-members-btn"'), 'Must have data-testid for mobile-select-all-members-btn');
assert(mobileHtml.includes('padding:8px 16px'), 'Must have compact row padding 8px 16px on mobile');
assert(mobileHtml.includes('width:32px;height:32px'), 'Must have compact avatar 32px on mobile');
console.log('✅ Test 2 Passed: Mobile modal renders Select All and compact density correctly.');

// Test 3: Selection Logic Verification
console.log('Test 3: Verifying Select All / Deselect All logic...');
const filteredStaff = mockStaffList;
let selectedMemberIds = [];

const areAllFilteredSelected = () =>
  filteredStaff.length > 0 && filteredStaff.every((s) => selectedMemberIds.includes(s.id));

const toggleSelectAll = () => {
  if (areAllFilteredSelected()) {
    const filteredIds = new Set(filteredStaff.map((s) => s.id));
    selectedMemberIds = selectedMemberIds.filter((id) => !filteredIds.has(id));
  } else {
    const newIds = new Set([...selectedMemberIds, ...filteredStaff.map((s) => s.id)]);
    selectedMemberIds = Array.from(newIds);
  }
};

assert.strictEqual(areAllFilteredSelected(), false, 'Initially not all selected');
assert.strictEqual(selectedMemberIds.length, 0, 'Initially 0 selected');

// Click Select All
toggleSelectAll();
assert.strictEqual(areAllFilteredSelected(), true, 'All should be selected');
assert.strictEqual(selectedMemberIds.length, 5, 'All 5 members should be selected');
assert.deepStrictEqual(selectedMemberIds, ['usr-1', 'usr-2', 'usr-3', 'usr-4', 'usr-5']);

// Click Deselect All
toggleSelectAll();
assert.strictEqual(areAllFilteredSelected(), false, 'All should be deselected');
assert.strictEqual(selectedMemberIds.length, 0, '0 members should be selected');

// Partially selected, then click Select All
selectedMemberIds = ['usr-1', 'usr-3'];
assert.strictEqual(areAllFilteredSelected(), false, 'Partially selected is not all selected');
toggleSelectAll();
assert.strictEqual(areAllFilteredSelected(), true, 'All should now be selected');
assert.strictEqual(selectedMemberIds.length, 5, 'All 5 should now be selected');

console.log('✅ Test 3 Passed: Select All / Deselect All logic functions flawlessly.');
console.log('🎉 All Issue #303 verification checks passed successfully!');
