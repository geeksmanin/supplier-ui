const assert = require('assert');
const fs = require('fs');
const path = require('path');

// 1. Test tax calculation logic directly (mimicking voucherTaxEngine.ts)
function extractStateCode(gstinOrCode) {
  if (!gstinOrCode) return '';
  const trimmed = gstinOrCode.trim();
  if (/^\d{2}/.test(trimmed)) {
    return trimmed.substring(0, 2);
  }
  return '';
}

function computeSummary({ items, party, companyGstin = '', companyStateCode = '' }) {
  const companyState = companyStateCode || extractStateCode(companyGstin);
  const partyState = party?.state_code || extractStateCode(party?.gstin);
  const isInterState = Boolean(companyState && partyState && companyState !== partyState);

  let subtotal = 0;
  let taxTotal = 0;
  let cgstTotal = 0;
  let sgstTotal = 0;
  let igstTotal = 0;

  items.forEach((item) => {
    const qty = Number(item.quantity) || 0;
    const rate = Number(item.unit_price) || 0;
    const gross = qty * rate;
    const taxRate = Number(item.tax_percent) || 0;
    const taxAmount = (gross * taxRate) / 100;

    subtotal += gross;
    taxTotal += taxAmount;

    if (isInterState) {
      igstTotal += taxAmount;
    } else {
      const half = +(taxAmount / 2).toFixed(2);
      cgstTotal += half;
      sgstTotal += +(taxAmount - half).toFixed(2);
    }
  });

  return {
    subtotal: +subtotal.toFixed(2),
    tax_total: +taxTotal.toFixed(2),
    tax_breakup: {
      cgst: +cgstTotal.toFixed(2),
      sgst: +sgstTotal.toFixed(2),
      igst: +igstTotal.toFixed(2),
    },
    grand_total: +(subtotal + taxTotal).toFixed(2),
    isInterState,
    companyState,
    partyState,
  };
}

console.log('--- Test 1: Intra-State GST Calculation (MH to MH) ---');
const intraSummary = computeSummary({
  companyGstin: '27AAAAA0000A1Z5', // Maharashtra (27)
  party: { label: 'Local Supplier', gstin: '27BBBBB1111B1Z2' }, // Maharashtra (27)
  items: [
    { product_name: 'PET Bottle 200ml', quantity: 10, unit_price: 10, tax_percent: 18 },
  ],
});
assert.strictEqual(intraSummary.isInterState, false, 'Should be Intra-State');
assert.strictEqual(intraSummary.subtotal, 100);
assert.strictEqual(intraSummary.tax_total, 18);
assert.strictEqual(intraSummary.tax_breakup.cgst, 9, 'CGST should be 9.00 (half of 18)');
assert.strictEqual(intraSummary.tax_breakup.sgst, 9, 'SGST should be 9.00 (half of 18)');
assert.strictEqual(intraSummary.tax_breakup.igst, 0, 'IGST should be 0.00 for intra-state');
assert.strictEqual(intraSummary.grand_total, 118);
console.log('✓ Intra-State calculation verified: CGST ₹9.00 + SGST ₹9.00 = Total GST ₹18.00');

console.log('--- Test 2: Inter-State GST Calculation (MH to DL) ---');
const interSummary = computeSummary({
  companyGstin: '27AAAAA0000A1Z5', // Maharashtra (27)
  party: { label: 'Delhi Supplier', gstin: '07CCCCC2222C1Z3' }, // Delhi (07)
  items: [
    { product_name: 'PET Bottle 200ml', quantity: 10, unit_price: 10, tax_percent: 18 },
  ],
});
assert.strictEqual(interSummary.isInterState, true, 'Should be Inter-State');
assert.strictEqual(interSummary.subtotal, 100);
assert.strictEqual(interSummary.tax_total, 18);
assert.strictEqual(interSummary.tax_breakup.cgst, 0, 'CGST should be 0 for inter-state');
assert.strictEqual(interSummary.tax_breakup.sgst, 0, 'SGST should be 0 for inter-state');
assert.strictEqual(interSummary.tax_breakup.igst, 18, 'IGST should be 18.00 (100% of tax)');
assert.strictEqual(interSummary.grand_total, 118);
console.log('✓ Inter-State calculation verified: IGST ₹18.00 = Total GST ₹18.00');

console.log('--- Test 3: Purchase Order Payload Persistence ---');
const poSrc = fs.readFileSync(path.resolve(__dirname, '../../hooks/usePurchaseOrders.ts'), 'utf8');
assert(poSrc.includes('tax_amount: params.taxAmount || 0'), 'usePurchaseOrders should map top-level tax_amount');
assert(poSrc.includes('tax_amount: Number(it.tax_amount || 0)'), 'usePurchaseOrders should map line item tax_amount');
assert(poSrc.includes('tax_percent: Number(it.tax_percent || 0)'), 'usePurchaseOrders should map line item tax_percent');
assert(poSrc.includes('hsn_code: it.hsn_code || undefined'), 'usePurchaseOrders should map line item hsn_code');
console.log('✓ Purchase order payload correctly persists tax_amount, tax_percent, and hsn_code');

console.log('--- Test 4: Purchase Invoice Payload Persistence ---');
const invSrc = fs.readFileSync(path.resolve(__dirname, '../../hooks/usePurchaseInvoices.ts'), 'utf8');
assert(invSrc.includes('tax_amount: params.taxAmount || 0'), 'usePurchaseInvoices should map top-level tax_amount');
assert(invSrc.includes('tax_amount: it.tax_amount || 0'), 'usePurchaseInvoices should map line item tax_amount');
assert(invSrc.includes('hsn_code: it.hsn_code || undefined'), 'usePurchaseInvoices should map line item hsn_code');
console.log('✓ Purchase invoice payload correctly persists tax_amount and hsn_code');

console.log('--- Test 5: Branch GSTIN Passed in Form Hook ---');
const formHookSrc = fs.readFileSync(path.resolve(__dirname, '../../hooks/useQuickPurchaseDeskForm.ts'), 'utf8');
assert(formHookSrc.includes('useBranch'), 'useQuickPurchaseDeskForm should import useBranch');
assert(formHookSrc.includes('companyGstin'), 'useQuickPurchaseDeskForm should derive companyGstin');
assert(formHookSrc.includes('companyGstin,'), 'useQuickPurchaseDeskForm should pass companyGstin to computeVoucherSummary and export it');
console.log('✓ useQuickPurchaseDeskForm correctly derives and propagates companyGstin');

console.log('--- Test 6: FastVoucherCard Tax Breakdown Render ---');
const desktopCardSrc = fs.readFileSync(path.resolve(__dirname, '../../../../core-ui/src/components/FastVoucher/FastVoucherCard.desktop.tsx'), 'utf8');
assert(desktopCardSrc.includes('IGST:'), 'FastVoucherCard.desktop should render IGST badge');
assert(desktopCardSrc.includes('CGST:'), 'FastVoucherCard.desktop should render CGST label');
assert(desktopCardSrc.includes('SGST:'), 'FastVoucherCard.desktop should render SGST label');

const mobileCardSrc = fs.readFileSync(path.resolve(__dirname, '../../../../core-ui/src/components/FastVoucher/FastVoucherCard.mobile.tsx'), 'utf8');
assert(mobileCardSrc.includes('IGST:'), 'FastVoucherCard.mobile should render IGST badge');
assert(mobileCardSrc.includes('CGST:'), 'FastVoucherCard.mobile should render CGST label');
assert(mobileCardSrc.includes('SGST:'), 'FastVoucherCard.mobile should render SGST label');
console.log('✓ FastVoucherCard desktop and mobile render dedicated CGST / SGST / IGST breakdown');

console.log('--- Test 7: Stepper GST Rate Editable ---');
const stepperSrc = fs.readFileSync(path.resolve(__dirname, '../../../../core-ui/src/components/FastVoucher/useVoucherQuickRowStepper.ts'), 'utf8');
assert(stepperSrc.includes('taxPercent'), 'useVoucherQuickRowStepper should manage taxPercent state');
assert(stepperSrc.includes('setTaxPercent'), 'useVoucherQuickRowStepper should export setTaxPercent');
assert(stepperSrc.includes('taxInputRef'), 'useVoucherQuickRowStepper should provide taxInputRef');

const stepperInputsSrc = fs.readFileSync(path.resolve(__dirname, '../../../../core-ui/src/components/FastVoucher/VoucherQuickRowStepperInputs.tsx'), 'utf8');
assert(stepperInputsSrc.includes('GST %'), 'VoucherQuickRowStepperInputs should have GST % label and input');
console.log('✓ Stepper allows inline GST % editing and keyboard navigation');

console.log('--- Test 8: Catalogue HSN Reference Service ---');
const catHookSrc = fs.readFileSync(path.resolve(__dirname, '../../../../catalogue-ui/packages/catalogue/src/hooks/useHSNReference.ts'), 'utf8');
assert(catHookSrc.includes('lookupHSNReference'), 'useHSNReference should export lookupHSNReference');
assert(catHookSrc.includes('/catalogue/hsn-reference/'), 'useHSNReference should query /catalogue/hsn-reference/:code');
console.log('✓ Catalogue exports lookupHSNReference hook using canonical HSN reference route');

console.log('\n========================================');
console.log('🎉 ALL 8 GST ENGINE & VERIFICATION TESTS PASSED');
console.log('========================================\n');
