import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useToast } from '@geeksman/core-ui';
import {
  createCatalogueProduct,
  fetchCatalogueBrands,
  fetchCatalogueCategories,
  fetchCatalogueGroups,
  fetchCatalogueHsnMasters,
  fetchCatalogueProductById,
} from './useCatalogueMasterApi';
import { createCatalogueHsnMaster, invalidateHSNReferenceCache } from './useHSNReference';
import {
  QuickProductFieldConfig,
  QuickProductInitialValues,
  QuickProductOption,
} from '../components/QuickProductModal.types';

export interface UseQuickProductCreateOptions {
  isOpen: boolean;
  initialValues?: QuickProductInitialValues;
  fieldConfig?: QuickProductFieldConfig;
  fullFormUrl?: string;
  onSuccess: (created: any) => void;
  onClose: () => void;
}

function mapOptions(res: any): QuickProductOption[] {
  const rows = res?.data?.data || res?.data || [];
  return (Array.isArray(rows) ? rows : []).map((r: any) => ({
    id: String(r.id || r.ID || ''),
    name: r.name || r.label || '',
  }));
}

export function useQuickProductCreate({
  isOpen,
  initialValues,
  fieldConfig: overrides,
  fullFormUrl: customFullFormUrl,
  onSuccess,
  onClose,
}: UseQuickProductCreateOptions) {
  const { showToast } = useToast();

  const fieldConfig: Required<QuickProductFieldConfig> = useMemo(
    () => ({
      showProductType: true,
      showCategory: true,
      showGroup: true,
      showBrand: true,
      showUnit: true,
      showSku: true,
      showHsn: true,
      showGstRate: true,
      showMrp: true,
      showSalePrice: true,
      showPurchasePrice: true,
      showDescription: true,
      ...(overrides || {}),
    }),
    [overrides]
  );

  const [name, setName] = useState(initialValues?.name || '');
  const [productType, setProductType] = useState(initialValues?.product_type || 'product');
  const [categoryId, setCategoryId] = useState(initialValues?.category_id || '');
  const [groupId, setGroupId] = useState(initialValues?.group_id || '');
  const [brandId, setBrandId] = useState(initialValues?.brand_id || '');
  const [unit, setUnit] = useState(initialValues?.unit || 'PCS');
  const [sku, setSku] = useState(initialValues?.sku || '');
  const [hsn, setHsn] = useState(initialValues?.hsn || '');
  const [gstRate, setGstRate] = useState(
    initialValues?.gst_rate !== undefined ? String(initialValues.gst_rate) : ''
  );
  const [mrp, setMrp] = useState(initialValues?.mrp !== undefined ? String(initialValues.mrp) : '');
  const [salePrice, setSalePrice] = useState(
    initialValues?.sale_price !== undefined ? String(initialValues.sale_price) : ''
  );
  const [purchasePrice, setPurchasePrice] = useState(
    initialValues?.purchase_price !== undefined ? String(initialValues.purchase_price) : ''
  );
  const [description, setDescription] = useState(initialValues?.description || '');

  const [categories, setCategories] = useState<QuickProductOption[]>([]);
  const [groups, setGroups] = useState<QuickProductOption[]>([]);
  const [brands, setBrands] = useState<QuickProductOption[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wasOpenRef = useRef(false);

  useEffect(() => {
    const justOpened = isOpen && !wasOpenRef.current;
    wasOpenRef.current = isOpen;
    if (!justOpened) return;
    setName(initialValues?.name || '');
    setProductType(initialValues?.product_type || 'product');
    setCategoryId(initialValues?.category_id || '');
    setGroupId(initialValues?.group_id || '');
    setBrandId(initialValues?.brand_id || '');
    setUnit(initialValues?.unit || 'PCS');
    setSku(initialValues?.sku || '');
    setHsn(initialValues?.hsn || '');
    setGstRate(initialValues?.gst_rate !== undefined ? String(initialValues.gst_rate) : '');
    setMrp(initialValues?.mrp !== undefined ? String(initialValues.mrp) : '');
    setSalePrice(initialValues?.sale_price !== undefined ? String(initialValues.sale_price) : '');
    setPurchasePrice(
      initialValues?.purchase_price !== undefined ? String(initialValues.purchase_price) : ''
    );
    setDescription(initialValues?.description || '');
    setError(null);
  }, [isOpen, initialValues]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.querySelector('[data-select-dropdown]')) return;
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    Promise.all([
      fieldConfig.showCategory ? fetchCatalogueCategories({ limit: 100 }).catch(() => null) : Promise.resolve(null),
      fieldConfig.showGroup ? fetchCatalogueGroups({ limit: 100 }).catch(() => null) : Promise.resolve(null),
      fieldConfig.showBrand ? fetchCatalogueBrands({ limit: 100 }).catch(() => null) : Promise.resolve(null),
    ]).then(([catRes, grpRes, brdRes]) => {
      if (cancelled) return;
      if (catRes) setCategories(mapOptions(catRes));
      if (grpRes) setGroups(mapOptions(grpRes));
      if (brdRes) setBrands(mapOptions(brdRes));
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen, fieldConfig.showCategory, fieldConfig.showGroup, fieldConfig.showBrand]);

  const fullFormUrl = useMemo(() => {
    if (customFullFormUrl) return customFullFormUrl;
    const params = new URLSearchParams();
    if (name.trim()) params.set('name', name.trim());
    if (sku.trim()) params.set('sku', sku.trim());
    if (hsn.trim()) params.set('hsn', hsn.trim());
    const qs = params.toString();
    return qs ? `/catalogue/products/new?${qs}` : '/catalogue/products/new';
  }, [customFullFormUrl, name, sku, hsn]);

  const handleOpenFullForm = useCallback(() => {
    if (typeof window === 'undefined') return;
    const target = fullFormUrl.startsWith('#')
      ? fullFormUrl
      : `/#${fullFormUrl.startsWith('/') ? '' : '/'}${fullFormUrl}`;
    window.open(target, '_blank', 'noopener,noreferrer');
  }, [fullFormUrl]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const trimmedName = name.trim();
      if (!trimmedName) {
        setError('Product Name is required.');
        return;
      }

      setSaving(true);
      setError(null);
      try {
        const cleanHsn = hsn.trim();
        const numericGst = gstRate !== '' ? Number(gstRate) : undefined;
        let resolvedHsnId: string | null = null;
        if (cleanHsn) {
          try {
            const hsnRes = await fetchCatalogueHsnMasters({ search: cleanHsn, limit: 20 });
            const hsnRows = hsnRes?.data?.data || hsnRes?.data || [];
            const matchedHsn = Array.isArray(hsnRows)
              ? hsnRows.find((r: any) => String(r.code || r.hsn || '').trim() === cleanHsn)
              : null;
            if (matchedHsn?.id) {
              resolvedHsnId = String(matchedHsn.id);
            } else if (numericGst !== undefined && !Number.isNaN(numericGst)) {
              const createdHsnRes = await createCatalogueHsnMaster({
                code: cleanHsn,
                tax_rules: [{ tax_type: 'IGST', rate: numericGst }],
              }).catch(() => null);
              const createdHsn = createdHsnRes?.data?.data || createdHsnRes?.data;
              if (createdHsn?.id) {
                resolvedHsnId = String(createdHsn.id);
              }
              invalidateHSNReferenceCache(cleanHsn);
            }
          } catch {
            // Non-blocking: proceed with hsn_code even if master lookup fails
          }
        }

        const cleanType = productType || 'product';
        const cleanUnit = unit.trim() || 'PCS';
        const cleanSku = sku.trim();
        const numericMrp = mrp ? Number(mrp) : 0;
        const numericSalePrice = salePrice ? Number(salePrice) : 0;
        const numericPurchasePrice = purchasePrice ? Number(purchasePrice) : 0;

        const payload: Record<string, any> = {
          name: trimmedName,
          product_type: cleanType,
          category_id: categoryId || null,
          group_id: groupId || null,
          brand_id: brandId || null,
          unit: cleanUnit,
          sku_code: cleanSku || '',
          hsn: cleanHsn || '',
          hsn_code: cleanHsn || '',
          hsn_id: resolvedHsnId,
          mrp: numericMrp,
          sale_price: numericSalePrice,
          custom_fields: numericPurchasePrice > 0 ? { purchase_price: numericPurchasePrice } : {},
          description: description.trim() || '',
          is_refillable: cleanType === 'refillable',
          is_returnable_container: cleanType === 'container',
          is_active: true,
        };
        const res = await createCatalogueProduct(payload);
        const raw = res?.data?.data || res?.data;
        const createdId = String(raw?.id || raw?.ID || raw?.product?.id || '');
        let fullProd: any = raw?.product || raw || {};
        if (createdId) {
          try {
            const detailRes = await fetchCatalogueProductById(createdId);
            const detailData = detailRes?.data?.data || detailRes?.data;
            if (detailData) {
              fullProd = detailData;
            }
          } catch {
            // Fallback to partial create response
          }
        }

        const rawVariants = Array.isArray(fullProd?.variants) ? fullProd.variants : [];
        const enrichedVariants = rawVariants.map((v: any) => ({
          ...v,
          unit: v.unit || fullProd?.unit || cleanUnit,
          sku_code: v.sku_code || cleanSku || '',
          hsn: v.hsn || fullProd?.hsn_code || cleanHsn || '',
          mrp: v.mrp ?? numericMrp,
          sale_price: v.sale_price ?? numericSalePrice,
          purchase_price: numericPurchasePrice > 0 ? numericPurchasePrice : v.purchase_price,
          tax_percent: numericGst !== undefined && !Number.isNaN(numericGst) ? numericGst : v.tax_percent,
        }));

        const created = {
          ...fullProd,
          id: createdId || fullProd?.id || fullProd?.ID,
          name: fullProd?.name || trimmedName,
          unit: fullProd?.unit || cleanUnit,
          sku_code: fullProd?.sku_code || cleanSku || '',
          hsn_code: fullProd?.hsn_code || cleanHsn || '',
          mrp: fullProd?.mrp ?? numericMrp,
          sale_price: fullProd?.sale_price ?? numericSalePrice,
          purchase_price: numericPurchasePrice > 0 ? numericPurchasePrice : fullProd?.purchase_price,
          gst_rate: numericGst !== undefined && !Number.isNaN(numericGst) ? numericGst : undefined,
          tax_percent: numericGst !== undefined && !Number.isNaN(numericGst) ? numericGst : undefined,
          variants: enrichedVariants,
        };
        showToast('Product created successfully', 'success');
        onSuccess(created);
        onClose();
      } catch (err: any) {
        const msg =
          err?.response?.data?.message || err?.response?.data?.error || err?.message || 'Failed to create product';
        setError(msg);
      } finally {
        setSaving(false);
      }
    },
    [
      name,
      productType,
      categoryId,
      groupId,
      brandId,
      unit,
      sku,
      hsn,
      gstRate,
      mrp,
      salePrice,
      purchasePrice,
      description,
      showToast,
      onSuccess,
      onClose,
    ]
  );

  const handleFormKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLFormElement>) => {
      if (e.key !== 'Enter') return;
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        void handleSubmit(e as unknown as React.FormEvent);
        return;
      }
      if (e.shiftKey) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (
        target.closest('[data-select-dropdown]') ||
        target.closest('[data-select-container]') ||
        target.tagName === 'BUTTON'
      ) {
        return;
      }
      if (target.tagName === 'INPUT') {
        const focusables = Array.from(
          e.currentTarget.querySelectorAll<HTMLElement>(
            'input:not([disabled]):not([type="hidden"]), [data-select-container] [tabindex="0"]'
          )
        );
        const idx = focusables.indexOf(target);
        if (idx >= 0 && idx < focusables.length - 1) {
          e.preventDefault();
          focusables[idx + 1].focus();
        }
      }
    },
    [handleSubmit]
  );

  return {
    fieldConfig,
    name,
    setName,
    productType,
    setProductType,
    categoryId,
    setCategoryId,
    categories,
    groupId,
    setGroupId,
    groups,
    brandId,
    setBrandId,
    brands,
    unit,
    setUnit,
    sku,
    setSku,
    hsn,
    setHsn,
    gstRate,
    setGstRate,
    mrp,
    setMrp,
    salePrice,
    setSalePrice,
    purchasePrice,
    setPurchasePrice,
    description,
    setDescription,
    saving,
    error,
    handleOpenFullForm,
    handleSubmit,
    handleFormKeyDown,
  };
}
