import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RotateCw } from 'lucide-react';
import { Product } from './ProductList';
import { Button, Input, Select, apiClient, useToast, ImageUpload } from '@geeksman/core-ui';
import { ProductDetailsDrawerMobile } from './ProductDetailsDrawer.mobile';
import { VariantSubscriptionRulesEditor } from './VariantSubscriptionRulesEditor';

const InputWithIcon: React.FC<{
  icon: React.ReactNode;
  label: string;
  required?: boolean;
  isTextarea?: boolean;
  children: React.ReactNode;
}> = ({ icon, label, required, isTextarea, children }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', width: '100%', textAlign: 'left' }}>
      <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151' }}>
        {label} {required && <span style={{ color: '#ef4444' }}>*</span>}
      </label>
      <div style={{ position: 'relative', width: '100%' }}>
        <div style={{
          position: 'absolute',
          left: '8px',
          top: isTextarea ? '16px' : '50%',
          transform: isTextarea ? 'none' : 'translateY(-50%)',
          width: '34px',
          height: '34px',
          borderRadius: '8px',
          backgroundColor: '#eff6ff',
          color: '#2563eb',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 5,
          pointerEvents: 'none'
        }}>
          {icon}
        </div>
        {children}
      </div>
    </div>
  );
};


interface ProductListMobileProps {
  products: Product[];
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  selectedBrand: string;
  setSelectedBrand: (val: string) => void;
  selectedCategory: string;
  setSelectedCategory: (val: string) => void;
  selectedGroup: string;
  setSelectedGroup: (val: string) => void;
  selectedTag: string;
  setSelectedTag: (val: string) => void;
  filterOptions: { brands: string[]; categories: string[]; groups: string[]; tags: string[] };
  pageSize?: number;
  setPageSize?: (val: number) => void;
  currentPage?: number;
  setCurrentPage?: (val: number) => void;
  totalItems?: number;
  isCreateOpen: boolean;
  setIsCreateOpen: (val: boolean) => void;
  editingProduct: Product | null;
  setEditingProduct: (val: Product | null) => void;
  brandsList: { id: number; name: string }[];
  categoriesList: { id: number; name: string }[];
  groupsList: { id: number; name: string }[];
  attributesList: any[];
  onSaveProduct: (payload: any) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  loading?: boolean;
  onRefresh?: () => void;
  onResetFilters?: () => void;
}

export const ProductListMobile: React.FC<ProductListMobileProps> = ({
  products,
  searchQuery,
  setSearchQuery,
  selectedBrand,
  setSelectedBrand,
  selectedCategory,
  setSelectedCategory,
  selectedGroup,
  setSelectedGroup,
  selectedTag,
  setSelectedTag,
  filterOptions,
  pageSize,
  setPageSize,
  currentPage,
  setCurrentPage,
  totalItems,
  isCreateOpen,
  setIsCreateOpen,
  editingProduct,
  setEditingProduct,
  brandsList,
  categoriesList,
  groupsList,
  attributesList,
  onSaveProduct,
  onDeleteProduct,
  loading = false,
  onRefresh,
  onResetFilters,
}) => {
  const tenantCode = localStorage.getItem('tenant_code') || 'platform';
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const [selectedProductForDrawer, setSelectedProductForDrawer] = useState<Product | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(20);
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Local attribute list to allow adding inline attributes dynamically
  const [localAttributesList, setLocalAttributesList] = useState<any[]>([]);
  const [activeAttributeIds, setActiveAttributeIds] = useState<string[]>([]);

  React.useEffect(() => {
    if (attributesList) {
      setLocalAttributesList(attributesList);
    }
  }, [attributesList]);

  // Variants support inside Product Creation on Mobile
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
    is_active?: boolean;
    stock?: number;
    subscription_rule?: any;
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

  // Generate Cartesian Product combinations for variants inside Product Create (Mobile)
  const generateCombinations = () => {
    const selectedAttrIds = Object.keys(bulkSelectedValues).filter(id => 
      activeAttributeIds.includes(id) && bulkSelectedValues[id] && bulkSelectedValues[id].length > 0
    );
    if (selectedAttrIds.length === 0) {
      if (editingProduct && editingProduct.variants) {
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
            is_price_tax_inclusive: v.isPriceTaxInclusive,
            is_batch_level_pricing_enabled: v.isBatchLevelPricingEnabled,
            mrp: v.mrp || 0,
            sale_price: v.salePrice || 0,
            is_active: v.status !== 'inactive',
          };
        });
        setGeneratedVariants(mapped);
      } else {
        setGeneratedVariants([]);
      }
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
          hsn: '',
          weight: 0,
          dimensions: '',
          barcodes: '',
          tags: '',
          is_batch_tracking_enabled: formData.is_batch_tracking_enabled,
          is_expiry_enabled: formData.is_batch_tracking_enabled && !!formData.is_expiry_enabled,
          is_serial_tracking_enabled: formData.is_serial_tracking_enabled,
          is_pricelist_managed: formData.is_pricelist_managed,
          is_price_tax_inclusive: formData.is_price_tax_inclusive,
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

    let combos = combine(0, []);

    if (editingProduct && editingProduct.variants && editingProduct.variants.length > 0) {
      const existingVariants = editingProduct.variants;
      const usedExistingIds = new Set<string>();
      combos = combos.map((combo) => {
        // 1. Try to find exact attribute match
        let matched = existingVariants.find(ev => {
          if (ev.id && usedExistingIds.has(String(ev.id))) return false;
          if (!ev.rawAttributes || ev.rawAttributes.length === 0) return false;
          if (ev.rawAttributes.length !== Object.keys(combo.attributes).length) return false;
          return ev.rawAttributes.every(ra => combo.attributes[ra.attributeId] === ra.attributeValueId);
        });

        // 2. If no exact match and this is the first combo (or we match by index), fallback to the first unmatched existing variant (e.g. the default variant)
        if (!matched) {
          matched = existingVariants.find(ev => ev.id && !usedExistingIds.has(String(ev.id)));
        }

        if (matched) {
          if (matched.id) {
            usedExistingIds.add(String(matched.id));
          }
          return {
            ...combo,
            id: matched.id ? Number(matched.id) : undefined,
            sku: matched.sku || combo.sku,
            sku_code: matched.sku || combo.sku_code,
            price: matched.price || matched.salePrice || combo.price,
            hsn: matched.hsn || combo.hsn,
            weight: matched.weight || combo.weight,
            dimensions: matched.dimensions || combo.dimensions,
            barcodes: matched.barcodes ? matched.barcodes.join(', ') : combo.barcodes,
            mrp: matched.mrp || combo.mrp,
            sale_price: matched.salePrice || combo.sale_price,
            is_active: matched.status !== 'inactive',
            is_pricelist_managed: matched.isPricelistManaged ?? combo.is_pricelist_managed,
            is_price_tax_inclusive: matched.isPriceTaxInclusive ?? combo.is_price_tax_inclusive,
            is_batch_level_pricing_enabled: matched.isBatchLevelPricingEnabled ?? combo.is_batch_level_pricing_enabled,
            min_order_quantity: matched.minOrderQuantity ?? combo.min_order_quantity,
            order_multiple: matched.orderMultiple ?? combo.order_multiple,
            packings: matched.packings || combo.packings,
          };
        }
        return combo;
      });
    }

    setGeneratedVariants(combos);
  };

  React.useEffect(() => {
    if (hasVariants) {
      generateCombinations();
    }
  }, [bulkSelectedValues, formData.name, hasVariants, localAttributesList, activeAttributeIds]);

  // Handle adding custom attribute inline
  const handleAddAttributeInline = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!inlineAttrName.trim() || !inlineAttrValues.trim()) return;

    const valuesArray = inlineAttrValues.split(',').map(v => v.trim()).filter(Boolean);
    if (valuesArray.length === 0) return;

    try {
      // 1. Create attribute and values in backend
      const createRes = await apiClient.post('/catalogue/attributes', {
        name: inlineAttrName.trim(),
        values: valuesArray
      });
      const newAttrId = createRes.data?.data?.id;
      if (!newAttrId) {
        showToast('Failed to create custom attribute in database', 'error');
        return;
      }

      // 2. Fetch full attribute detail from backend to get GORM-assigned value IDs
      const detailRes = await apiClient.get(`/catalogue/attributes/${newAttrId}`);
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
  React.useEffect(() => {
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
        brand_id: brand ? String(brand.id) : '',
        category_id: category ? String(category.id) : '',
        group_id: group ? String(group.id) : '',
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
            is_active: v.status !== 'inactive',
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
          is_active: gv.is_active !== false,
          subscription_rule: gv.subscription_rule ? {
            billing_interval: gv.subscription_rule.billing_interval || 'ANNUAL',
            base_renewal_price: Number(gv.subscription_rule.base_renewal_price) || 0,
            resource_rules: (gv.subscription_rule.resourceRules || gv.subscription_rule.resource_rules || []).map((rr: any) => ({
              resource_key: rr.resource_key || rr.resourceKey || '',
              resource_name: rr.resource_name || rr.resourceName || '',
              quota_type: rr.quota_type || rr.quotaType || 'UNLIMITED',
              limit_value: Number(rr.limit_value || rr.limitValue) || 0,
              unit: rr.unit || ''
            }))
          } : undefined,
          packings: gv.packings || [],
        };
      });
    } else {
      payload.variants = [];
    }

    onSaveProduct(payload);
  };

  const toggleExpand = (id: string) => {
    setExpandedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const selectStyle: React.CSSProperties = {
    backgroundColor: 'var(--bg-primary)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border-color)',
    padding: '0.6rem',
    borderRadius: 'var(--radius-md)',
    width: '100%',
    boxSizing: 'border-box'
  };

  return (
    <div style={{ paddingBottom: '5rem', position: 'relative' }}>
      {/* Single Search Bar + Filter Trigger */}
      <div style={{ position: 'sticky', top: 0, zIndex: 10, backgroundColor: '#f8fafc', paddingTop: '0.25rem', paddingBottom: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, display: 'flex', alignItems: 'center' }}>
            <svg style={{ position: 'absolute', left: '12px', width: '15px', height: '15px', color: '#94a3b8', pointerEvents: 'none' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products by name or SKU..."
              style={{
                width: '100%',
                padding: '0.65rem 2.25rem 0.65rem 2.25rem',
                borderRadius: '12px',
                border: '1px solid #cbd5e1',
                fontSize: '0.85rem',
                outline: 'none',
                backgroundColor: '#ffffff',
                color: '#0f172a',
                boxSizing: 'border-box',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                style={{ position: 'absolute', right: '10px', border: 'none', background: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '0.8rem', padding: 0 }}
              >
                ✕
              </button>
            )}
          </div>

          {/* Refresh Trigger Button */}
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#ffffff',
                color: '#475569',
                cursor: loading ? 'not-allowed' : 'pointer',
                flexShrink: 0,
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              }}
              title="Refresh Products"
            >
              <RotateCw size={17} className={loading ? 'animate-spin' : ''} />
            </button>
          )}

          {/* Filter Trigger Button */}
          <button
            onClick={() => setFiltersOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              border: (selectedBrand || selectedCategory || selectedGroup || selectedTag) ? '1px solid #2563eb' : '1px solid #cbd5e1',
              backgroundColor: (selectedBrand || selectedCategory || selectedGroup || selectedTag) ? '#eff6ff' : '#ffffff',
              color: (selectedBrand || selectedCategory || selectedGroup || selectedTag) ? '#2563eb' : '#475569',
              cursor: 'pointer',
              flexShrink: 0,
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              position: 'relative',
            }}
            title="Filter Options"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
            </svg>
            {(selectedBrand || selectedCategory || selectedGroup || selectedTag) && (
              <span style={{ position: 'absolute', top: '6px', right: '6px', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#2563eb' }} />
            )}
          </button>
        </div>

        {/* Counter & Clear Filter Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>
          <span>Showing {products.length} of {totalItems || products.length} Products</span>
          {(selectedBrand || selectedCategory || selectedGroup || selectedTag || searchQuery) && (
            <span style={{ color: '#2563eb', cursor: 'pointer' }} onClick={() => {
              if (onResetFilters) {
                onResetFilters();
              } else {
                setSelectedBrand('');
                setSelectedCategory('');
                setSelectedGroup('');
                setSelectedTag('');
                setSearchQuery('');
              }
            }}>Clear Filters</span>
          )}
        </div>
      </div>

      {/* Bottom Sheet Filter Drawer */}
      {filtersOpen && (
        <>
          <div
            style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(2px)', zIndex: 1000 }}
            onClick={() => setFiltersOpen(false)}
          />
          <div
            style={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: '#ffffff',
              borderRadius: '24px 24px 0 0',
              padding: '1.5rem',
              zIndex: 1001,
              boxShadow: '0 -10px 40px rgba(0,0,0,0.2)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              maxHeight: '80vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>Filter Products</h3>
              <button onClick={() => setFiltersOpen(false)} style={{ border: 'none', background: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#64748b' }}>✕</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '0.3rem' }}>Brand</label>
                <Select
                  value={selectedBrand}
                  onChange={(val) => setSelectedBrand(String(val))}
                  placeholder="All Brands"
                  options={[
                    { value: '', label: 'All Brands' },
                    ...(brandsList.length > 0 ? brandsList.map(b => ({ value: b.name, label: b.name })) : filterOptions.brands.map(b => ({ value: b, label: b })))
                  ]}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '0.3rem' }}>Category</label>
                <Select
                  value={selectedCategory}
                  onChange={(val) => setSelectedCategory(String(val))}
                  placeholder="All Categories"
                  options={[
                    { value: '', label: 'All Categories' },
                    ...(categoriesList.length > 0 ? categoriesList.map(c => ({ value: c.name, label: c.name })) : filterOptions.categories.map(c => ({ value: c, label: c })))
                  ]}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '0.3rem' }}>Group</label>
                <Select
                  value={selectedGroup}
                  onChange={(val) => setSelectedGroup(String(val))}
                  placeholder="All Groups"
                  options={[
                    { value: '', label: 'All Groups' },
                    ...(groupsList.length > 0 ? groupsList.map(g => ({ value: g.name, label: g.name })) : filterOptions.groups.map(g => ({ value: g, label: g })))
                  ]}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '0.3rem' }}>Tag</label>
                <Select
                  value={selectedTag}
                  onChange={(val) => setSelectedTag(String(val))}
                  placeholder="All Tags"
                  options={[
                    { value: '', label: 'All Tags' },
                    ...filterOptions.tags.map(t => ({ value: t, label: t }))
                  ]}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
              <Button variant="ghost" onClick={() => {
                if (onResetFilters) {
                  onResetFilters();
                } else {
                  setSelectedBrand('');
                  setSelectedCategory('');
                  setSelectedGroup('');
                  setSelectedTag('');
                  setSearchQuery('');
                }
                setFiltersOpen(false);
              }} style={{ flex: 1 }}>
                Reset
              </Button>
              <Button onClick={() => setFiltersOpen(false)} style={{ flex: 1, backgroundColor: '#2563eb', color: '#ffffff' }}>
                Apply Filters
              </Button>
            </div>
          </div>
        </>
      )}

      {/* Mobile Card List */}
      <div>
        {products.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>
            No products found matching filters.
          </div>
        ) : (
          products.map(p => {
            return (
              <div
                key={p.id}
                onClick={() => {
                  setSelectedProductForDrawer(p);
                  setIsDrawerOpen(true);
                }}
                style={{
                  backgroundColor: '#ffffff',
                  padding: '1rem',
                  borderRadius: '14px',
                  marginBottom: '0.75rem',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ margin: '0 0 0.2rem 0', fontSize: '0.98rem', fontWeight: 800, color: '#0f172a' }}>{p.name}</h3>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', fontSize: '0.75rem', color: '#64748b' }}>
                      {p.brand && <span>Brand: <strong style={{ color: '#334155' }}>{p.brand}</strong></span>}
                      {p.category && <span>Category: <strong style={{ color: '#334155' }}>{p.category}</strong></span>}
                    </div>
                  </div>
                  {p.variants && p.variants.length > 1 && (
                    <span style={{ fontSize: '0.72rem', backgroundColor: '#f1f5f9', color: '#334155', padding: '0.15rem 0.45rem', borderRadius: '4px', fontWeight: 700 }}>
                      {p.variants.length} Variants
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.35rem', borderTop: '1px solid #f1f5f9' }}>
                  <span style={{ fontSize: '0.78rem', color: '#64748b', fontFamily: 'monospace' }}>
                    {p.skuCode || (p.variants && p.variants[0] ? p.variants[0].sku : 'SKU-N/A')}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#2563eb' }}>
                      ₹{p.salePrice ? p.salePrice.toLocaleString('en-IN') : (p.variants && p.variants[0] ? p.variants[0].price : '0')}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>›</span>
                  </div>
                </div>
              </div>
            );
          })
        )}

        {/* Load More Button */}
        {Boolean(totalItems && products.length < totalItems) && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
            <Button
              variant="secondary"
              onClick={() => {
                if (setPageSize && totalItems && products.length < totalItems) {
                  setPageSize((pageSize || products.length || 10) + 20);
                }
              }}
              style={{ width: '100%', height: '42px', borderRadius: '12px', fontWeight: 600 }}
            >
              Load More Products ({totalItems ? totalItems - products.length : 0} remaining)
            </Button>
          </div>
        )}
      </div>

      {/* Floating Action Button (FAB) */}
      <button
        onClick={handleOpenCreate}
        style={{
          position: 'fixed',
          bottom: '84px',
          right: '20px',
          width: '56px',
          height: '56px',
          borderRadius: '28px',
          backgroundColor: '#2563eb',
          color: '#ffffff',
          border: 'none',
          fontSize: '1.75rem',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 20px -4px rgba(37, 99, 235, 0.45)',
          cursor: 'pointer',
          zIndex: 100,
          transition: 'transform 0.15s ease',
        }}
        title="Add New Product"
      >
        +
      </button>

      {/* Product Details Bottom Drawer */}
      <ProductDetailsDrawerMobile
        product={selectedProductForDrawer}
        isOpen={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false);
          setSelectedProductForDrawer(null);
        }}
        onEdit={(p) => {
          setIsDrawerOpen(false);
          navigate(`/products/${p.id}/edit${window.location.search}`);
        }}
        onAddVariant={(p) => {
          setIsDrawerOpen(false);
          window.location.hash = `#/variants?productId=${p.id}&create=true`;
        }}
        onDelete={(id) => {
          setIsDrawerOpen(false);
          onDeleteProduct(id);
        }}
      />

      {/* Bottom Sheet Drawer for Product Creation on Mobile */}
      {isCreateOpen && (
        <>
          <div
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(15, 23, 42, 0.4)',
              backdropFilter: 'blur(2px)',
              zIndex: 1000,
            }}
            onClick={() => setIsCreateOpen(false)}
          />
          <div style={{ 
            position: 'fixed', 
            bottom: 0, 
            left: 0, 
            right: 0, 
            backgroundColor: '#ffffff', 
            borderRadius: '24px 24px 0 0',
            zIndex: 1001, 
            display: 'flex', 
            flexDirection: 'column', 
            maxHeight: '92vh',
            overflowY: 'auto', 
            padding: '1.25rem',
            boxShadow: '0 -10px 40px rgba(0,0,0,0.2)',
            fontFamily: 'system-ui, -apple-system, sans-serif'
          }}>
            {/* Grab handle indicator */}
            <div style={{ width: '36px', height: '4px', backgroundColor: '#cbd5e1', borderRadius: '2px', margin: '0 auto 0.75rem auto', flexShrink: 0 }} />
          {/* Header block mirroring the premium illustration */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', backgroundColor: '#f5f3ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <path d="M16 10a4 4 0 0 1-8 0"/>
                </svg>
              </div>
              <div style={{ textAlign: 'left' }}>
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
                  {editingProduct ? 'Edit Product' : 'Create Product'}
                </h3>
                <p style={{ margin: '0.1rem 0 0 0', fontSize: '0.78rem', color: '#64748b' }}>Add a new product to your inventory</p>
              </div>
            </div>
            <button 
              onClick={() => setIsCreateOpen(false)} 
              style={{ border: 'none', backgroundColor: '#f1f5f9', width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#64748b', fontSize: '1.2rem', fontWeight: 'bold' }}
            >
              &times;
            </button>
          </div>
          
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', flex: 1 }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.35rem', textAlign: 'left' }}>
              <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700, color: '#1e293b' }}>Product Details</h4>
            </div>

            {/* Prominent Variant Toggle Card */}
            <div 
              onClick={() => setHasVariants(!hasVariants)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.85rem 1rem',
                backgroundColor: hasVariants ? '#f5f3ff' : '#f8fafc',
                borderRadius: '12px',
                border: `1.5px solid ${hasVariants ? '#8b5cf6' : '#e2e8f0'}`,
                cursor: 'pointer',
                userSelect: 'none',
                transition: 'all 0.15s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textAlign: 'left' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: hasVariants ? '#ddd6fe' : '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: hasVariants ? '#6d28d9' : '#64748b' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                    <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
                    <line x1="12" y1="22.08" x2="12" y2="12"/>
                  </svg>
                </div>
                <div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 700, color: hasVariants ? '#5b21b6' : '#1e293b' }}>This Product Has Multiple Variants</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Generate variants by Size, Color, Flavor, or custom attributes</div>
                </div>
              </div>
              <div style={{
                width: '42px',
                height: '24px',
                borderRadius: '99px',
                backgroundColor: hasVariants ? '#8b5cf6' : '#cbd5e1',
                position: 'relative',
                transition: 'background-color 0.2s ease',
                flexShrink: 0
              }}>
                <div style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  backgroundColor: '#ffffff',
                  position: 'absolute',
                  top: '3px',
                  left: hasVariants ? '21px' : '3px',
                  transition: 'left 0.2s ease',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                }} />
              </div>
            </div>

            {/* Product Name & Image Upload */}
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <InputWithIcon
                  icon={
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                      <line x1="7" y1="7" x2="7.01" y2="7" />
                    </svg>
                  }
                  label="Product Name"
                  required
                >
                  <input
                    type="text"
                    required
                    placeholder="e.g. Acme Widget"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    style={{ 
                      padding: '0.65rem 0.75rem', 
                      paddingLeft: '2.75rem',
                      border: '1px solid #d1d5db', 
                      borderRadius: '8px', 
                      fontSize: '0.9rem', 
                      outline: 'none', 
                      width: '100%',
                      transition: 'all 0.15s ease'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = 'var(--primary)';
                      e.target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#d1d5db';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </InputWithIcon>
              </div>
              <div style={{ width: '130px', flexShrink: 0 }}>
                <ImageUpload
                  folder="product-images"
                  label="Product Media"
                  value={formData.image_paths || []}
                  onChange={(urls) => setFormData({ ...formData, image_paths: urls })}
                  multiple
                  maxFiles={5}
                />
              </div>
            </div>
            
            {/* Description */}
            <InputWithIcon
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="21" y1="10" x2="3" y2="10" />
                  <line x1="21" y1="6" x2="3" y2="6" />
                  <line x1="21" y1="14" x2="3" y2="14" />
                  <line x1="21" y1="18" x2="3" y2="18" />
                </svg>
              }
              label="Description"
              isTextarea
            >
              <textarea
                placeholder="Enter description..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                style={{ 
                  padding: '0.65rem 0.75rem', 
                  paddingLeft: '2.75rem',
                  border: '1px solid #d1d5db', 
                  borderRadius: '8px', 
                  fontSize: '0.9rem', 
                  minHeight: '70px', 
                  outline: 'none', 
                  resize: 'vertical',
                  width: '100%',
                  transition: 'all 0.15s ease'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'var(--primary)';
                  e.target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#d1d5db';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </InputWithIcon>

            {/* Product Type */}
            <InputWithIcon
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                  <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                  <line x1="12" y1="22.08" x2="12" y2="12" />
                </svg>
              }
              label="Type"
            >
              <Select
                value={formData.product_type}
                onChange={(val) => setFormData({ ...formData, product_type: String(val) })}
                leftIcon={
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                    <line x1="12" y1="22.08" x2="12" y2="12" />
                  </svg>
                }
                options={[
                  { value: 'product', label: 'Product' },
                  { value: 'service', label: 'Service' },
                  { value: 'subscription', label: 'Subscription' }
                ]}
              />
            </InputWithIcon>

            {/* Brand */}
            <InputWithIcon
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                  <line x1="7" y1="7" x2="7.01" y2="7" />
                </svg>
              }
              label="Brand"
            >
              <Select
                value={formData.brand_id}
                onChange={(val) => setFormData({ ...formData, brand_id: String(val) })}
                placeholder="None (Generic)"
                leftIcon={
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                    <line x1="7" y1="7" x2="7.01" y2="7" />
                  </svg>
                }
                options={[
                  { value: '', label: 'None (Generic)' },
                  ...brandsList.map(b => ({ value: String(b.id), label: b.name }))
                ]}
              />
            </InputWithIcon>

            {/* Category */}
            <InputWithIcon
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="14" y="14" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                </svg>
              }
              label="Category"
            >
              <Select
                value={formData.category_id}
                onChange={(val) => setFormData({ ...formData, category_id: String(val) })}
                placeholder="None"
                leftIcon={
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="7" />
                    <rect x="14" y="3" width="7" height="7" />
                    <rect x="14" y="14" width="7" height="7" />
                    <rect x="3" y="14" width="7" height="7" />
                  </svg>
                }
                options={[
                  { value: '', label: 'None' },
                  ...categoriesList.map(c => ({ value: String(c.id), label: c.name }))
                ]}
              />
            </InputWithIcon>

            {/* Group */}
            <InputWithIcon
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              }
              label="Group"
            >
              <Select
                value={formData.group_id}
                onChange={(val) => setFormData({ ...formData, group_id: String(val) })}
                placeholder="None"
                leftIcon={
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                }
                options={[
                  { value: '', label: 'None' },
                  ...groupsList.map(g => ({ value: String(g.id), label: g.name }))
                ]}
              />
            </InputWithIcon>

            {/* Tags */}
            <InputWithIcon
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="4" y1="9" x2="20" y2="9" />
                  <line x1="4" y1="15" x2="20" y2="15" />
                  <line x1="10" y1="3" x2="8" y2="21" />
                  <line x1="16" y1="3" x2="14" y2="21" />
                </svg>
              }
              label="Tags (comma separated)"
            >
              <input
                type="text"
                placeholder="e.g. new, popular, winter"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                style={{ 
                  padding: '0.65rem 0.75rem', 
                  paddingLeft: '2.75rem',
                  border: '1px solid #d1d5db', 
                  borderRadius: '8px', 
                  fontSize: '0.9rem', 
                  outline: 'none', 
                  width: '100%',
                  transition: 'all 0.15s ease'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'var(--primary)';
                  e.target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#d1d5db';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </InputWithIcon>

            {/* HSN Code */}
            <InputWithIcon
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
                  <path d="M18 14h-8M15 18h-5" />
                </svg>
              }
              label="HSN Code"
            >
              <input
                type="text"
                placeholder="e.g. 85171200"
                value={formData.hsn}
                onChange={(e) => setFormData({ ...formData, hsn: e.target.value })}
                style={{ 
                  padding: '0.65rem 0.75rem', 
                  paddingLeft: '2.75rem',
                  border: '1px solid #d1d5db', 
                  borderRadius: '8px', 
                  fontSize: '0.9rem', 
                  outline: 'none', 
                  width: '100%',
                  transition: 'all 0.15s ease'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'var(--primary)';
                  e.target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#d1d5db';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </InputWithIcon>

            {/* Barcodes */}
            <InputWithIcon
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="3" y1="5" x2="3" y2="19" />
                  <line x1="6" y1="5" x2="6" y2="19" />
                  <line x1="9" y1="5" x2="9" y2="19" />
                  <line x1="13" y1="5" x2="13" y2="19" />
                  <line x1="17" y1="5" x2="17" y2="19" />
                  <line x1="21" y1="5" x2="21" y2="19" />
                </svg>
              }
              label="Barcodes (comma separated)"
            >
              <input
                type="text"
                placeholder="e.g. 123456789, 987654321"
                value={formData.barcodes}
                onChange={(e) => setFormData({ ...formData, barcodes: e.target.value })}
                style={{ 
                  padding: '0.65rem 0.75rem', 
                  paddingLeft: '2.75rem',
                  border: '1px solid #d1d5db', 
                  borderRadius: '8px', 
                  fontSize: '0.9rem', 
                  outline: 'none', 
                  width: '100%',
                  transition: 'all 0.15s ease'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'var(--primary)';
                  e.target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#d1d5db';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </InputWithIcon>

            {/* Tracking Toggles Container Block */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', border: '1.5px solid #f1f5f9', padding: '0.75rem', borderRadius: '12px', backgroundColor: '#f8fafc', marginTop: '0.5rem' }}>
              <div style={{ display: 'flex', gap: '1rem' }}>
                {/* Batch Tracking Toggle */}
                <div 
                  onClick={() => {
                    const nextBatch = !formData.is_batch_tracking_enabled;
                    setFormData({
                      ...formData,
                      is_batch_tracking_enabled: nextBatch,
                      ...(nextBatch ? {} : { is_expiry_enabled: false }),
                    });
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    cursor: 'pointer',
                    userSelect: 'none',
                    flex: 1,
                  }}
                >
                  <div style={{
                    width: '38px',
                    height: '22px',
                    borderRadius: '99px',
                    backgroundColor: formData.is_batch_tracking_enabled ? '#2563eb' : '#cbd5e1',
                    position: 'relative',
                    transition: 'background-color 0.2s ease'
                  }}>
                    <div style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      backgroundColor: '#ffffff',
                      position: 'absolute',
                      top: '3px',
                      left: formData.is_batch_tracking_enabled ? '19px' : '3px',
                      transition: 'left 0.2s ease',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                    }} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>Batch Tracking</span>
                  </div>
                </div>

                {/* Vertical divider line */}
                <div style={{ width: '1px', backgroundColor: '#e2e8f0' }} />

                {/* Serial Tracking Toggle */}
                <div 
                  onClick={() => setFormData({ ...formData, is_serial_tracking_enabled: !formData.is_serial_tracking_enabled })}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    cursor: 'pointer',
                    userSelect: 'none',
                    flex: 1,
                  }}
                >
                  <div style={{
                    width: '38px',
                    height: '22px',
                    borderRadius: '99px',
                    backgroundColor: formData.is_serial_tracking_enabled ? '#2563eb' : '#cbd5e1',
                    position: 'relative',
                    transition: 'background-color 0.2s ease'
                  }}>
                    <div style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      backgroundColor: '#ffffff',
                      position: 'absolute',
                      top: '3px',
                      left: formData.is_serial_tracking_enabled ? '19px' : '3px',
                      transition: 'left 0.2s ease',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                    }} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>Serial Tracking</span>
                  </div>
                </div>
              </div>

              {/* Expiry Tracking Toggle (Only visible when Batch is enabled) */}
              {formData.is_batch_tracking_enabled && (
                <div 
                  onClick={() => setFormData({ ...formData, is_expiry_enabled: !formData.is_expiry_enabled })}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    cursor: 'pointer',
                    userSelect: 'none',
                    paddingTop: '0.5rem',
                    borderTop: '1px dashed #e2e8f0',
                  }}
                >
                  <div style={{
                    width: '38px',
                    height: '22px',
                    borderRadius: '99px',
                    backgroundColor: formData.is_expiry_enabled ? '#2563eb' : '#cbd5e1',
                    position: 'relative',
                    transition: 'background-color 0.2s ease'
                  }}>
                    <div style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      backgroundColor: '#ffffff',
                      position: 'absolute',
                      top: '3px',
                      left: formData.is_expiry_enabled ? '19px' : '3px',
                      transition: 'left 0.2s ease',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                    }} />
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>Expiry Tracking</span>
                </div>
              )}
            </div>

            {/* Active Status Toggle (Mobile) */}
            <div style={{ display: 'flex', border: '1.5px solid #f1f5f9', padding: '0.75rem', borderRadius: '12px', backgroundColor: '#f8fafc', marginTop: '0.5rem' }}>
              <div 
                onClick={() => setFormData({ ...formData, is_active: !formData.is_active })}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  cursor: 'pointer',
                  userSelect: 'none',
                  flex: 1,
                }}
              >
                <div style={{
                  width: '38px',
                  height: '22px',
                  borderRadius: '99px',
                  backgroundColor: formData.is_active ? '#10b981' : '#cbd5e1',
                  position: 'relative',
                  transition: 'background-color 0.2s ease'
                }}>
                  <div style={{
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    backgroundColor: '#ffffff',
                    position: 'absolute',
                    top: '3px',
                    left: formData.is_active ? '19px' : '3px',
                    transition: 'left 0.2s ease',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                  }} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.5">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>Active Status</span>
                </div>
              </div>
            </div>

            {/* Price List Managed Toggle */}
            {tenantCode !== 'ajitpharma' && (
              <div
                onClick={() => setFormData({ ...formData, is_pricelist_managed: !formData.is_pricelist_managed })}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem',
                  borderRadius: '10px', border: `1.5px solid ${formData.is_pricelist_managed ? '#2563eb' : '#e5e7eb'}`,
                  backgroundColor: formData.is_pricelist_managed ? '#f9fafb' : '#ffffff', cursor: 'pointer', userSelect: 'none',
                  marginTop: '0.5rem'
                }}
              >
                <div style={{ width: '36px', height: '20px', borderRadius: '999px', backgroundColor: formData.is_pricelist_managed ? '#2563eb' : '#d1d5db', position: 'relative', flexShrink: 0 }}>
                  <div style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#fff', position: 'absolute', top: '3px', left: formData.is_pricelist_managed ? '19px' : '3px', transition: 'left 0.2s' }} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: formData.is_pricelist_managed ? '#1f2937' : '#374151' }}>Price List Managed</div>
                  <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>Dynamic price resolutions will override base retail/unit prices</div>
                </div>
              </div>
            )}

            {/* Is Price Tax Inclusive Toggle */}
            <div
              onClick={() => setFormData({ ...formData, is_price_tax_inclusive: !formData.is_price_tax_inclusive })}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem',
                borderRadius: '10px', border: `1.5px solid ${formData.is_price_tax_inclusive ? '#2563eb' : '#e5e7eb'}`,
                backgroundColor: formData.is_price_tax_inclusive ? '#f9fafb' : '#ffffff', cursor: 'pointer', userSelect: 'none',
                marginTop: '0.5rem'
              }}
            >
              <div style={{ width: '36px', height: '20px', borderRadius: '999px', backgroundColor: formData.is_price_tax_inclusive ? '#2563eb' : '#d1d5db', position: 'relative', flexShrink: 0 }}>
                <div style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#fff', position: 'absolute', top: '3px', left: formData.is_price_tax_inclusive ? '19px' : '3px', transition: 'left 0.2s' }} />
              </div>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: formData.is_price_tax_inclusive ? '#1f2937' : '#374151' }}>Tax Inclusive Price</div>
                <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>Unit prices include GST tax calculation</div>
              </div>
            </div>

            {/* MRP and Sale Price Inputs (conditional) */}
            {!formData.is_pricelist_managed && (
              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.4rem', textAlign: 'left' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151' }}>MRP</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.mrp}
                    onChange={(e) => setFormData({ ...formData, mrp: parseFloat(e.target.value) || 0 })}
                    style={{ padding: '0.65rem 0.75rem', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '0.9rem', outline: 'none', width: '100%', boxSizing: 'border-box' }}
                  />
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.4rem', textAlign: 'left' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151' }}>Sale Price</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.sale_price}
                    onChange={(e) => setFormData({ ...formData, sale_price: parseFloat(e.target.value) || 0 })}
                    style={{ padding: '0.65rem 0.75rem', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '0.9rem', outline: 'none', width: '100%', boxSizing: 'border-box' }}
                  />
                </div>
              </div>
            )}

            {/* Batch Level Pricing Toggle */}
            <div
              onClick={() => setFormData({ ...formData, is_batch_level_pricing_enabled: !formData.is_batch_level_pricing_enabled })}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem',
                borderRadius: '10px', border: `1.5px solid ${formData.is_batch_level_pricing_enabled ? '#2563eb' : '#e5e7eb'}`,
                backgroundColor: formData.is_batch_level_pricing_enabled ? '#f9fafb' : '#ffffff', cursor: 'pointer', userSelect: 'none',
                marginTop: '0.5rem'
              }}
            >
              <div style={{ width: '36px', height: '20px', borderRadius: '999px', backgroundColor: formData.is_batch_level_pricing_enabled ? '#2563eb' : '#d1d5db', position: 'relative', flexShrink: 0 }}>
                <div style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#fff', position: 'absolute', top: '3px', left: formData.is_batch_level_pricing_enabled ? '19px' : '3px', transition: 'left 0.2s' }} />
              </div>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: formData.is_batch_level_pricing_enabled ? '#1f2937' : '#374151' }}>Batch Level Pricing</div>
                <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>Calculate variant prices using batch cost rules</div>
              </div>
            </div>

            {/* Order Limits: MOQ and Order Multiple */}
            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.4rem', textAlign: 'left' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151' }}>Min Order Quantity</label>
                <input
                  type="number"
                  value={formData.min_order_quantity}
                  onChange={(e) => setFormData({ ...formData, min_order_quantity: parseFloat(e.target.value) || 0 })}
                  style={{ padding: '0.65rem 0.75rem', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '0.9rem', outline: 'none', width: '100%', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.4rem', textAlign: 'left' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151' }}>Order Multiple</label>
                <input
                  type="number"
                  value={formData.order_multiple}
                  onChange={(e) => setFormData({ ...formData, order_multiple: parseFloat(e.target.value) || 1 })}
                  style={{ padding: '0.65rem 0.75rem', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '0.9rem', outline: 'none', width: '100%', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            {/* Packaging Options Section */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', borderTop: '1px solid #f3f4f6', paddingTop: '1.25rem', marginTop: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h4 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 800, color: '#1f2937' }}>Packaging Options</h4>
                <Button
                  type="button"
                  onClick={() => {
                    const updated = [...(formData.packings || [])];
                    updated.push({ name: '', size: 1, is_default: updated.length === 0, remarks: '' });
                    setFormData({ ...formData, packings: updated });
                  }}
                  style={{ padding: '0.3rem 0.75rem', fontSize: '0.8rem' }}
                >
                  + Add Packing
                </Button>
              </div>
              
              {(formData.packings || []).length === 0 ? (
                <span style={{ fontSize: '0.8rem', color: '#9ca3af', fontStyle: 'italic', textAlign: 'left' }}>No packaging options configured.</span>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {(formData.packings || []).map((packing, index) => (
                    <div key={(packing as any).id || packing.name || `pkg_${index}`} style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem',
                      backgroundColor: '#f9fafb',
                      padding: '0.75rem',
                      borderRadius: '8px',
                      border: '1px solid #e5e7eb'
                    }}>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <input
                          type="text"
                          placeholder="Name"
                          value={packing.name}
                          onChange={(e) => {
                            const updated = [...formData.packings];
                            updated[index].name = e.target.value;
                            setFormData({ ...formData, packings: updated });
                          }}
                          style={{ flex: 1, padding: '0.4rem 0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.82rem' }}
                          required
                        />
                        <input
                          type="number"
                          placeholder="Size"
                          value={packing.size}
                          onChange={(e) => {
                            const updated = [...formData.packings];
                            updated[index].size = Number(e.target.value) || 1;
                            setFormData({ ...formData, packings: updated });
                          }}
                          style={{ width: '80px', padding: '0.4rem 0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.82rem' }}
                          required
                          min="0.0001"
                          step="any"
                        />
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', justifyContent: 'space-between' }}>
                        <input
                          type="text"
                          placeholder="Remarks"
                          value={packing.remarks}
                          onChange={(e) => {
                            const updated = [...formData.packings];
                            updated[index].remarks = e.target.value;
                            setFormData({ ...formData, packings: updated });
                          }}
                          style={{ flex: 1, padding: '0.4rem 0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.82rem' }}
                        />
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.75rem', cursor: 'pointer', userSelect: 'none' }}>
                          <input
                            type="checkbox"
                            checked={packing.is_default}
                            onChange={(e) => {
                              const updated = formData.packings.map((p, idx) => ({
                                ...p,
                                is_default: idx === index ? e.target.checked : false
                              }));
                              setFormData({ ...formData, packings: updated });
                            }}
                          />
                          Default
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = formData.packings.filter((_, idx) => idx !== index);
                            setFormData({ ...formData, packings: updated });
                          }}
                          style={{
                            border: 'none',
                            backgroundColor: 'transparent',
                            color: '#ef4444',
                            cursor: 'pointer',
                            fontSize: '1.2rem',
                            lineHeight: 1,
                            padding: '4px'
                          }}
                        >
                          &times;
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Mobile Column: Variants Configuration */}
            {hasVariants && (
              <div style={{ 
                padding: '1rem', 
                borderRadius: '12px',
                display: 'flex', 
                flexDirection: 'column', 
                gap: '1.1rem',
                backgroundColor: '#faf5ff',
                border: '1.5px solid #f3e8ff',
                marginTop: '0.5rem'
              }}>
                <div style={{ borderBottom: '1px solid #f3e8ff', paddingBottom: '0.5rem', textAlign: 'left' }}>
                  <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 800, color: '#6b21a8' }}>Attributes & Variants</h4>
                  <p style={{ margin: '0.1rem 0 0 0', fontSize: '0.75rem', color: '#7c3aed' }}>Select combinations to generate variants</p>
                </div>

                {/* Attributes Selector Dropdown (Mobile) */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', textAlign: 'left' }}>
                  <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#6b21a8' }}>Configure Option Attribute</label>
                  <Select
                    value=""
                    onChange={(val) => {
                      const v = String(val);
                      if (v && !activeAttributeIds.includes(v)) {
                        setActiveAttributeIds(prev => [...prev, v]);
                      }
                    }}
                    placeholder="-- Choose Attribute to Configure --"
                    options={localAttributesList
                      .filter(attr => !activeAttributeIds.includes(String(attr.id)))
                      .map(attr => ({
                        value: String(attr.id),
                        label: attr.name
                      }))}
                  />
                </div>

                {/* Configured Attributes Block */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', textAlign: 'left' }}>
                  {localAttributesList
                    .filter(attr => activeAttributeIds.includes(String(attr.id)))
                    .map(attr => {
                      const selectedVals = bulkSelectedValues[String(attr.id)] || [];
                      return (
                        <div key={attr.id} style={{ 
                          padding: '0.75rem', 
                          backgroundColor: '#ffffff', 
                          border: '1px solid #f3e8ff', 
                          borderRadius: '8px'
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#4b5563' }}>
                              {attr.name}
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveAttributeIds(prev => prev.filter(id => id !== String(attr.id)));
                                setBulkSelectedValues(prev => {
                                  const updated = { ...prev };
                                  delete updated[String(attr.id)];
                                  return updated;
                                });
                              }}
                              style={{
                                border: 'none',
                                background: 'none',
                                cursor: 'pointer',
                                color: '#ef4444',
                                fontSize: '1rem',
                                fontWeight: 'bold',
                                padding: '0 4px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                lineHeight: 1
                              }}
                              title="Remove Attribute"
                            >
                              &times;
                            </button>
                          </div>
                          <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                            {attr.values.map((v: any) => {
                              const isSelected = selectedVals.includes(String(v.id));
                              return (
                                <span
                                  key={v.id}
                                  onClick={() => {
                                    setBulkSelectedValues(prev => {
                                      const current = prev[String(attr.id)] || [];
                                      const updated = current.includes(String(v.id))
                                        ? current.filter(x => x !== String(v.id))
                                        : [...current, String(v.id)];
                                      return { ...prev, [String(attr.id)]: updated };
                                    });
                                  }}
                                  style={{
                                    padding: '0.18rem 0.5rem',
                                    borderRadius: '5px',
                                    fontSize: '0.72rem',
                                    fontWeight: 500,
                                    cursor: 'pointer',
                                    userSelect: 'none',
                                    backgroundColor: isSelected ? '#8b5cf6' : '#f3f4f6',
                                    color: isSelected ? '#ffffff' : '#4b5563',
                                    border: `1px solid ${isSelected ? '#8b5cf6' : '#e5e7eb'}`,
                                    transition: 'all 0.15s ease'
                                  }}
                                >
                                  {v.value}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}

                  {/* Inline Attribute Creator Panel (Mobile) */}
                  {showAddAttributeInline ? (
                    <div style={{ 
                      padding: '0.85rem', 
                      backgroundColor: '#ffffff', 
                      border: '1.5px dashed #8b5cf6', 
                      borderRadius: '8px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.65rem'
                    }}>
                      <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#6b21a8' }}>New Custom Attribute</div>
                      <input
                        type="text"
                        placeholder="Option name (e.g. Size)"
                        value={inlineAttrName}
                        onChange={(e) => setInlineAttrName(e.target.value)}
                        style={{
                          padding: '0.4rem 0.5rem',
                          border: '1.5px solid #e5e7eb',
                          borderRadius: '6px',
                          fontSize: '0.78rem',
                          outline: 'none',
                          width: '100%'
                        }}
                      />
                      <input
                        type="text"
                        placeholder="Values (comma-separated, e.g. S, M, L)"
                        value={inlineAttrValues}
                        onChange={(e) => setInlineAttrValues(e.target.value)}
                        style={{
                          padding: '0.4rem 0.5rem',
                          border: '1.5px solid #e5e7eb',
                          borderRadius: '6px',
                          fontSize: '0.78rem',
                          outline: 'none',
                          width: '100%'
                        }}
                      />
                      <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          onClick={() => setShowAddAttributeInline(false)}
                          style={{ padding: '0.3rem 0.65rem', border: '1px solid #cbd5e1', borderRadius: '5px', fontSize: '0.72rem', cursor: 'pointer', backgroundColor: '#ffffff' }}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleAddAttributeInline}
                          style={{ padding: '0.3rem 0.65rem', border: 'none', borderRadius: '5px', fontSize: '0.72rem', cursor: 'pointer', backgroundColor: '#8b5cf6', color: '#ffffff', fontWeight: 600 }}
                        >
                          Create
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowAddAttributeInline(true)}
                      style={{
                        padding: '0.5rem',
                        border: '1.5px dashed #8b5cf6',
                        borderRadius: '8px',
                        color: '#8b5cf6',
                        backgroundColor: 'transparent',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.3rem'
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="16" />
                        <line x1="8" y1="12" x2="16" y2="12" />
                      </svg>
                      + Add Custom Option
                    </button>
                  )}
                </div>

                {/* Generated Combinations Configurator (Mobile) */}
                {generatedVariants.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', textAlign: 'left', marginTop: '0.4rem' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#374151' }}>Generated Variations ({generatedVariants.length})</span>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                      {generatedVariants.map((gv, idx) => (
                        <div key={(gv as any).id || (gv as any).variant_id || gv.sku || `gv_${idx}`} style={{ 
                          padding: '0.75rem', 
                          backgroundColor: '#ffffff', 
                          border: '1px solid #e5e7eb', 
                          borderRadius: '10px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.5rem',
                          boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
                        }}>
                          {/* Line 1: Header / Option name & Delete */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#111827' }}>
                              {gv.attrTexts.join(', ')}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setGeneratedVariants(prev => prev.filter((_, i) => i !== idx));
                              }}
                              style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444', fontSize: '1.1rem', fontWeight: 'bold' }}
                            >
                              &times;
                            </button>
                          </div>

                          {/* Line 2: SKU, Stock, Barcode inputs */}
                          <div style={{ display: 'flex', gap: '0.35rem' }}>
                            <input
                              type="text"
                              placeholder="SKU"
                              value={gv.sku}
                              onChange={(e) => {
                                const updated = [...generatedVariants];
                                updated[idx].sku = e.target.value;
                                setGeneratedVariants(updated);
                              }}
                              style={{ flex: 2, padding: '0.3rem', border: '1px solid #cbd5e1', borderRadius: '5px', fontSize: '0.72rem', outline: 'none' }}
                            />
                            <input
                              type="number"
                              placeholder="Stock"
                              value={gv.stock ?? 0}
                              onChange={(e) => {
                                const updated = [...generatedVariants];
                                updated[idx].stock = parseInt(e.target.value) || 0;
                                setGeneratedVariants(updated);
                              }}
                              style={{ flex: 1, padding: '0.3rem', border: '1px solid #cbd5e1', borderRadius: '5px', fontSize: '0.72rem', outline: 'none' }}
                            />
                            <input
                              type="text"
                              placeholder="Barcode"
                              value={gv.barcodes || ''}
                              onChange={(e) => {
                                const updated = [...generatedVariants];
                                updated[idx].barcodes = e.target.value;
                                setGeneratedVariants(updated);
                              }}
                              style={{ flex: 2, padding: '0.3rem', border: '1px solid #cbd5e1', borderRadius: '5px', fontSize: '0.72rem', outline: 'none' }}
                            />
                          </div>

                          {/* Line 3: Pricelist & Batch Pricing switches */}
                          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.7rem', color: '#475569', cursor: 'pointer' }}>
                              <input
                                type="checkbox"
                                checked={!!gv.is_pricelist_managed}
                                onChange={(e) => {
                                  const updated = [...generatedVariants];
                                  updated[idx].is_pricelist_managed = e.target.checked;
                                  setGeneratedVariants(updated);
                                }}
                              />
                              Pricelist
                            </label>
                            
                            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.7rem', color: gv.is_pricelist_managed ? '#475569' : '#9ca3af', cursor: gv.is_pricelist_managed ? 'pointer' : 'not-allowed' }}>
                              <input
                                type="checkbox"
                                checked={!!gv.is_batch_level_pricing_enabled}
                                disabled={!gv.is_pricelist_managed}
                                onChange={(e) => {
                                  const updated = [...generatedVariants];
                                  updated[idx].is_batch_level_pricing_enabled = e.target.checked;
                                  setGeneratedVariants(updated);
                                }}
                              />
                              Batch Cost
                            </label>

                            {/* MRP & Sale Price (if not pricelist managed) */}
                            {!gv.is_pricelist_managed && (
                              <div style={{ display: 'flex', gap: '0.25rem', marginLeft: 'auto' }}>
                                <input
                                  type="number"
                                  placeholder="MRP"
                                  value={gv.mrp ?? 0}
                                  onChange={(e) => {
                                    const updated = [...generatedVariants];
                                    updated[idx].mrp = parseFloat(e.target.value) || 0;
                                    setGeneratedVariants(updated);
                                  }}
                                  style={{ width: '45px', padding: '0.2rem 0.3rem', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.68rem', outline: 'none' }}
                                />
                                <input
                                  type="number"
                                  placeholder="Sale"
                                  value={gv.sale_price ?? 0}
                                  onChange={(e) => {
                                    const updated = [...generatedVariants];
                                    updated[idx].sale_price = parseFloat(e.target.value) || 0;
                                    setGeneratedVariants(updated);
                                  }}
                                  style={{ width: '45px', padding: '0.2rem 0.3rem', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.68rem', outline: 'none' }}
                                />
                              </div>
                            )}
                          </div>

                          {/* Line 4: Subscription Rules Editor (if Subscription product) */}
                          {formData.product_type === 'subscription' && (
                            <div style={{ marginTop: '0.4rem', borderTop: '1px dashed #cbd5e1', paddingTop: '0.4rem' }}>
                              <VariantSubscriptionRulesEditor
                                variantName={gv.name || (gv.attrTexts ? gv.attrTexts.join(', ') : 'Variant')}
                                rule={gv.subscription_rule || {
                                  billing_interval: 'ANNUAL',
                                  base_renewal_price: gv.sale_price || gv.mrp || 0,
                                  resourceRules: []
                                }}
                                onChange={(newRule) => {
                                  const updated = [...generatedVariants];
                                  updated[idx].subscription_rule = newRule;
                                  setGeneratedVariants(updated);
                                }}
                              />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: 'auto', paddingTop: '1.25rem', borderTop: '1px solid #f1f5f9' }}>
              <Button type="button" variant="secondary" onClick={() => setIsCreateOpen(false)} style={{ flex: 1, borderRadius: '8px' }}>Cancel</Button>
              <Button type="submit" style={{ flex: 1, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', backgroundColor: hasVariants ? '#8b5cf6' : '#2563eb' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="16" />
                  <line x1="8" y1="12" x2="16" y2="12" />
                </svg>
                {editingProduct ? 'Save Product' : 'Create Product'}
              </Button>
            </div>
          </form>
        </div>
      </>
      )}
    </div>
  );
};
