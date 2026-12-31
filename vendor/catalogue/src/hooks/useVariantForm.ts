import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { apiClient, useToast, useFormDraft } from '@geeksman/core-ui';
import { fetchCatalogueProducts } from './useCatalogueMasterApi';
import { fetchCatalogueAttributes } from './useAttributesRepo';
import type {
  VariantFormData,
  GeneratedVariantItem,
  VariantFormPageProps,
} from '../components/VariantList/VariantFormPage.types';

export const createCatalogueVariant = (payload: any) =>
  apiClient.post('/catalogue/variants', payload);

export const fetchVariantById = (id: string) =>
  apiClient.get(`/catalogue/variants/${id}`);

export const updateVariantById = (id: string, payload: any) =>
  apiClient.put(`/catalogue/variants/${id}`, payload);

export const createVariantsBulk = (payload: any) =>
  apiClient.post('/catalogue/variants/bulk', payload);

export function useVariantFormPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const isEdit = !!id;
  const queryProductId = searchParams.get('productId') || '';

  const [loading, setLoading] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const [isBulkMode, setIsBulkMode] = useState(false);
  const [productsList, setProductsList] = useState<{ id: string; name: string }[]>([]);
  const [attributesList, setAttributesList] = useState<any[]>([]);
  const [bulkSelectedValues, setBulkSelectedValues] = useState<Record<string, string[]>>({});
  const [generatedVariants, setGeneratedVariants] = useState<GeneratedVariantItem[]>([]);

  const [formData, setFormData] = useState<VariantFormData>({
    productId: queryProductId,
    name: '',
    sku: '',
    description: '',
    barcodes: '',
    tags: '',
    weight: 0,
    dimensions: '',
    selectedAttrs: [],
    isBatchTrackingEnabled: false,
    isExpiryEnabled: false,
    isSerialTrackingEnabled: false,
    minOrderQuantity: 0,
    orderMultiple: 1,
    externalId: '',
    externalSource: '',
    videoUrl: '',
    mediaMetadata: null,
    isPricelistManaged: false,
    isBatchLevelPricingEnabled: false,
    imagePaths: [],
    mrp: 0,
    salePrice: 0,
    packings: [],
    status: 'Active',
  });

  const generatedVariantsRef = React.useRef(generatedVariants);
  useEffect(() => {
    generatedVariantsRef.current = generatedVariants;
  }, [generatedVariants]);

  const compositeDraftData = React.useMemo(
    () => ({ formData, isBulkMode, bulkSelectedValues, generatedVariants }),
    [formData, isBulkMode, bulkSelectedValues, generatedVariants],
  );

  const { hasDraft, draftTime, handleRestoreDraft, handleDismissDraft, handleClearDraft } = useFormDraft({
    formKey: 'catalogue-variant-create',
    formData: compositeDraftData,
    isEdit,
    onRestore: (draft: any) => {
      if (!draft) return;
      const restoredFormData = draft.formData || draft;
      setFormData((prev) => ({ ...prev, ...restoredFormData }));
      if (draft.isBulkMode !== undefined) setIsBulkMode(draft.isBulkMode);
      if (draft.bulkSelectedValues) setBulkSelectedValues(draft.bulkSelectedValues);
      if (draft.generatedVariants) setGeneratedVariants(draft.generatedVariants);
    },
  });

  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [prodRes, attrRes] = await Promise.all([
          fetchCatalogueProducts({ limit: 150 }).catch(() => null),
          fetchCatalogueAttributes(100).catch(() => null),
        ]);
        if (prodRes?.data?.data) {
          setProductsList(prodRes.data.data.map((p: any) => ({ id: String(p.id), name: p.name })));
        }
        if (attrRes?.data?.data) {
          setAttributesList(attrRes.data.data);
        }
      } catch (err) {
        console.error('Failed to load variant form metadata', err);
      }
    };
    fetchMetadata();
  }, []);

  useEffect(() => {
    if (!isEdit || !id) return;
    const loadVariant = async () => {
      setLoading(true);
      try {
        const res = await fetchVariantById(id);
        const v = res.data?.data;
        if (v) {
          setFormData({
            productId: String(v.product_id || ''),
            name: v.name || '',
            sku: v.sku_code || '',
            description: v.description || '',
            barcodes: (v.barcodes || []).join(', '),
            tags: (v.tags || []).join(', '),
            weight: v.weight || 0,
            dimensions: v.dimensions || '',
            selectedAttrs: (v.attributes || []).map((a: any) => ({
              attributeId: String(a.attribute_id),
              valueId: String(a.attribute_value_id),
            })),
            isBatchTrackingEnabled: !!v.is_batch_tracking_enabled,
            isExpiryEnabled: !!v.is_expiry_enabled,
            isSerialTrackingEnabled: !!v.is_serial_tracking_enabled,
            minOrderQuantity: v.min_order_quantity || 0,
            orderMultiple: v.order_multiple || 1,
            externalId: v.external_id || '',
            externalSource: v.external_source || '',
            videoUrl: v.video_url || '',
            mediaMetadata: v.media_metadata || null,
            isPricelistManaged: !!v.is_pricelist_managed,
            isBatchLevelPricingEnabled: !!v.is_batch_level_pricing_enabled,
            imagePaths: v.image_paths || [],
            mrp: v.mrp || 0,
            salePrice: v.sale_price || 0,
            packings: v.packings || [],
            status: v.status || 'Active',
          });
        }
      } catch (err: any) {
        showToast(err.response?.data?.message || 'Failed to fetch variant details', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadVariant();
  }, [id, isEdit]);

  useEffect(() => {
    if (!isBulkMode) return;
    const selectedAttrIds = Object.keys(bulkSelectedValues).filter(
      (attrId) => bulkSelectedValues[attrId] && bulkSelectedValues[attrId].length > 0,
    );
    if (selectedAttrIds.length === 0) {
      setGeneratedVariants([]);
      return;
    }

    const selectedProd = productsList.find((p) => p.id === formData.productId);
    const prodName = formData.name || selectedProd?.name || 'Variant';

    const combine = (
      index: number,
      current: Array<{ attrId: number; valId: number; attrName: string; valText: string }>,
    ): GeneratedVariantItem[] => {
      if (index === selectedAttrIds.length) {
        const attrTexts = current.map((c) => `${c.attrName}: ${c.valText}`);
        const variantName = `${prodName} (${current.map((c) => c.valText).join(' / ')})`;
        const attrMap: Record<number, number> = {};
        current.forEach((c) => {
          attrMap[c.attrId] = c.valId;
        });

        const existing = generatedVariantsRef.current.find((gv) => {
          if (!gv.attributes) return false;
          const keysA = Object.keys(attrMap);
          const keysB = Object.keys(gv.attributes);
          if (keysA.length !== keysB.length) return false;
          return keysA.every((k) => Number(gv.attributes[Number(k)]) === Number(attrMap[Number(k)]));
        });

        if (existing) {
          return [{ ...existing, name: existing.name || variantName, attrTexts, attributes: attrMap }];
        }

        const skuSuffix = current.map((c) => c.valText.substring(0, 3).toUpperCase().replace(/\s+/g, '')).join('-');
        const defaultSku = `${prodName ? prodName.substring(0, 3).toUpperCase() : 'SKU'}-${skuSuffix}`;
        return [
          {
            name: variantName,
            sku: defaultSku,
            hsn: '',
            weight: formData.weight || 0,
            dimensions: formData.dimensions || '',
            barcodes: formData.barcodes || '',
            attributes: attrMap,
            attrTexts,
            is_batch_tracking_enabled: formData.isBatchTrackingEnabled,
            is_expiry_enabled: formData.isBatchTrackingEnabled && !!formData.isExpiryEnabled,
            is_serial_tracking_enabled: formData.isSerialTrackingEnabled,
            is_pricelist_managed: formData.isPricelistManaged,
            is_batch_level_pricing_enabled: formData.isBatchLevelPricingEnabled,
            minOrderQuantity: formData.minOrderQuantity,
            orderMultiple: formData.orderMultiple,
            image_paths: formData.imagePaths,
            mrp: formData.mrp,
            sale_price: formData.salePrice,
            packings: formData.packings,
          },
        ];
      }

      const attrId = selectedAttrIds[index];
      const attrObj = attributesList.find((a) => String(a.id) === attrId);
      const attrName = attrObj ? attrObj.name : 'Attr';
      const valIds = bulkSelectedValues[attrId];

      let results: GeneratedVariantItem[] = [];
      valIds.forEach((vId) => {
        const valObj = attrObj ? attrObj.values?.find((v: any) => String(v.id) === vId) : null;
        const valText = valObj ? valObj.value : 'Val';
        results = results.concat(
          combine(index + 1, [...current, { attrId: Number(attrId), valId: Number(vId), attrName, valText }]),
        );
      });
      return results;
    };

    setGeneratedVariants(combine(0, []));
  }, [bulkSelectedValues, formData.name, formData.productId, isBulkMode, attributesList, productsList]);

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

  const handleChange = (fields: Partial<VariantFormData>) => {
    setFormData((prev) => ({ ...prev, ...fields }));
    setIsDirty(true);
  };

  const proceedCancel = () => {
    const currentParams = new URLSearchParams(window.location.search);
    currentParams.delete('highlightedId');
    const searchString = currentParams.toString();
    navigate(`/variants${searchString ? '?' + searchString : ''}`);
  };

  const handleCancel = () => {
    if (isDirty) {
      setShowDiscardConfirm(true);
      return;
    }
    proceedCancel();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.productId) {
      showToast('Please select a Parent Product', 'error');
      return;
    }
    setLoading(true);
    try {
      let savedId = id;
      if (isBulkMode && generatedVariants.length > 0) {
        const bulkPayload = {
          variants: generatedVariants.map((gv) => {
            const mappedAttributes: Record<string, string> = {};
            if (gv.attributes) {
              Object.entries(gv.attributes).forEach(([attrId, valId]) => {
                if (attrId !== undefined && valId !== undefined && valId !== null) {
                  mappedAttributes[String(attrId)] = String(valId);
                }
              });
            }
            return {
              product_id: formData.productId,
              name: gv.name,
              sku_code: gv.sku,
              description: formData.description,
              barcodes: gv.barcodes ? gv.barcodes.split(',').map((s) => s.trim()).filter(Boolean) : [],
              image_paths: gv.image_paths || formData.imagePaths || [],
              weight: Number(gv.weight) || 0,
              dimensions: gv.dimensions || '',
              attributes: mappedAttributes,
              is_batch_tracking_enabled: gv.is_batch_tracking_enabled ?? formData.isBatchTrackingEnabled,
              is_expiry_enabled:
                (gv.is_batch_tracking_enabled ?? formData.isBatchTrackingEnabled)
                  ? (gv.is_expiry_enabled ?? formData.isExpiryEnabled)
                  : false,
              is_serial_tracking_enabled: gv.is_serial_tracking_enabled ?? formData.isSerialTrackingEnabled,
              min_order_quantity: Number(gv.min_order_quantity ?? gv.minOrderQuantity) || 0,
              order_multiple: Number(gv.order_multiple ?? gv.orderMultiple) || 1,
              external_id: formData.externalId || null,
              external_source: formData.externalSource || null,
              video_url: formData.videoUrl || null,
              media_metadata: formData.mediaMetadata,
              is_pricelist_managed: gv.is_pricelist_managed ?? formData.isPricelistManaged,
              is_batch_level_pricing_enabled: gv.is_batch_level_pricing_enabled ?? formData.isBatchLevelPricingEnabled,
              mrp: Number(gv.mrp) || 0,
              sale_price: Number(gv.sale_price) || 0,
              packings: gv.packings || formData.packings || [],
              status: formData.status || 'Active',
            };
          }),
        };
        const res = await createVariantsBulk(bulkPayload);
        const createdList = res.data?.data;
        if (Array.isArray(createdList) && createdList.length > 0) {
          savedId = String(createdList[0]?.id || 'new');
        }
        showToast('Variants auto-generated successfully', 'success');
      } else {
        const attrMap: Record<string, string> = {};
        formData.selectedAttrs.forEach((a) => {
          if (a.attributeId && a.valueId) attrMap[a.attributeId] = a.valueId;
        });
        const barcodesArray = formData.barcodes ? formData.barcodes.split(',').map((s) => s.trim()).filter(Boolean) : [];
        const tagsArray = formData.tags ? formData.tags.split(',').map((s) => s.trim()).filter(Boolean) : [];
        const payload = {
          product_id: formData.productId,
          name: formData.name,
          sku_code: formData.sku,
          description: formData.description,
          barcodes: barcodesArray,
          tags: tagsArray,
          image_paths: formData.imagePaths,
          weight: Number(formData.weight) || 0,
          dimensions: formData.dimensions,
          attributes: attrMap,
          is_batch_tracking_enabled: formData.isBatchTrackingEnabled,
          is_expiry_enabled: formData.isBatchTrackingEnabled && !!formData.isExpiryEnabled,
          is_serial_tracking_enabled: formData.isSerialTrackingEnabled,
          min_order_quantity: Number(formData.minOrderQuantity) || 0,
          order_multiple: Number(formData.orderMultiple) || 1,
          external_id: formData.externalId || null,
          external_source: formData.externalSource || null,
          video_url: formData.videoUrl || null,
          media_metadata: formData.mediaMetadata,
          is_pricelist_managed: formData.isPricelistManaged,
          is_batch_level_pricing_enabled: formData.isBatchLevelPricingEnabled,
          mrp: Number(formData.mrp) || 0,
          sale_price: Number(formData.salePrice) || 0,
          packings: formData.packings,
          status: formData.status || 'Active',
        };
        if (isEdit && id) {
          await updateVariantById(id, payload);
          showToast('Variant updated successfully', 'success');
        } else {
          const res = await createCatalogueVariant(payload);
          savedId = String(res.data?.data?.id || 'new');
          showToast('Variant created successfully', 'success');
        }
      }
      setIsDirty(false);
      await handleClearDraft();
      const currentParams = new URLSearchParams(window.location.search);
      currentParams.set('highlightedId', savedId || 'new');
      navigate(`/variants?${currentParams.toString()}`);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save variant', 'error');
    } finally {
      setLoading(false);
    }
  };

  const viewProps: VariantFormPageProps = {
    isEdit,
    id,
    loading,
    formData,
    setFormData,
    handleChange,
    productsList,
    attributesList,
    isBulkMode,
    setIsBulkMode,
    bulkSelectedValues,
    setBulkSelectedValues,
    generatedVariants,
    setGeneratedVariants,
    handleSubmit,
    handleCancel,
    hasDraft,
    draftTime,
    handleRestoreDraft,
    handleDismissDraft,
  };

  return {
    viewProps,
    showDiscardConfirm,
    setShowDiscardConfirm,
    proceedCancel,
  };
}
