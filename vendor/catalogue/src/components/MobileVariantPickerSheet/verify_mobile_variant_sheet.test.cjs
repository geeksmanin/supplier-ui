const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('--- Verifying Mobile Variant Picker Sheet UX in Catalogue ---');

const baseDir = path.resolve(__dirname, '../../../../../../');
const sheetDir = path.join(baseDir, 'catalogue-ui/packages/catalogue/src/components/MobileVariantPickerSheet');
const hookPath = path.join(baseDir, 'catalogue-ui/packages/catalogue/src/hooks/useProductVariant.tsx');
const matrixModalPath = path.join(baseDir, 'catalogue-ui/packages/catalogue/src/components/ProductVariantMatrixModal.tsx');
const indexPath = path.join(baseDir, 'catalogue-ui/packages/catalogue/src/index.ts');

assert.ok(fs.existsSync(path.join(sheetDir, 'MobileVariantPickerSheet.tsx')), 'MobileVariantPickerSheet.tsx must exist in catalogue');
assert.ok(fs.existsSync(path.join(sheetDir, 'MobileVariantPickerSheet.mobile.tsx')), 'MobileVariantPickerSheet.mobile.tsx must exist');
assert.ok(fs.existsSync(path.join(sheetDir, 'MobileVariantPickerSheet.desktop.tsx')), 'MobileVariantPickerSheet.desktop.tsx must exist');
assert.ok(fs.existsSync(path.join(sheetDir, 'useMobileVariantPicker.ts')), 'useMobileVariantPicker.ts must exist');

const mobileContent = fs.readFileSync(path.join(sheetDir, 'MobileVariantPickerSheet.mobile.tsx'), 'utf8');
assert.ok(
  mobileContent.includes('updateQuantity') && mobileContent.includes('setDirectPrice'),
  'MobileVariantPickerSheet must provide touch steppers and unit rate controls'
);

assert.ok(
  mobileContent.includes('subscription_rule'),
  'MobileVariantPickerSheet must display subscription_rule badge details'
);

const hookPickerContent = fs.readFileSync(path.join(sheetDir, 'useMobileVariantPicker.ts'), 'utf8');
assert.ok(
  hookPickerContent.includes("variantFilter === 'subscription'"),
  'useMobileVariantPicker must support subscription variant filtering'
);

const sheetHubContent = fs.readFileSync(path.join(sheetDir, 'MobileVariantPickerSheet.tsx'), 'utf8');
assert.ok(
  sheetHubContent.includes('isMobile') || sheetHubContent.includes('innerWidth < 768'),
  'MobileVariantPickerSheet hub must dynamically dispatch between mobile and desktop'
);

const indexContent = fs.readFileSync(indexPath, 'utf8');
assert.ok(
  indexContent.includes('MobileVariantPickerSheet'),
  'catalogue-ui index.ts must export MobileVariantPickerSheet'
);

console.log('✅ Mobile Variant Picker Sheet UX in Catalogue verification passed!');
