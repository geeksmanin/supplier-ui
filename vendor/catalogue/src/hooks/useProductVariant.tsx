import React, { useState, useCallback, useEffect } from 'react';
import { VoucherLineItem } from '@geeksman/core-ui';
import { ProductVariantMatrixModal } from '../components/ProductVariantMatrixModal';
import { fetchCatalogueVariants, fetchCatalogueVariantById } from '../services/catalogueService';

export interface ProductVariantDetails {
  id: string;
  product_id?: string;
  name: string;
  sku_code: string;
  barcode?: string;
  mrp: number;
  sale_price: number;
  tax_rate?: number;
  image_urls: string[];
  primary_image_url?: string;
  attributes?: Array<{ name: string; value: string }>;
  packings?: Array<{ name: string; size: number; is_default: boolean }>;
  is_active: boolean;
}

export interface LineToResolve {
  id?: string | number;
  variant_id?: string;
  sku?: string;
  product_name_snapshot?: string;
}

export interface UseProductVariantOptions {
  variantId?: string;
  onAddVariants?: (items: VoucherLineItem[]) => void;
  onCloseMatrix?: () => void;
}

export interface UseVariantMatrixModalOptions {
  onAddVariants: (items: VoucherLineItem[]) => void;
  onClose?: () => void;
}

export interface UseVariantMatrixModalReturn {
  isOpen: boolean;
  isLoading: boolean;
  activeProduct: any | null;
  openVariantMatrix: (productOrId: any) => Promise<void>;
  closeVariantMatrix: () => void;
  renderVariantMatrixModal: () => React.ReactNode;
}

// Global in-memory caches shared across hook instances (Rule 15 Zero Duplicate Fetching)
const variantMemoryCache = new Map<string, ProductVariantDetails>();
const variantBarcodeCache = new Map<string, ProductVariantDetails>();
const variantSKUCache = new Map<string, ProductVariantDetails>();

export const mapApiVariant = (raw: any): ProductVariantDetails => {
  const rawImages: string[] = [
    ...(Array.isArray(raw.image_paths) ? raw.image_paths : []),
    ...(Array.isArray(raw.media_paths) ? raw.media_paths : []),
    ...(Array.isArray(raw.images) ? raw.images.map((im: any) => im?.url || im) : []),
    raw.image_url,
    raw.thumbnail,
  ].filter(Boolean);

  const primaryImage = rawImages[0] || '';

  return {
    id: String(raw.id || raw.variant_id),
    product_id: raw.product_id ? String(raw.product_id) : undefined,
    name: raw.name || raw.title || 'Variant',
    sku_code: raw.sku_code || raw.sku || '',
    barcode: raw.barcode || (Array.isArray(raw.barcodes) ? raw.barcodes[0] : undefined),
    mrp: Number(raw.mrp || raw.sale_price || 0),
    sale_price: Number(raw.sale_price || raw.price || raw.mrp || 0),
    tax_rate: Number(raw.tax_rate || raw.tax_percent || 0),
    image_urls: rawImages,
    primary_image_url: primaryImage,
    attributes: Array.isArray(raw.attributes)
      ? raw.attributes.map((a: any) => ({ name: a.name || a.attribute_name, value: a.value || a.attribute_value }))
      : [],
    packings: Array.isArray(raw.packings) ? raw.packings : [],
    is_active: raw.is_active !== false,
  };
};

const cacheVariant = (item: ProductVariantDetails) => {
  if (item.id) variantMemoryCache.set(String(item.id), item);
  if (item.barcode) variantBarcodeCache.set(item.barcode.trim(), item);
  if (item.sku_code) variantSKUCache.set(item.sku_code.trim().toLowerCase(), item);
};

export function useProductVariant(options?: string | UseProductVariantOptions) {
  const resolvedOptions: UseProductVariantOptions =
    typeof options === 'string' ? { variantId: options } : options || {};
  const { variantId, onAddVariants, onCloseMatrix } = resolvedOptions;

  const [variant, setVariant] = useState<ProductVariantDetails | null>(
    variantId && variantMemoryCache.has(variantId) ? variantMemoryCache.get(variantId)! : null
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Variant Matrix state
  const [isMatrixOpen, setIsMatrixOpen] = useState(false);
  const [isMatrixLoading, setIsMatrixLoading] = useState(false);
  const [activeProduct, setActiveProduct] = useState<any | null>(null);

  // 1. Exact Variant Fetcher by ID
  const fetchVariant = useCallback(async (id: string): Promise<ProductVariantDetails | null> => {
    const cleanId = String(id).trim();
    if (!cleanId) return null;

    if (variantMemoryCache.has(cleanId)) {
      const cached = variantMemoryCache.get(cleanId)!;
      setVariant(cached);
      return cached;
    }

    setLoading(true);
    setError(null);
    try {
      let raw = await fetchCatalogueVariantById(cleanId);
      if (!raw) {
        const res = await fetchCatalogueVariants({ product_id: cleanId, limit: 1 });
        const list = Array.isArray(res?.data) ? res.data : res?.data?.items || [];
        raw = list[0] || null;
      }
      if (raw) {
        const mapped = mapApiVariant(raw);
        cacheVariant(mapped);
        setVariant(mapped);
        return mapped;
      }
      return null;
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch variant');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // 2. Exact Barcode Lookup
  const getVariantByBarcode = useCallback(async (barcode: string): Promise<ProductVariantDetails | null> => {
    const cleanBarcode = barcode.trim();
    if (!cleanBarcode) return null;

    if (variantBarcodeCache.has(cleanBarcode)) {
      return variantBarcodeCache.get(cleanBarcode)!;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await fetchCatalogueVariants({ barcode: cleanBarcode, limit: 1 });
      const raw = data?.data;
      const list = Array.isArray(raw) ? raw : raw?.items || [];
      if (list.length > 0) {
        const mapped = mapApiVariant(list[0]);
        cacheVariant(mapped);
        return mapped;
      }
      return null;
    } catch (err: any) {
      setError(err?.message || 'Failed to resolve variant by barcode');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // 3. Exact SKU Lookup
  const getVariantBySKU = useCallback(async (sku: string): Promise<ProductVariantDetails | null> => {
    const cleanSKU = sku.trim().toLowerCase();
    if (!cleanSKU) return null;

    if (variantSKUCache.has(cleanSKU)) {
      return variantSKUCache.get(cleanSKU)!;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetchCatalogueVariants({ search: sku.trim(), limit: 5 });
      const list = res?.data || res || [];
      const matched = Array.isArray(list)
        ? list.find((v: any) => String(v.sku_code || v.sku || '').trim().toLowerCase() === cleanSKU)
        : null;
      if (matched) {
        const mapped = mapApiVariant(matched);
        cacheVariant(mapped);
        return mapped;
      }
      return null;
    } catch (err: any) {
      setError(err?.message || 'Failed to resolve variant by SKU');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // 4. Batch / Multi-Line Variant Resolution
  const resolveVariants = useCallback(
    async (linesToResolve: LineToResolve[]) => {
      const results = await Promise.allSettled(
        linesToResolve.map(async (line) => {
          if (line.variant_id && line.variant_id !== '0' && line.variant_id !== 'undefined') {
            const v = await fetchVariant(line.variant_id);
            if (v) return { line, variant: v };
          }
          if (line.sku) {
            const v = await getVariantBySKU(line.sku);
            if (v) return { line, variant: v };
          }
          return null;
        })
      );

      const resolvedVariants: ProductVariantDetails[] = [];
      const nameMap: Record<string, string> = {};

      results.forEach((r) => {
        if (r.status === 'fulfilled' && r.value) {
          const { line, variant } = r.value;
          resolvedVariants.push(variant);
          const pName = variant.name;
          if (pName) {
            if (line.id) nameMap[String(line.id)] = pName;
            if (line.variant_id) nameMap[String(line.variant_id)] = pName;
            if (line.sku) nameMap[String(line.sku)] = pName;
          }
        }
      });

      return { resolvedVariants, nameMap };
    },
    [fetchVariant, getVariantBySKU]
  );

  // 5. Variant Matrix Multi-Select Modal Management
  const closeVariantMatrix = useCallback(() => {
    setIsMatrixOpen(false);
    setActiveProduct(null);
    setIsMatrixLoading(false);
    onCloseMatrix?.();
  }, [onCloseMatrix]);

  const openVariantMatrix = useCallback(async (productOrId: any) => {
    if (!productOrId) return;

    if (typeof productOrId === 'string') {
      setIsMatrixLoading(true);
      setIsMatrixOpen(true);
      try {
        const res = await fetchCatalogueVariants({ product_id: productOrId, limit: 200 });
        const list = Array.isArray(res?.data) ? res.data : res?.data?.items || [];
        const first = list[0];
        setActiveProduct({
          ...(first?.product || {}),
          id: productOrId,
          name: first?.product?.name || first?.product_name || 'Product',
          variants: list,
        });
      } catch (err) {
        console.error('Failed to load product for variant matrix', err);
        setIsMatrixOpen(false);
      } finally {
        setIsMatrixLoading(false);
      }
      return;
    }

    const hasVariants = Array.isArray(productOrId.variants) && productOrId.variants.length > 0;
    if (hasVariants) {
      setActiveProduct(productOrId);
      setIsMatrixOpen(true);
      return;
    }

    const productId = productOrId.id || productOrId.product_id;
    if (productId) {
      setActiveProduct(productOrId);
      setIsMatrixOpen(true);
      setIsMatrixLoading(true);
      try {
        const res = await fetchCatalogueVariants({ product_id: productId, limit: 200 });
        const list = Array.isArray(res?.data) ? res.data : res?.data?.items || [];
        setActiveProduct({ ...productOrId, variants: list.length > 0 ? list : productOrId.variants || [] });
      } catch (err) {
        console.warn('Could not fetch detailed variants for product, using shallow object:', err);
      } finally {
        setIsMatrixLoading(false);
      }
    } else {
      setActiveProduct(productOrId);
      setIsMatrixOpen(true);
    }
  }, []);

  const handleAddVariants = useCallback(
    (items: VoucherLineItem[]) => {
      onAddVariants?.(items);
      closeVariantMatrix();
    },
    [onAddVariants, closeVariantMatrix]
  );

  const renderVariantMatrixModal = useCallback(() => {
    if (!isMatrixOpen || !activeProduct) return null;

    return (
      <ProductVariantMatrixModal
        key={activeProduct.id || 'matrix'}
        isOpen={isMatrixOpen}
        product={activeProduct}
        onClose={closeVariantMatrix}
        onAddVariants={handleAddVariants}
      />
    );
  }, [isMatrixOpen, activeProduct, closeVariantMatrix, handleAddVariants]);

  const getPrimaryImageUrl = useCallback((v?: ProductVariantDetails | null): string => {
    if (!v) return '';
    return v.primary_image_url || (Array.isArray(v.image_urls) ? v.image_urls[0] : '') || '';
  }, []);

  const clearVariantCache = useCallback(() => {
    variantMemoryCache.clear();
    variantBarcodeCache.clear();
    variantSKUCache.clear();
  }, []);

  useEffect(() => {
    if (variantId) {
      fetchVariant(variantId);
    }
  }, [variantId, fetchVariant]);

  return {
    // Single variant
    variant,
    loading,
    error,
    fetchVariant,
    getVariantByBarcode,
    getVariantBySKU,

    // Batch multi-line resolution
    resolveVariants,

    // Matrix Modal
    isMatrixOpen,
    isOpen: isMatrixOpen, // backwards-compatible alias
    isMatrixLoading,
    isLoading: isMatrixLoading, // backwards-compatible alias
    activeProduct,
    openVariantMatrix,
    closeVariantMatrix,
    renderVariantMatrixModal,

    // Utilities
    getPrimaryImageUrl,
    clearVariantCache,
  };
}
