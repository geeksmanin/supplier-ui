import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useToast } from '@geeksman/core-ui';
import {
  createCatalogueProduct,
  fetchCatalogueBrands,
  fetchCatalogueCategories,
  fetchCatalogueGroups,
} from './useCatalogueMasterApi';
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
  const [productType, setProductType] = useState(initialValues?.product_type || 'GOODS');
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
    setProductType(initialValues?.product_type || 'GOODS');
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
        const payload: Record<string, any> = {
          name: trimmedName,
          product_type: productType || 'GOODS',
          category_id: categoryId || undefined,
          group_id: groupId || undefined,
          brand_id: brandId || undefined,
          unit: unit.trim() || 'PCS',
          sku: sku.trim() || undefined,
          hsn: hsn.trim() || undefined,
          gst_rate: gstRate ? Number(gstRate) : undefined,
          tax_percent: gstRate ? Number(gstRate) : undefined,
          mrp: mrp ? Number(mrp) : 0,
          sale_price: salePrice ? Number(salePrice) : 0,
          purchase_price: purchasePrice ? Number(purchasePrice) : 0,
          description: description.trim() || undefined,
          is_active: true,
        };
        const res = await createCatalogueProduct(payload);
        const raw = res?.data?.data || res?.data;
        const prod = raw?.product || raw;
        const created = {
          ...prod,
          name: prod?.name || trimmedName,
          variants: raw?.variants || prod?.variants || [],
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
