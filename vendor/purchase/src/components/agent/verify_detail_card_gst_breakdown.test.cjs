const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('--- Verifying Purchase Detail Card GST Breakdown & Supplier Tax Badges (Issue #85) ---');

const baseDir = path.resolve(__dirname, '../../../../');
const coreTaxEnginePath = path.join(baseDir, 'core-ui/src/components/FastVoucher/voucherTaxEngine.ts');
const agentHookPath = path.join(baseDir, 'purchase-ui/src/hooks/usePurchaseAgent.ts');
const desktopViewPath = path.join(baseDir, 'purchase-ui/src/components/agent/PurchaseAgentView.desktop.tsx');
const mobileViewPath = path.join(baseDir, 'purchase-ui/src/components/agent/PurchaseAgentView.mobile.tsx');
const cssPath = path.join(baseDir, 'purchase-ui/src/components/agent/PurchaseAgent.css');

// 1. Verify GST_STATE_MAP and getStateNameFromGstin in voucherTaxEngine.ts
console.log('--- Test 1: GST State Dictionary & State Name Derivation ---');
const taxEngineContent = fs.readFileSync(coreTaxEnginePath, 'utf8');
assert.ok(taxEngineContent.includes('export const GST_STATE_MAP: Record<string, string>'), 'voucherTaxEngine must export GST_STATE_MAP');
assert.ok(taxEngineContent.includes("'33': 'Tamil Nadu'"), 'GST_STATE_MAP must map 33 to Tamil Nadu');
assert.ok(taxEngineContent.includes("'27': 'Maharashtra'"), 'GST_STATE_MAP must map 27 to Maharashtra');
assert.ok(taxEngineContent.includes("'07': 'Delhi'"), 'GST_STATE_MAP must map 07 to Delhi');
assert.ok(taxEngineContent.includes('export function getStateNameFromGstin'), 'voucherTaxEngine must export getStateNameFromGstin');
console.log('✓ GST state dictionary and resolver verified successfully');

// 2. Verify PurchaseAgentDoc & usePurchaseAgent Data Normalization
console.log('--- Test 2: Purchase Agent Hook Normalization & State Scoping ---');
const agentHookContent = fs.readFileSync(agentHookPath, 'utf8');
assert.ok(agentHookContent.includes('supplierGstin?: string'), 'PurchaseAgentDoc must declare supplierGstin');
assert.ok(agentHookContent.includes('supplierState?: string'), 'PurchaseAgentDoc must declare supplierState');
assert.ok(agentHookContent.includes('subtotal: number'), 'PurchaseAgentDoc must declare subtotal');
assert.ok(agentHookContent.includes('taxAmount: number'), 'PurchaseAgentDoc must declare taxAmount');
assert.ok(agentHookContent.includes('isInterState?: boolean'), 'PurchaseAgentDoc must declare isInterState');
assert.ok(agentHookContent.includes('getStateNameFromGstin(supplierGstin)'), 'normalizedOrders must resolve supplier state from GSTIN');
assert.ok(agentHookContent.includes('getOrganisationById'), 'usePurchaseAgent must support asynchronous organisation lookup for missing GSTIN');
console.log('✓ Purchase Agent document normalization & enrichment verified');

// 3. Verify Desktop Detail Card UI Elements
console.log('--- Test 3: Desktop Detail Card Header & Pricing Breakdown Table ---');
const desktopViewContent = fs.readFileSync(desktopViewPath, 'utf8');
assert.ok(desktopViewContent.includes('purchase-desk-supply-type-badge'), 'Desktop view must render supply type badge');
assert.ok(desktopViewContent.includes("selectedDoc.isInterState ? 'Inter-State (IGST)' : 'Intra-State (CGST + SGST)'"), 'Desktop view must differentiate Inter-State vs Intra-State');
assert.ok(desktopViewContent.includes('purchase-desk-gstin-chip'), 'Desktop view must render supplier GSTIN chip');
assert.ok(desktopViewContent.includes('purchase-desk-gstin-unregistered'), 'Desktop view must render unregistered chip fallback');
assert.ok(desktopViewContent.includes('Taxable Subtotal:'), 'Desktop table must render Taxable Subtotal row');
assert.ok(desktopViewContent.includes('IGST'), 'Desktop table must render IGST tax row');
assert.ok(desktopViewContent.includes('CGST (50%)'), 'Desktop table must render CGST split row');
assert.ok(desktopViewContent.includes('SGST (50%)'), 'Desktop table must render SGST split row');
assert.ok(desktopViewContent.includes('Net Payable Total:'), 'Desktop table must render Net Payable Total row');
console.log('✓ Desktop detail card header and pricing table footer verified');

// 4. Verify Mobile Detail Card UI Elements
console.log('--- Test 4: Mobile Detail Card Header & Financial Breakdown ---');
const mobileViewContent = fs.readFileSync(mobileViewPath, 'utf8');
assert.ok(mobileViewContent.includes('purchase-desk-supply-type-badge'), 'Mobile view must render supply type badge');
assert.ok(mobileViewContent.includes("selectedDoc.isInterState ? 'Inter-State (IGST)' : 'Intra-State (CGST + SGST)'"), 'Mobile view must differentiate Inter-State vs Intra-State');
assert.ok(mobileViewContent.includes('purchase-mobile-card-gstin'), 'Mobile view must render supplier GSTIN meta row');
assert.ok(mobileViewContent.includes('purchase-mobile-financial-breakdown'), 'Mobile view must render itemized financial pricing breakdown');
assert.ok(mobileViewContent.includes('Taxable Subtotal:'), 'Mobile view must display Taxable Subtotal');
assert.ok(mobileViewContent.includes('Net Payable Total:'), 'Mobile view must display Net Payable Total');
console.log('✓ Mobile detail card header and financial breakdown verified');

// 5. Verify CSS Rules in PurchaseAgent.css
console.log('--- Test 5: CSS Stylesheets Integrity ---');
const cssContent = fs.readFileSync(cssPath, 'utf8');
assert.ok(cssContent.includes('.purchase-desk-supply-type-badge'), 'CSS must define .purchase-desk-supply-type-badge');
assert.ok(cssContent.includes('.purchase-desk-supply-type-badge.intra'), 'CSS must define .purchase-desk-supply-type-badge.intra');
assert.ok(cssContent.includes('.purchase-desk-supply-type-badge.inter'), 'CSS must define .purchase-desk-supply-type-badge.inter');
assert.ok(cssContent.includes('.purchase-desk-gstin-chip'), 'CSS must define .purchase-desk-gstin-chip');
assert.ok(cssContent.includes('.purchase-desk-table-subtotal-row'), 'CSS must define .purchase-desk-table-subtotal-row');
assert.ok(cssContent.includes('.purchase-desk-table-tax-row'), 'CSS must define .purchase-desk-table-tax-row');
assert.ok(cssContent.includes('.purchase-mobile-financial-breakdown'), 'CSS must define .purchase-mobile-financial-breakdown');
console.log('✓ All CSS styles verified');

console.log('================================================================');
console.log('🎉 ALL 5 DETAIL CARD GST BREAKDOWN & BADGE VERIFICATION TESTS PASSED');
console.log('================================================================');
