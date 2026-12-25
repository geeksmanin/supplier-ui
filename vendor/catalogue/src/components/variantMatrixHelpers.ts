import { resolveCatalogPackagings } from '@geeksman/core-ui';
import { VariantRowState, parseVariantAttributes } from './ProductVariantMatrixModal.types';

export function mergeVariantList(rawVariants: any[], addedVariants: any[]): any[] {
  if (addedVariants.length === 0) return rawVariants;
  const seen = new Set(
    rawVariants.map((v: any, idx: number) =>
      String(v?.id || v?.variant_id || v?.ID || v?.sku_code || v?.sku || idx)
    )
  );
  const extra = addedVariants.filter((v: any, idx: number) => {
    const vId = String(v?.id || v?.variant_id || v?.ID || v?.sku_code || v?.sku || `added-${idx}`);
    if (seen.has(vId)) return false;
    seen.add(vId);
    return true;
  });
  return [...rawVariants, ...extra];
}

export function buildVariantRowStates(
  variants: any[],
  product: any,
  prevMap?: Map<string, VariantRowState>
): VariantRowState[] {
  return variants.map((v: any, idx: number) => {
    const vId = String(v.id || v.variant_id || v.ID || v.sku_code || v.sku || idx);
    const prev = prevMap?.get(vId);
    const attrsList = parseVariantAttributes(v);
    const price = Number(
      v.purchase_rate ??
        v.unit_cost ??
        v.sale_price ??
        v.salePrice ??
        v.price ??
        v.selling_price ??
        v.mrp ??
        product?.sale_price ??
        product?.price ??
        0
    );

    return {
      id: vId,
      name: v.name || (product?.name ? `${product.name} - ${v.sku_code || 'Variant'}` : v.sku_code || 'Variant'),
      sku_code: v.sku_code || v.sku || '',
      attributes: attrsList.length > 0 ? attrsList : (prev?.attributes || []),
      mrp: Number(v.mrp || price),
      unit_price: prev && prev.unit_price > 0 ? prev.unit_price : price,
      sale_price: Number(v.sale_price ?? v.salePrice ?? price),
      quantity: prev !== undefined ? prev.quantity : 0,
      selected: prev !== undefined ? prev.selected : false,
      packagings: resolveCatalogPackagings(v, product).packagings,
      rawVariant: v,
    };
  });
}
