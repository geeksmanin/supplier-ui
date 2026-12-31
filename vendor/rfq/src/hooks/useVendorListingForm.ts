import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useToast } from '@geeksman/core-ui';
import {
  fetchCatalogueBrands,
  fetchCatalogueCategories,
  useAttributesRepo,
} from '@geeksman/catalogue';
import {
  fetchVendorProductById,
  createVendorProduct,
  updateVendorProduct,
} from './useSupplierVendorProducts';

export interface VendorPacking {
  name: string;
  size: number;
  is_default: boolean;
  remarks?: string;
}

export interface VendorVariant {
  id?: number;
  name: string;
  sku_code: string;
  price: number;
  min_order_qty: number;
  packings: VendorPacking[];
  media_paths?: string[];
  attributes?: Record<number, number>;
  attrTexts?: string[];
}

const EMPTY_VARIANT: VendorVariant = {
  name: '',
  sku_code: '',
  price: 0,
  min_order_qty: 1,
  packings: [],
  media_paths: [],
};

export function useVendorListingForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const { fetchAttributes } = useAttributesRepo();

  const isEdit = !!id;

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [brandName, setBrandName] = useState('');
  const [category, setCategory] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [imagePaths, setImagePaths] = useState<string[]>([]);

  const [hasVariants, setHasVariants] = useState(false);
  const [attributesList, setAttributesList] = useState<any[]>([]);
  const [activeAttributeIds, setActiveAttributeIds] = useState<string[]>([]);
  const [bulkSelectedValues, setBulkSelectedValues] = useState<Record<string, string[]>>({});
  const [generatedVariants, setGeneratedVariants] = useState<VendorVariant[]>([{ ...EMPTY_VARIANT }]);

  const [brandsList, setBrandsList] = useState<Array<{ value: string; label: string }>>([]);
  const [categoriesList, setCategoriesList] = useState<Array<{ value: string; label: string }>>([]);

  useEffect(() => {
    fetchAttributes()
      .then((data) => {
        if (Array.isArray(data)) setAttributesList(data);
      })
      .catch((err) => console.error(err));

    fetchCatalogueBrands({ limit: 100 })
      .then((res) =>
        setBrandsList((res.data?.data || []).map((b: any) => ({ value: b.name, label: b.name })))
      )
      .catch((err) => console.error(err));

    fetchCatalogueCategories({ limit: 100 })
      .then((res) =>
        setCategoriesList((res.data?.data || []).map((c: any) => ({ value: c.name, label: c.name })))
      )
      .catch((err) => console.error(err));
  }, [fetchAttributes]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchVendorProductById(id)
      .then((res: any) => {
        const d = res.data?.data;
        if (!d) return;
        setName(d.name || '');
        setDescription(d.description || '');
        setBrandName(d.brand_name || '');
        setCategory(d.category || '');
        setIsActive(d.is_active ?? true);
        setImagePaths(d.media_paths || []);

        const hasAttr = d.variants?.some(
          (v: any) => v.attributes && Object.keys(v.attributes).length > 0
        );
        setHasVariants(hasAttr);
        if (hasAttr && d.variants) {
          const newBulkSelectedValues: Record<string, string[]> = {};
          const newActiveAttrIds = new Set<string>();
          d.variants.forEach((v: any) => {
            if (v.attributes) {
              Object.entries(v.attributes).forEach(([attrId, valId]) => {
                newActiveAttrIds.add(String(attrId));
                if (!newBulkSelectedValues[attrId]) newBulkSelectedValues[attrId] = [];
                if (!newBulkSelectedValues[attrId].includes(String(valId))) {
                  newBulkSelectedValues[attrId].push(String(valId));
                }
              });
            }
          });
          setActiveAttributeIds(Array.from(newActiveAttrIds));
          setBulkSelectedValues(newBulkSelectedValues);
        }

        if (d.variants && d.variants.length > 0) {
          setGeneratedVariants(
            d.variants.map((v: any) => ({
              id: v.id,
              name: v.name || '',
              sku_code: v.sku_code || '',
              price: v.price || 0,
              min_order_qty: v.min_order_qty || 1,
              packings: v.packings || [],
              media_paths: v.media_paths || [],
            }))
          );
        } else {
          setGeneratedVariants([{ ...EMPTY_VARIANT }]);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!hasVariants) {
      setGeneratedVariants([{ ...EMPTY_VARIANT }]);
      return;
    }

    const selectedAttrIds = Object.keys(bulkSelectedValues).filter(
      (attrId) =>
        activeAttributeIds.includes(attrId) &&
        bulkSelectedValues[attrId] &&
        bulkSelectedValues[attrId].length > 0
    );

    if (selectedAttrIds.length === 0) {
      setGeneratedVariants([]);
      return;
    }

    const combine = (
      index: number,
      current: Array<{ attrId: number; valId: number; attrName: string; valText: string }>
    ): VendorVariant[] => {
      if (index === selectedAttrIds.length) {
        const attrTexts = current.map((c) => `${c.attrName}: ${c.valText}`);
        const variantName = `${name || 'Product'} (${current.map((c) => c.valText).join(' / ')})`;
        const attrMap: Record<number, number> = {};
        current.forEach((c) => {
          attrMap[c.attrId] = c.valId;
        });

        const skuSuffix = current
          .map((c) => c.valText.substring(0, 3).toUpperCase().replace(/\s+/g, ''))
          .join('-');
        const defaultSku = `${name ? name.substring(0, 3).toUpperCase() : 'SKU'}-${skuSuffix}`;

        return [
          {
            name: variantName,
            sku_code: defaultSku,
            price: 0,
            min_order_qty: 1,
            packings: [],
            media_paths: [],
            attributes: attrMap,
            attrTexts,
          },
        ];
      }

      const attrId = selectedAttrIds[index];
      const attrObj = attributesList.find((a) => String(a.id) === attrId);
      const attrName = attrObj ? attrObj.name : 'Attr';
      const valIds = bulkSelectedValues[attrId];

      let results: VendorVariant[] = [];
      valIds.forEach((vId) => {
        const valObj = attrObj ? attrObj.values?.find((v: any) => String(v.id) === vId) : null;
        const valText = valObj ? valObj.value : 'Val';
        results = results.concat(
          combine(index + 1, [
            ...current,
            { attrId: Number(attrId), valId: Number(vId), attrName, valText },
          ])
        );
      });

      return results;
    };

    setGeneratedVariants(combine(0, []));
  }, [bulkSelectedValues, name, hasVariants, attributesList, activeAttributeIds]);

  const handleVariantFieldChange = useCallback(
    (idx: number, key: keyof VendorVariant, value: any) => {
      setGeneratedVariants((prev) => {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], [key]: value };
        return copy;
      });
      setIsDirty(true);
    },
    []
  );

  const handleSave = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!name.trim()) {
        showToast('Product name is required', 'error');
        return;
      }

      const payload = {
        name,
        description,
        brand_name: brandName,
        category,
        is_active: isActive,
        media_paths: imagePaths,
        variants: generatedVariants.map((v) => ({
          ...(v.id ? { id: v.id } : {}),
          name: v.name,
          sku_code: v.sku_code,
          price: Number(v.price),
          min_order_qty: Number(v.min_order_qty),
          packings: v.packings || [],
          media_paths: v.media_paths || [],
        })),
      };

      setSaving(true);
      try {
        if (isEdit && id) {
          await updateVendorProduct(id, payload);
          showToast('Product updated successfully', 'success');
        } else {
          await createVendorProduct(payload);
          showToast('Product created successfully', 'success');
        }
        setIsDirty(false);
        navigate(`/products?${searchParams.toString()}`);
      } catch (err: any) {
        showToast(err?.response?.data?.message || 'Failed to save product', 'error');
      } finally {
        setSaving(false);
      }
    },
    [
      name,
      description,
      brandName,
      category,
      isActive,
      imagePaths,
      generatedVariants,
      isEdit,
      id,
      showToast,
      navigate,
      searchParams,
    ]
  );

  const handleBack = useCallback(() => {
    if (isDirty) {
      setConfirmDiscardOpen(true);
      return;
    }
    navigate(`/products?${searchParams.toString()}`);
  }, [isDirty, navigate, searchParams]);

  const confirmDiscard = useCallback(() => {
    setConfirmDiscardOpen(false);
    navigate(`/products?${searchParams.toString()}`);
  }, [navigate, searchParams]);

  const toggleAttribute = useCallback((attrId: string, active: boolean) => {
    setActiveAttributeIds((prev) =>
      active ? prev.filter((item) => item !== attrId) : [...prev, attrId]
    );
    setIsDirty(true);
  }, []);

  const toggleAttributeValue = useCallback((attrId: string, valId: string, valActive: boolean) => {
    setBulkSelectedValues((prev) => {
      const next = { ...prev };
      if (!next[attrId]) next[attrId] = [];
      next[attrId] = valActive
        ? next[attrId].filter((item) => item !== valId)
        : [...next[attrId], valId];
      return next;
    });
    setIsDirty(true);
  }, []);

  return {
    isEdit,
    loading,
    saving,
    name,
    setName: (v: string) => {
      setName(v);
      setIsDirty(true);
    },
    description,
    setDescription: (v: string) => {
      setDescription(v);
      setIsDirty(true);
    },
    brandName,
    setBrandName: (v: string) => {
      setBrandName(v);
      setIsDirty(true);
    },
    category,
    setCategory: (v: string) => {
      setCategory(v);
      setIsDirty(true);
    },
    isActive,
    setIsActive: (v: boolean) => {
      setIsActive(v);
      setIsDirty(true);
    },
    imagePaths,
    setImagePaths: (v: string[]) => {
      setImagePaths(v);
      setIsDirty(true);
    },
    hasVariants,
    setHasVariants: (v: boolean) => {
      setHasVariants(v);
      setIsDirty(true);
    },
    attributesList,
    activeAttributeIds,
    bulkSelectedValues,
    generatedVariants,
    brandsList,
    categoriesList,
    confirmDiscardOpen,
    setConfirmDiscardOpen,
    handleVariantFieldChange,
    handleSave,
    handleBack,
    confirmDiscard,
    toggleAttribute,
    toggleAttributeValue,
  };
}
