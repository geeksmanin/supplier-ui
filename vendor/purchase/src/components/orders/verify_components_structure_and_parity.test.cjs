const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('--- Verifying Components Structure & Form Parity ---');

const baseDir = path.resolve(__dirname, '../../..');
const componentsDir = path.resolve(baseDir, 'src/components');
const ordersDir = path.resolve(componentsDir, 'orders');
const invoicesDir = path.resolve(componentsDir, 'invoices');
const hooksDir = path.resolve(baseDir, 'src/hooks');

// 1. Verify zero flat PO/Invoice files in components root
const flatEntries = fs.readdirSync(componentsDir);
const flatOrderFiles = flatEntries.filter(f => f.startsWith('PurchaseOrder'));
const flatInvoiceFiles = flatEntries.filter(f => f.startsWith('PurchaseInvoice'));
assert.strictEqual(flatOrderFiles.length, 0, `Components root should have 0 flat PurchaseOrder files, found: ${flatOrderFiles.join(', ')}`);
assert.strictEqual(flatInvoiceFiles.length, 0, `Components root should have 0 flat PurchaseInvoice files, found: ${flatInvoiceFiles.join(', ')}`);
console.log('✅ 1. Zero flat PO/Invoice files in components root');

// 2. Verify orders directory files
const expectedOrderFiles = [
  'PurchaseOrderFastFormPage.desktop.tsx',
  'PurchaseOrderFormPage.desktop.tsx',
  'PurchaseOrderFormPage.mobile.tsx',
  'PurchaseOrderFormPage.tsx',
  'PurchaseOrderList.desktop.tsx',
  'PurchaseOrderList.mobile.tsx',
  'PurchaseOrderList.tsx',
  'index.ts',
];
expectedOrderFiles.forEach(file => {
  assert(fs.existsSync(path.join(ordersDir, file)), `orders/${file} must exist`);
});
console.log('✅ 2. All Purchase Order components present in components/orders/');

// 3. Verify invoices directory files
const expectedInvoiceFiles = [
  'PurchaseInvoiceFastFormPage.desktop.tsx',
  'PurchaseInvoiceList.desktop.tsx',
  'PurchaseInvoiceList.mobile.tsx',
  'PurchaseInvoiceList.tsx',
  'PurchaseInvoiceRowActions.tsx',
  'index.ts',
];
expectedInvoiceFiles.forEach(file => {
  assert(fs.existsSync(path.join(invoicesDir, file)), `invoices/${file} must exist`);
});
console.log('✅ 3. All Purchase Invoice components present in components/invoices/');

// 4. Verify usePurchaseOrders exports and usage of buildCreatePurchaseOrderPayload
const usePOContent = fs.readFileSync(path.join(hooksDir, 'usePurchaseOrders.ts'), 'utf8');
assert(usePOContent.includes('export function buildCreatePurchaseOrderPayload'), 'usePurchaseOrders must export buildCreatePurchaseOrderPayload');

const poFastFormContent = fs.readFileSync(path.join(ordersDir, 'PurchaseOrderFastFormPage.desktop.tsx'), 'utf8');
assert(poFastFormContent.includes('buildCreatePurchaseOrderPayload'), 'PurchaseOrderFastFormPage must use buildCreatePurchaseOrderPayload');

const quickDeskFormContent = fs.readFileSync(path.join(hooksDir, 'useQuickPurchaseDeskForm.ts'), 'utf8');
assert(quickDeskFormContent.includes('buildCreatePurchaseOrderPayload'), 'useQuickPurchaseDeskForm must use buildCreatePurchaseOrderPayload');
console.log('✅ 4. Purchase Order form parity verified: buildCreatePurchaseOrderPayload shared across FastForm and Agent Card');

// 5. Verify usePurchaseInvoices exports and usage of buildCreatePurchaseInvoicePayload
const usePIContent = fs.readFileSync(path.join(hooksDir, 'usePurchaseInvoices.ts'), 'utf8');
assert(usePIContent.includes('export function buildCreatePurchaseInvoicePayload'), 'usePurchaseInvoices must export buildCreatePurchaseInvoicePayload');

const piFastFormContent = fs.readFileSync(path.join(invoicesDir, 'PurchaseInvoiceFastFormPage.desktop.tsx'), 'utf8');
assert(piFastFormContent.includes('buildCreatePurchaseInvoicePayload'), 'PurchaseInvoiceFastFormPage must use buildCreatePurchaseInvoicePayload');

assert(quickDeskFormContent.includes('buildCreatePurchaseInvoicePayload'), 'useQuickPurchaseDeskForm must use buildCreatePurchaseInvoicePayload');
console.log('✅ 5. Purchase Invoice form parity verified: buildCreatePurchaseInvoicePayload shared across FastForm and Agent Card');

// 6. Verify components/index.ts and root index.ts exports
const componentsIndexContent = fs.readFileSync(path.join(componentsDir, 'index.ts'), 'utf8');
assert(componentsIndexContent.includes("export * from './orders'"), "components/index.ts must export './orders'");
assert(componentsIndexContent.includes("export * from './invoices'"), "components/index.ts must export './invoices'");

const rootIndexContent = fs.readFileSync(path.join(baseDir, 'src/index.ts'), 'utf8');
assert(rootIndexContent.includes("from './components/orders'"), "root index.ts must import from './components/orders'");
assert(rootIndexContent.includes("from './components/invoices'"), "root index.ts must import from './components/invoices'");
console.log('✅ 6. Exports properly re-exported in components/index.ts and root index.ts');

console.log('🎉 ALL COMPONENTS STRUCTURE & FORM PARITY TESTS PASSED!');

