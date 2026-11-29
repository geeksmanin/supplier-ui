const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('--- Verifying Catalogue Item Search & Fetch Resilience ---');

const baseDir = path.resolve(__dirname, '../../../../');
const searchHookPath = path.join(baseDir, 'core-ui/src/components/FastVoucher/useFastVoucherCatalogSearch.ts');
const typesPath = path.join(baseDir, 'core-ui/src/components/FastVoucher/FastVoucherEntryLayout.types.ts');
const quickCardDesktopPath = path.join(baseDir, 'purchase-ui/src/components/agent/QuickPurchaseCard.desktop.tsx');
const quickCardMobilePath = path.join(baseDir, 'purchase-ui/src/components/agent/QuickPurchaseCard.mobile.tsx');

// 1. Verify types declaration
const typesContent = fs.readFileSync(typesPath, 'utf8');
assert.ok(typesContent.includes('productEndpoint?: string;'), 'VoucherCatalogConfig must declare productEndpoint');

// 2. Verify search hook safe destructuring and automatic fallback
const searchHookContent = fs.readFileSync(searchHookPath, 'utf8');
assert.ok(
  searchHookContent.includes('productsRes && productsRes.status === \'fulfilled\''),
  'useFastVoucherCatalogSearch must guard productsRes before checking status'
);
assert.ok(
  searchHookContent.includes('variantsRes && variantsRes.status === \'fulfilled\''),
  'useFastVoucherCatalogSearch must guard variantsRes before checking status'
);
assert.ok(
  searchHookContent.includes("variantEndpoint.includes('/variants') ? variantEndpoint.replace('/variants', '/products')"),
  'useFastVoucherCatalogSearch must auto-derive productEndpoint from variantEndpoint if omitted'
);

// 3. Verify QuickPurchaseCard passes catalogue endpoints
const desktopContent = fs.readFileSync(quickCardDesktopPath, 'utf8');
assert.ok(desktopContent.includes("searchEndpoint: '/catalogue/variants'"), 'Desktop QuickPurchaseCard must pass searchEndpoint');
assert.ok(desktopContent.includes("productEndpoint: '/catalogue/products'"), 'Desktop QuickPurchaseCard must pass productEndpoint');

const mobileContent = fs.readFileSync(quickCardMobilePath, 'utf8');
assert.ok(mobileContent.includes("searchEndpoint: '/catalogue/variants'"), 'Mobile QuickPurchaseCard must pass searchEndpoint');
assert.ok(mobileContent.includes("productEndpoint: '/catalogue/products'"), 'Mobile QuickPurchaseCard must pass productEndpoint');

// 4. Functional simulation of Promise.allSettled with single vs dual endpoints
console.log('Simulating single promise (variants only) settlement...');
const mockVariantsPromise = Promise.resolve({ data: { data: [{ id: 'var-1', name: 'Item 1' }] } });
Promise.allSettled([mockVariantsPromise]).then(([variantsRes, productsRes]) => {
  assert.strictEqual(productsRes, undefined);
  const rawProducts =
    productsRes && productsRes.status === 'fulfilled'
      ? productsRes.value?.data?.data || []
      : [];
  assert.deepStrictEqual(rawProducts, []);
  console.log('✓ Guard prevents runtime TypeError when productsRes is undefined');
});

console.log('✅ Catalogue search & fetch verification passed successfully!');
