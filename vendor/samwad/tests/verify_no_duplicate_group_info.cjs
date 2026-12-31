const assert = require('assert');
const path = require('path');
const esbuild = require('esbuild');

console.log('--- Issue #128 / #304: Verifying Zero Duplicate "Group info" Buttons in Menu Dropdown ---');

const desktopPath = path.resolve(__dirname, '../../comments-ui/packages/comments/src/components/whatsapp/WhatsAppChatRoom.desktop.tsx');
const mobilePath = path.resolve(__dirname, '../../comments-ui/packages/comments/src/components/whatsapp/WhatsAppChatRoom.mobile.tsx');

// Bundle desktop and mobile
const desktopBundle = esbuild.buildSync({
  entryPoints: [desktopPath],
  bundle: true,
  format: 'cjs',
  platform: 'node',
  external: ['react', 'react-dom', 'lucide-react', '@geeksman/core-ui', '@geeksman/comments'],
  write: false,
});

const mobileBundle = esbuild.buildSync({
  entryPoints: [mobilePath],
  bundle: true,
  format: 'cjs',
  platform: 'node',
  external: ['react', 'react-dom', 'lucide-react', '@geeksman/core-ui', '@geeksman/comments'],
  write: false,
});

function countDropdownGroupInfoItems(bundleCode, label) {
  // Find menu dropdown block in bundled code
  const menuIndex = bundleCode.lastIndexOf('menuDropdown');
  assert.ok(menuIndex !== -1, `menuDropdown not found in ${label}`);
  const menuSlice = bundleCode.slice(menuIndex, menuIndex + 4000);
  
  // Match buttons having children: "Group info"
  const matches = menuSlice.match(/children:\s*["']Group info["']/g) || [];
  return matches.length;
}

const desktopCount = countDropdownGroupInfoItems(desktopBundle.outputFiles[0].text, 'WhatsAppChatRoom.desktop');
const mobileCount = countDropdownGroupInfoItems(mobileBundle.outputFiles[0].text, 'WhatsAppChatRoom.mobile');

console.log(`1. Desktop Menu Dropdown "Group info" button count: ${desktopCount}`);
console.log(`2. Mobile Menu Dropdown "Group info" button count: ${mobileCount}`);

assert.strictEqual(
  desktopCount,
  1,
  `Expected exactly 1 "Group info" button in Desktop menu dropdown, but got ${desktopCount} (duplicate button detected!)`
);
console.log('   ✓ Desktop menu dropdown has exactly 1 "Group info" button');

assert.strictEqual(
  mobileCount,
  1,
  `Expected exactly 1 "Group info" button in Mobile menu dropdown, but got ${mobileCount} (duplicate button detected!)`
);
console.log('   ✓ Mobile menu dropdown has exactly 1 "Group info" button');

console.log('\n🎉 ALL DUPLICATE "GROUP INFO" CHECKS PASSED! ✅');
