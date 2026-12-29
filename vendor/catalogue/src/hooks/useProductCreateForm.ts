import React, { useState, useEffect } from 'react';
import { useToast } from '@geeksman/core-ui';
import { createCatalogueAttribute, fetchCatalogueAttributeById } from './useCatalogueMasterApi';
import type { Product, MetadataItem } from '../components/ProductList/ProductList.types';

export const useProductCreateForm = (params: {
  attributesList: any[];
  brandsList: MetadataItem[];
  categoriesList: MetadataItem[];
  groupsList: MetadataItem[];
  editingProduct: Product | null;
  setEditingProduct: (val: Product | null) => void;
  setIsCreateOpen: (val: boolean) => void;
  onSaveProduct: (payload: any) => Promise<void>;
  onNavigate?: (path: string) => void;
}) => {
  const { attributesList, brandsList, categoriesList, groupsList, editingProduct, setEditingProduct, setIsCreateOpen, onSaveProduct, onNavigate } = params;
  const { showToast } = useToast();
  const navigate = (path: string) => onNavigate?.(path);
  const [activeFormTab, setActiveFormTab] = useState<'general' | 'category' | 'tracking'>('general');

  // Local attribute list to allow adding inline attributes dynamically
  const [localAttributesList, setLocalAttributesList] = useState<any[]>([]);
  const [activeAttributeIds, setActiveAttributeIds] = useState<string[]>([]);

  useEffect(() => {
    if (attributesList) {
      setLocalAttributesList(attributesList);
    }
  }, [attributesList]);

  // Variants support inside Product Creation
  const [hasVariants, setHasVariants] = useState(false);
  const [bulkSelectedValues, setBulkSelectedValues] = useState<Record<string, string[]>>({});
  const [generatedVariants, setGeneratedVariants] = useState<Array<{
    id?: number;
    name: string;
    sku: string;
    sku_code?: string;
    price: number;
    hsn: string;
    weight: number;
    dimensions: string;
    attributes: Record<number, number>;
    attrTexts: string[];
    description?: string;
    image_paths?: string[];
    custom_fields?: any;
    barcodes?: string;
    tags?: string;
    is_batch_tracking_enabled?: boolean;
    is_expiry_enabled?: boolean;
    is_serial_tracking_enabled?: boolean;
    is_pricelist_managed?: boolean;
    is_batch_level_pricing_enabled?: boolean;
    min_order_quantity?: number;
    order_multiple?: number;
    mrp?: number;
    sale_price?: number;
    external_id?: string;
    external_source?: string;
    video_url?: string;
    media_metadata?: any;
    is_active?: boolean;
    stock?: number;
    packings?: Array<{ name: string; size: number; is_default: boolean; remarks: string }>;
  }>>([]);

  // Inline Attribute Creator state
  const [showAddAttributeInline, setShowAddAttributeInline] = useState(false);
  const [inlineAttrName, setInlineAttrName] = useState('');
  const [inlineAttrValues, setInlineAttrValues] = useState('');

  // Form state (Root fields only)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    product_type: 'product',
    brand_id: '',
    category_id: '',
    group_id: '',
    is_batch_tracking_enabled: false,
    is_expiry_enabled: false,
    is_serial_tracking_enabled: false,
    barcodes: '',
    tags: '',
    hsn: '',
    is_active: true,
    is_pricelist_managed: false,
    is_batch_level_pricing_enabled: false,
    is_price_tax_inclusive: false,
    min_order_quantity: 0,
    order_multiple: 1,
    mrp: 0,
    sale_price: 0,
    sku: '',
    packings: [] as Array<{ name: string; size: number; is_default: boolean; remarks: string }>,
    image_paths: [] as string[],
  });

  // Live count of combinations that will be generated from current attribute chip selections
  const pendingCombinationCount = React.useMemo(() => {
    const selectedAttrIds = Object.keys(bulkSelectedValues).filter(id => 
      activeAttributeIds.includes(id) && bulkSelectedValues[id] && bulkSelectedValues[id].length > 0
    );
    if (selectedAttrIds.length === 0) return 0;
    return selectedAttrIds.reduce((acc, id) => acc * (bulkSelectedValues[id]?.length || 0), 1);
  }, [bulkSelectedValues, activeAttributeIds]);

  // Non-destructive Cartesian Product generation: appends new combinations to existing variants
  const handleGenerateAndAddCombinations = () => {
    const selectedAttrIds = Object.keys(bulkSelectedValues).filter(id => 
      activeAttributeIds.includes(id) && bulkSelectedValues[id] && bulkSelectedValues[id].length > 0
    );
    if (selectedAttrIds.length === 0) {
      showToast('Please select at least one attribute and value to generate combinations', 'warning');
      return;
    }

    const prodName = formData.name || 'Product';

    const combine = (index: number, current: Array<{ attrId: number; valId: number; attrName: string; valText: string }>) => {
      if (index === selectedAttrIds.length) {
        const attrTexts = current.map(c => `${c.attrName}: ${c.valText}`);
        const variantName = `${prodName} (${current.map(c => c.valText).join(' / ')})`;
        const attrMap: Record<number, number> = {};
        current.forEach(c => { attrMap[c.attrId] = c.valId; });

        const skuSuffix = current.map(c => c.valText.substring(0, 3).toUpperCase().replace(/\s+/g, '')).join('-');
        const defaultSku = `${formData.name ? formData.name.substring(0, 3).toUpperCase() : 'SKU'}-${skuSuffix}`;

        return [{
          name: variantName,
          sku: defaultSku,
          sku_code: defaultSku,
          description: '',
          image_paths: [],
          custom_fields: {},
          attributes: attrMap,
          attrTexts,
          hsn: formData.hsn || '',
          weight: 0,
          dimensions: '',
          barcodes: '',
          tags: '',
          is_batch_tracking_enabled: formData.is_batch_tracking_enabled,
          is_expiry_enabled: formData.is_batch_tracking_enabled && !!formData.is_expiry_enabled,
          is_serial_tracking_enabled: formData.is_serial_tracking_enabled,
          is_pricelist_managed: formData.is_pricelist_managed,
          is_batch_level_pricing_enabled: formData.is_batch_level_pricing_enabled,
          min_order_quantity: formData.min_order_quantity,
          order_multiple: formData.order_multiple,
          mrp: formData.mrp,
          sale_price: formData.sale_price,
          packings: [],
        }];
      }

      const attrId = selectedAttrIds[index];
      const attrObj = localAttributesList.find(a => String(a.id) === attrId);
      const attrName = attrObj ? attrObj.name : 'Attr';
      const valIds = bulkSelectedValues[attrId];
      
      let results: any[] = [];
      valIds.forEach(vId => {
        const valObj = attrObj ? attrObj.values.find((v: any) => String(v.id) === vId) : null;
        const valText = valObj ? valObj.value : 'Val';
        results = results.concat(combine(index + 1, [...current, { attrId: Number(attrId), valId: Number(vId), attrName, valText }]));
      });

      return results;
    };

    const newCombos = combine(0, []);

    setGeneratedVariants(prev => {
      const addedCombos: typeof newCombos = [];
      let duplicateCount = 0;

      newCombos.forEach(nc => {
        const ncAttrKeys = Object.keys(nc.attributes || {});
        const alreadyExists = prev.some(existing => {
          if (!existing.attributes) return false;
          const exAttrKeys = Object.keys(existing.attributes);
          if (ncAttrKeys.length !== exAttrKeys.length) return false;
          return ncAttrKeys.every(k => String((existing.attributes as any)[k]) === String((nc.attributes as any)[k]));
        });

        if (alreadyExists) {
          duplicateCount++;
        } else {
          addedCombos.push(nc);
        }
      });

      const updated = [...prev, ...addedCombos];

      if (addedCombos.length > 0) {
        if (duplicateCount > 0) {
          showToast(`Added ${addedCombos.length} new variant(s) (${duplicateCount} existing kept intact)`, 'success');
        } else {
          showToast(`Added ${addedCombos.length} variant(s) to the list`, 'success');
        }
      } else {
        showToast('All selected combinations already exist in the list', 'info');
      }

      return updated;
    });
  };

  const handleClearAttributeSelections = () => {
    setBulkSelectedValues({});
  };

  const handleClearAllVariants = () => {
    if (window.confirm('Are you sure you want to clear all variants?')) {
      setGeneratedVariants([]);
      showToast('All variants cleared', 'info');
    }
  };

  // Handle adding custom attribute inline
  const handleAddAttributeInline = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!inlineAttrName.trim() || !inlineAttrValues.trim()) return;

    const valuesArray = inlineAttrValues.split(',').map(v => v.trim()).filter(Boolean);
    if (valuesArray.length === 0) return;

    try {
      // 1. Create attribute and values in backend
      const createRes = await createCatalogueAttribute({
        name: inlineAttrName.trim(),
        values: valuesArray
      });
      const newAttrId = createRes.data?.data?.id;
      if (!newAttrId) {
        showToast('Failed to create custom attribute in database', 'error');
        return;
      }

      // 2. Fetch full attribute detail from backend to get GORM-assigned value IDs
      const detailRes = await fetchCatalogueAttributeById(newAttrId);
      const newAttr = detailRes.data?.data;
      if (!newAttr || !newAttr.values) {
        showToast('Failed to retrieve created attribute details from database', 'error');
        return;
      }

      // Add to local list
      const updatedList = [...localAttributesList, newAttr];
      setLocalAttributesList(updatedList);

      // Auto-select all values of the newly added attribute
      setBulkSelectedValues(prev => ({
        ...prev,
        [String(newAttr.id)]: newAttr.values.map((v: any) => String(v.id))
      }));

      // Auto-add to activeAttributeIds
      setActiveAttributeIds(prev => [...prev, String(newAttr.id)]);

      showToast('Custom attribute saved and added successfully!', 'success');

      // Reset inputs
      setInlineAttrName('');
      setInlineAttrValues('');
      setShowAddAttributeInline(false);
    } catch (err: any) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to save attribute in backend', 'error');
    }
  };


  // Pre-fill form when editingProduct changes
  useEffect(() => {
    if (editingProduct) {
      const brand = brandsList.find(b => b.name === editingProduct.brand);
      const category = categoriesList.find(c => c.name === editingProduct.category);
      const group = groupsList.find(g => g.name === editingProduct.group);
      const defaultHsn = (editingProduct.variants && editingProduct.variants.length > 0)
        ? editingProduct.variants[0].hsn
        : '';
      
      setFormData({
        name: editingProduct.name,
        description: editingProduct.description || '',
        product_type: editingProduct.productType || 'product',
        brand_id: editingProduct.brand_id || '',
        category_id: editingProduct.category_id || '',
        group_id: editingProduct.group_id || '',
        is_batch_tracking_enabled: editingProduct.isBatchTrackingEnabled || false,
        is_expiry_enabled: (editingProduct as any).isExpiryEnabled || false,
        is_serial_tracking_enabled: editingProduct.isSerialTrackingEnabled || false,
        barcodes: '',
        tags: editingProduct.tags.join(', '),
        hsn: defaultHsn,
        is_active: editingProduct.isActive !== false,
        is_pricelist_managed: editingProduct.isPricelistManaged || false,
        is_price_tax_inclusive: editingProduct.isPriceTaxInclusive || false,
        is_batch_level_pricing_enabled: editingProduct.isBatchLevelPricingEnabled || false,
        min_order_quantity: editingProduct.minOrderQuantity || 0,
        order_multiple: editingProduct.orderMultiple || 1,
        mrp: editingProduct.mrp || 0,
        sale_price: editingProduct.salePrice || 0,
        sku: editingProduct.skuCode || '',
        packings: editingProduct.packings || [],
        image_paths: editingProduct.imagePaths || [],
      });

      setHasVariants(editingProduct.variants && editingProduct.variants.length > 1);

      if (editingProduct.variants) {
        const mapped = editingProduct.variants.map(v => {
          const attributes: Record<number, number> = {};
          const attrTexts: string[] = [];
          if (v.rawAttributes) {
            v.rawAttributes.forEach(ra => {
              attributes[ra.attributeId] = ra.attributeValueId;
              attrTexts.push(`${ra.attributeName}: ${ra.value}`);
            });
          }
          return {
            id: v.id ? Number(v.id) : undefined,
            name: v.name || editingProduct.name,
            sku: v.sku,
            sku_code: v.sku,
            price: v.price || v.salePrice || 0,
            hsn: v.hsn || '',
            weight: v.weight || 0,
            dimensions: v.dimensions || '',
            attributes,
            attrTexts,
            description: v.name || '',
            image_paths: v.imagePaths || [],
            barcodes: v.barcodes ? v.barcodes.join(', ') : '',
            is_pricelist_managed: v.isPricelistManaged,
            is_batch_level_pricing_enabled: v.isBatchLevelPricingEnabled,
            mrp: v.mrp || 0,
            sale_price: v.salePrice || 0,
            min_order_quantity: v.minOrderQuantity || 0,
            order_multiple: v.orderMultiple || 1,
            external_id: v.externalId || '',
            external_source: v.externalSource || '',
            video_url: v.videoUrl || '',
            media_metadata: v.mediaMetadata || null,
            is_active: v.status !== 'inactive',
            packings: v.packings || [],
          };
        });
        setGeneratedVariants(mapped);

        // Populate bulkSelectedValues and activeAttributeIds
        const newBulkSelectedValues: Record<string, string[]> = {};
        const newActiveAttrIdsSet = new Set<string>();
        editingProduct.variants.forEach(v => {
          if (v.rawAttributes) {
            v.rawAttributes.forEach(ra => {
              const attrIdStr = String(ra.attributeId);
              newActiveAttrIdsSet.add(attrIdStr);
              if (!newBulkSelectedValues[attrIdStr]) {
                newBulkSelectedValues[attrIdStr] = [];
              }
              if (!newBulkSelectedValues[attrIdStr].includes(String(ra.attributeValueId))) {
                newBulkSelectedValues[attrIdStr].push(String(ra.attributeValueId));
              }
            });
          }
        });
        setBulkSelectedValues(newBulkSelectedValues);
        setActiveAttributeIds(Array.from(newActiveAttrIdsSet));
      } else {
        setGeneratedVariants([]);
        setBulkSelectedValues({});
        setActiveAttributeIds([]);
      }
    }
  }, [editingProduct, brandsList, categoriesList, groupsList]);

  const handleOpenCreate = () => {
    navigate(`/products/new${window.location.search}`);
  };

  const handleOpenDetail = (p: Product) => {
    navigate(`/products/${p.id}${window.location.search}`);
  };

  const handleOpenEdit = (p: Product) => {
    navigate(`/products/${p.id}/edit${window.location.search}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const barcodesArray = formData.barcodes ? formData.barcodes.split(',').map(b => b.trim()).filter(Boolean) : [];
    const tagsArray = formData.tags ? formData.tags.split(',').map(t => t.trim()).filter(Boolean) : [];

    const payload: any = {
      name: formData.name,
      description: formData.description,
      product_type: formData.product_type,
      category_id: formData.category_id ? Number(formData.category_id) : null,
      group_id: formData.group_id ? Number(formData.group_id) : null,
      brand_id: formData.brand_id ? Number(formData.brand_id) : null,
      image_paths: formData.image_paths || [],
      custom_fields: {},
      barcodes: barcodesArray,
      tags: tagsArray,
      is_batch_tracking_enabled: formData.is_batch_tracking_enabled,
      is_expiry_enabled: formData.is_batch_tracking_enabled && !!formData.is_expiry_enabled,
      is_serial_tracking_enabled: formData.is_serial_tracking_enabled,
      is_pricelist_managed: formData.is_pricelist_managed,
      is_batch_level_pricing_enabled: formData.is_batch_level_pricing_enabled,
      min_order_quantity: Number(formData.min_order_quantity) || 0,
      order_multiple: Number(formData.order_multiple) || 1,
      mrp: Number(formData.mrp) || 0,
      sale_price: Number(formData.sale_price) || 0,
      sku_code: formData.sku,
      is_active: formData.is_active,
      packings: formData.packings || [],
    };

    if (hasVariants && generatedVariants.length > 0) {
      payload.variants = generatedVariants.map(gv => {
        const barcodesArray = gv.barcodes ? String(gv.barcodes).split(',').map(b => b.trim()).filter(Boolean) : [];
        const tagsArray = gv.tags ? String(gv.tags).split(',').map(t => t.trim()).filter(Boolean) : [];
        return {
          id: gv.id ? Number(gv.id) : undefined,
          name: gv.name,
          description: gv.description || '',
          image_paths: gv.image_paths || [],
          custom_fields: gv.custom_fields || {},
          attributes: gv.attributes,
          sku_code: gv.sku || gv.sku_code || '',
          hsn: formData.hsn || '',
          weight: Number(gv.weight) || 0,
          dimensions: gv.dimensions || '',
          barcodes: barcodesArray,
          tags: tagsArray,
          is_batch_tracking_enabled: gv.is_batch_tracking_enabled ?? formData.is_batch_tracking_enabled,
          is_expiry_enabled: (gv.is_batch_tracking_enabled ?? formData.is_batch_tracking_enabled) ? (gv.is_expiry_enabled ?? formData.is_expiry_enabled) : false,
          is_serial_tracking_enabled: gv.is_serial_tracking_enabled ?? formData.is_serial_tracking_enabled,
          is_pricelist_managed: gv.is_pricelist_managed ?? formData.is_pricelist_managed,
          is_batch_level_pricing_enabled: gv.is_batch_level_pricing_enabled ?? formData.is_batch_level_pricing_enabled,
          min_order_quantity: Number(gv.min_order_quantity) || 0,
          order_multiple: Number(gv.order_multiple) || 1,
          mrp: Number(gv.mrp) || 0,
          sale_price: Number(gv.sale_price) || 0,
          external_id: gv.external_id || null,
          external_source: gv.external_source || null,
          video_url: gv.video_url || null,
          media_metadata: gv.media_metadata || null,
          is_active: gv.is_active !== false,
          packings: gv.packings || [],
        };
      });
    } else {
      payload.variants = [];
    }

    onSaveProduct(payload);
  };

  return {
    activeFormTab,
    setActiveFormTab,
    navigate,
    localAttributesList,
    setLocalAttributesList,
    activeAttributeIds,
    setActiveAttributeIds,
    hasVariants,
    setHasVariants,
    bulkSelectedValues,
    setBulkSelectedValues,
    generatedVariants,
    setGeneratedVariants,
    showAddAttributeInline,
    setShowAddAttributeInline,
    inlineAttrName,
    setInlineAttrName,
    inlineAttrValues,
    setInlineAttrValues,
    formData,
    setFormData,
    pendingCombinationCount,
    handleGenerateAndAddCombinations,
    handleClearAttributeSelections,
    handleClearAllVariants,
    handleAddAttributeInline,
    handleOpenCreate,
    handleOpenDetail,
    handleOpenEdit,
    handleSubmit
  };
};
