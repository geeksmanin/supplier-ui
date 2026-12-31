import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useToast, useMediaQuery, useFormDraft } from '@geeksman/core-ui';
import { useOrganisations } from '@geeksman/contacts';
import { fetchCatalogueBrands, fetchCatalogueCategories, useAttributesRepo } from '@geeksman/catalogue';
import { fetchVendorProductById, createVendorProduct, updateVendorProduct } from './useSupplierVendorProducts';
import { SupplierProductFormProps, VariantForm } from '../components/SupplierProductForm.types';

const EMPTY_FORM_STATE = {
  name: '',
  description: '',
  brandName: '',
  category: '',
  isActive: true,
  selectedVendor: '',
  variants: [{ name: '', sku_code: '', price: 0, min_order_qty: 1, packings: '[]' }] as VariantForm[],
  hasVariants: false,
  activeAttributeIds: [] as string[],
  bulkSelectedValues: {} as Record<string, string[]>,
};

const DRAFT_KEY = 'supplier-product-new';

export function useSupplierProductForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const isEdit = !!id;

  const { organisations } = useOrganisations({ baseFilter: { organisationType: 'supplier' }, limit: 100 });
  const { listAttributes, createAttribute, getAttributeById } = useAttributesRepo();

  const [isDirty, setIsDirty] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Core Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [brandName, setBrandName] = useState('');
  const [category, setCategory] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [selectedVendor, setSelectedVendor] = useState('');

  const [variants, setVariants] = useState<VariantForm[]>([
    { name: '', sku_code: '', price: 0, min_order_qty: 1, packings: '[]' },
  ]);

  // Catalogue options alignment
  const [brandsList, setBrandsList] = useState<any[]>([]);
  const [categoriesList, setCategoriesList] = useState<any[]>([]);
  const [localAttributesList, setLocalAttributesList] = useState<any[]>([]);

  const [hasVariants, setHasVariants] = useState(false);
  const [activeAttributeIds, setActiveAttributeIds] = useState<string[]>([]);
  const [bulkSelectedValues, setBulkSelectedValues] = useState<Record<string, string[]>>({});

  const [showAddAttributeInline, setShowAddAttributeInline] = useState(false);
  const [inlineAttrName, setInlineAttrName] = useState('');
  const [inlineAttrValues, setInlineAttrValues] = useState('');

  const suppliers = useMemo(
    () =>
      (organisations || []).map((s: any) => ({
        value: String(s.id),
        label: s.display_name || s.name || s.legal_name || 'Unnamed Supplier',
      })),
    [organisations]
  );

  // ── Draft helpers ──────────────────────────────────────────────────────────

  const formSnapshot = useMemo(
    () => ({
      name,
      description,
      brandName,
      category,
      isActive,
      selectedVendor,
      variants,
      hasVariants,
      activeAttributeIds,
      bulkSelectedValues,
    }),
    [name, description, brandName, category, isActive, selectedVendor, variants, hasVariants, activeAttributeIds, bulkSelectedValues]
  );

  const resetFormToDefaults = useCallback(() => {
    setName(EMPTY_FORM_STATE.name);
    setDescription(EMPTY_FORM_STATE.description);
    setBrandName(EMPTY_FORM_STATE.brandName);
    setCategory(EMPTY_FORM_STATE.category);
    setIsActive(EMPTY_FORM_STATE.isActive);
    setSelectedVendor(EMPTY_FORM_STATE.selectedVendor);
    setVariants([...EMPTY_FORM_STATE.variants]);
    setHasVariants(EMPTY_FORM_STATE.hasVariants);
    setActiveAttributeIds([...EMPTY_FORM_STATE.activeAttributeIds]);
    setBulkSelectedValues({ ...EMPTY_FORM_STATE.bulkSelectedValues });
    setIsDirty(false);
  }, []);

  const restoreDraftData = useCallback((data: typeof formSnapshot) => {
    setName(data.name ?? '');
    setDescription(data.description ?? '');
    setBrandName(data.brandName ?? '');
    setCategory(data.category ?? '');
    setIsActive(data.isActive ?? true);
    setSelectedVendor(data.selectedVendor ?? '');
    setVariants(data.variants?.length ? data.variants : EMPTY_FORM_STATE.variants);
    setHasVariants(data.hasVariants ?? false);
    setActiveAttributeIds(data.activeAttributeIds ?? []);
    setBulkSelectedValues(data.bulkSelectedValues ?? {});
    setIsDirty(true);
  }, []);

  const { hasDraft, draftTime, handleRestoreDraft, handleDismissDraft, handleClearDraft } = useFormDraft({
    formKey: DRAFT_KEY,
    formData: formSnapshot,
    isEdit,
    onRestore: restoreDraftData,
    onClear: resetFormToDefaults,
  });

  const handleClearForm = useCallback(() => {
    setShowClearConfirm(true);
  }, []);

  const confirmClearForm = useCallback(async () => {
    setShowClearConfirm(false);
    await handleClearDraft();
    resetFormToDefaults();
    showToast('Form cleared', 'success');
  }, [handleClearDraft, resetFormToDefaults, showToast]);

  // Fetch catalogue metadata lists
  useEffect(() => {
    fetchCatalogueBrands({ limit: 100 })
      .then((res: any) => setBrandsList(res.data?.data || []))
      .catch(() => {});

    fetchCatalogueCategories({ limit: 100 })
      .then((res: any) => setCategoriesList(res.data?.data || []))
      .catch(() => {});

    listAttributes()
      .then((list) => setLocalAttributesList(list || []))
      .catch(() => {});
  }, [listAttributes]);

  // Fetch details if edit mode
  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchVendorProductById(id)
      .then((res: any) => {
        const data = res.data.data;
        setName(data.name);
        setDescription(data.description || '');
        setBrandName(data.brand_name || '');
        setCategory(data.category || '');
        setIsActive(data.is_active);
        setSelectedVendor(data.vendor_id || '');
        if (data.variants && data.variants.length > 0) {
          setVariants(
            data.variants.map((v: any) => ({
              id: v.id,
              name: v.name,
              sku_code: v.sku_code,
              price: v.price,
              min_order_qty: v.min_order_qty,
              packings: JSON.stringify(v.packings || []),
            }))
          );
        }
      })
      .catch(() => showToast('Failed to load product details', 'error'))
      .finally(() => setLoading(false));
  }, [id, showToast]);

  // Combo generator for attributes
  const generateCombinations = useCallback(() => {
    const selectedAttrIds = Object.keys(bulkSelectedValues).filter(
      (attrId) => activeAttributeIds.includes(attrId) && bulkSelectedValues[attrId] && bulkSelectedValues[attrId].length > 0
    );
    if (selectedAttrIds.length === 0) return;

    const prodName = name || 'Product';

    const combine = (index: number, current: Array<{ attrName: string; valText: string }>) => {
      if (index === selectedAttrIds.length) {
        const variantName = `${prodName} (${current.map((c) => c.valText).join(' / ')})`;
        const skuSuffix = current.map((c) => c.valText.substring(0, 3).toUpperCase().replace(/\s+/g, '')).join('-');
        const defaultSku = `${name ? name.substring(0, 3).toUpperCase() : 'SKU'}-${skuSuffix}`;

        return [
          {
            name: variantName,
            sku_code: defaultSku,
            price: 0,
            min_order_qty: 1,
            packings: '[]',
          },
        ];
      }

      const attrId = selectedAttrIds[index];
      const attrObj = localAttributesList.find((a) => String(a.id) === attrId);
      const attrName = attrObj ? attrObj.name : 'Attr';
      const valIds = bulkSelectedValues[attrId];

      let results: any[] = [];
      valIds.forEach((vId) => {
        const valObj = attrObj ? attrObj.values.find((v: any) => String(v.id) === vId) : null;
        const valText = valObj ? valObj.value : 'Val';
        results = results.concat(combine(index + 1, [...current, { attrName, valText }]));
      });

      return results;
    };

    const combos = combine(0, []);
    setVariants(combos);
  }, [bulkSelectedValues, activeAttributeIds, localAttributesList, name]);

  useEffect(() => {
    if (hasVariants) {
      generateCombinations();
    }
  }, [hasVariants, bulkSelectedValues, activeAttributeIds, generateCombinations]);

  const handleAddAttributeInline = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!inlineAttrName.trim() || !inlineAttrValues.trim()) return;

    const valuesArray = inlineAttrValues
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
    if (valuesArray.length === 0) return;

    try {
      const createRes = await createAttribute({
        name: inlineAttrName.trim(),
        values: valuesArray,
      });
      const newAttrId = createRes.data?.data?.id;
      if (!newAttrId) {
        showToast('Failed to create custom attribute', 'error');
        return;
      }

      const newAttr = await getAttributeById(newAttrId);
      if (!newAttr || !newAttr.values) return;

      setLocalAttributesList((prev) => [...prev, newAttr]);
      setBulkSelectedValues((prev) => ({
        ...prev,
        [String(newAttr.id)]: newAttr.values.map((v: any) => String(v.id)),
      }));
      setActiveAttributeIds((prev) => [...prev, String(newAttr.id)]);
      showToast('Custom attribute saved successfully!', 'success');

      setInlineAttrName('');
      setInlineAttrValues('');
      setShowAddAttributeInline(false);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save attribute', 'error');
    }
  };

  // Dirty state browser warning
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const handleAddVariant = () => {
    setVariants([...variants, { name: '', sku_code: '', price: 0, min_order_qty: 1, packings: '[]' }]);
    setIsDirty(true);
  };

  const handleRemoveVariant = (index: number) => {
    setVariants(variants.filter((_, idx) => idx !== index));
    setIsDirty(true);
  };

  const handleVariantChange = (index: number, field: keyof VariantForm, value: any) => {
    const updated = [...variants];
    updated[index] = { ...updated[index], [field]: value };
    setVariants(updated);
    setIsDirty(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Product name is required', 'error');
      return;
    }
    if (!selectedVendor) {
      showToast('Supplier is required', 'error');
      return;
    }

    setSubmitting(true);

    const payload = {
      name,
      description,
      brand_name: brandName,
      category,
      is_active: isActive,
      vendor_id: selectedVendor,
      variants: variants.map((v) => {
        let pkgs = [];
        try {
          pkgs = JSON.parse(v.packings || '[]');
        } catch {
          pkgs = [];
        }
        return {
          id: v.id,
          name: v.name,
          sku_code: v.sku_code,
          price: Number(v.price),
          min_order_qty: Number(v.min_order_qty),
          packings: pkgs,
        };
      }),
    };

    const request = id ? updateVendorProduct(id, payload) : createVendorProduct(payload);

    request
      .then(async (res: any) => {
        showToast(id ? 'Product updated successfully' : 'Product created successfully', 'success');
        setIsDirty(false);
        if (!isEdit) await handleClearDraft();
        const savedId = res?.data?.data?.id || id;
        const returnParams = new URLSearchParams(searchParams.toString());
        if (savedId) returnParams.set('highlightedId', String(savedId));
        navigate(`/purchase/supplier-products?${returnParams.toString()}`);
      })
      .catch((err) => {
        showToast(err.response?.data?.error || 'Failed to save product', 'error');
      })
      .finally(() => setSubmitting(false));
  };

  const handleCancel = () => {
    if (isDirty) {
      setShowCancelConfirm(true);
      return;
    }
    navigate(`/purchase/supplier-products?${searchParams.toString()}`);
  };

  const confirmCancel = () => {
    setShowCancelConfirm(false);
    setIsDirty(false);
    navigate(`/purchase/supplier-products?${searchParams.toString()}`);
  };

  const formProps: SupplierProductFormProps = {
    id,
    isEdit,
    loading,
    submitting,
    name,
    setName: (v) => {
      setName(v);
      setIsDirty(true);
    },
    description,
    setDescription: (v) => {
      setDescription(v);
      setIsDirty(true);
    },
    brandName,
    setBrandName: (v) => {
      setBrandName(v);
      setIsDirty(true);
    },
    category,
    setCategory: (v) => {
      setCategory(v);
      setIsDirty(true);
    },
    isActive,
    setIsActive: (v) => {
      setIsActive(v);
      setIsDirty(true);
    },
    selectedVendor,
    setSelectedVendor: (v) => {
      setSelectedVendor(v);
      setIsDirty(true);
    },
    suppliers,
    variants,
    setVariants,
    brandsList,
    categoriesList,
    localAttributesList,
    activeAttributeIds,
    setActiveAttributeIds,
    bulkSelectedValues,
    setBulkSelectedValues,
    hasVariants,
    setHasVariants,
    showAddAttributeInline,
    setShowAddAttributeInline,
    inlineAttrName,
    setInlineAttrName,
    inlineAttrValues,
    setInlineAttrValues,
    handleAddVariant,
    handleRemoveVariant,
    handleVariantChange,
    handleSubmit,
    handleCancel,
    handleAddAttributeInline,
    hasDraft,
    draftTime,
    handleRestoreDraft,
    handleDismissDraft,
    handleClearForm,
  };

  return {
    isDesktop,
    formProps,
    showClearConfirm,
    setShowClearConfirm,
    confirmClearForm,
    showCancelConfirm,
    setShowCancelConfirm,
    confirmCancel,
  };
}
