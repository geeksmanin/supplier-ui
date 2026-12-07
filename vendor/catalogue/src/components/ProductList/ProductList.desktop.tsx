import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { RotateCw } from 'lucide-react';
import { Product, Variant } from './ProductList';
import { Button, DataTable, Column, Select, apiClient, useToast, ImageUpload, ImportWizard, ImageThumbnailWithZoom, ConfirmModal, Product3DIcon, resolveMediaUrl } from '@geeksman/core-ui';
import { MaxxSyncButton } from '../MaxxSyncButton';

interface ProductListDesktopProps {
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
  pageSize: number;
  setPageSize: (size: number) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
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
  totalItems?: number;
  columnFilters?: Record<string, string>;
  setColumnFilters?: (filters: Record<string, string>) => void;
}

const InputWithIcon: React.FC<{
  icon: React.ReactNode;
  label: string;
  required?: boolean;
  isTextarea?: boolean;
  children: React.ReactNode;
}> = ({ icon, label, required, isTextarea, children }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', width: '100%', textAlign: 'left' }}>
      <label style={{ fontSize: '0.9rem', fontWeight: 600, color: '#374151' }}>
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

export const ProductListDesktop: React.FC<ProductListDesktopProps> = ({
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
  totalItems = 0,
  columnFilters,
  setColumnFilters,
}) => {
  const tenantCode = localStorage.getItem('tenant_code') || 'platform';
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(true);
  const [showColumnDropdown, setShowColumnDropdown] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState<string[]>([
    'index',
    'image',
    'name',
    'skuCode',
    'brand',
    'category',
    'group',
    'tags',
    'status',
    'action'
  ]);

  const ALL_COLUMNS = [
    { key: 'index', label: '#' },
    { key: 'image', label: 'Image' },
    { key: 'name', label: 'Product Name' },
    { key: 'skuCode', label: 'SKU Code' },
    { key: 'brand', label: 'Brand' },
    { key: 'category', label: 'Category' },
    { key: 'group', label: 'Group' },
    { key: 'tags', label: 'Tags' },
    { key: 'status', label: 'Status' },
    { key: 'action', label: 'Actions' },
  ];

  const [activeFormTab, setActiveFormTab] = useState<'general' | 'category' | 'tracking'>('general');
  const { showToast } = useToast();
  const navigate = useNavigate();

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

  const columns: Column<Product>[] = [
    { key: 'index', label: '#', width: '50px', align: 'center', render: (_, __, idx) => (currentPage - 1) * pageSize + idx + 1 },
    {
      key: 'image',
      label: 'Image',
      width: '64px',
      align: 'center',
      render: (_, product) => {
        const firstImg = (product.imagePaths && product.imagePaths[0]) || (product.variants?.[0]?.imagePaths?.[0]) || '';
        return (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <ImageThumbnailWithZoom
              src={firstImg}
              alt={product.name}
              size={36}
              zoomSize={190}
              fallbackIcon={<Product3DIcon size={28} />}
              onClick={(e) => {
                e.stopPropagation();
                handleOpenDetail(product);
              }}
            />
          </div>
        );
      },
    },
    {
      key: 'name',
      label: 'Product Name',
      sortable: true,
      width: '320px',
      filterType: 'text',
      filterPlaceholder: 'Filter Name...',
      render: (val, product) => (
        <span
          style={{ color: '#2563eb', cursor: 'pointer', fontWeight: 500, lineHeight: 1.4, display: 'inline-block' }}
          onClick={() => handleOpenDetail(product)}
        >
          {val}
        </span>
      )
    },
    {
      key: 'skuCode',
      label: 'SKU Code',
      sortable: true,
      width: '160px',
      filterType: 'text',
      render: (val, product) => (
        <span
          style={{
            fontFamily: 'monospace',
            fontWeight: 600,
            color: '#2563eb',
            wordBreak: 'break-word',
            overflowWrap: 'anywhere',
            display: 'inline-block',
            maxWidth: '100%',
            whiteSpace: 'normal',
            cursor: 'pointer',
          }}
          onClick={() => handleOpenDetail(product)}
        >
          {val || <span style={{ color: '#9ca3af', fontStyle: 'italic' }}>-</span>}
        </span>
      ),
    },
    { key: 'brand', label: 'Brand', sortable: true, width: '120px', filterType: 'select', filterOptions: filterOptions.brands },
    { key: 'category', label: 'Category', sortable: true, width: '120px', filterType: 'select', filterOptions: filterOptions.categories },
    { key: 'group', label: 'Group', sortable: true, width: '120px', filterType: 'select', filterOptions: filterOptions.groups },
    {
      key: 'tags',
      label: 'Tags',
      width: '120px',
      render: (val: string[]) => (
        <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
          {val.map(t => (
            <span key={t} style={{
              padding: '0.1rem 0.4rem',
              backgroundColor: 'var(--bg-tertiary)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.75rem',
              color: 'var(--text-secondary)'
            }}>{t}</span>
          ))}
        </div>
      )
    },
    {
      key: 'status',
      label: 'Status',
      align: 'center',
      width: '90px',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Active', value: 'Active' },
        { label: 'Inactive', value: 'Inactive' }
      ],
      render: (_, product) => (
        <span style={{
          padding: '0.15rem 0.5rem',
          backgroundColor: product.isActive ? '#ecfdf5' : '#f3f4f6',
          color: product.isActive ? '#059669' : '#4b5563',
          borderRadius: '12px',
          fontSize: '0.75rem',
          fontWeight: 600
        }}>
          {product.isActive ? 'Active' : 'Inactive'}
        </span>
      )
    },
    {
      key: 'action',
      label: 'Actions',
      align: 'center',
      width: '120px',
      render: (_, product) => (
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', alignItems: 'center' }}>
          <button 
            style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }} 
            onClick={() => handleOpenDetail(product)}
            title="View Product"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>
          <button 
            style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb' }} 
            onClick={() => handleOpenEdit(product)}
            title="Edit Product"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
          </button>
          <button 
            style={{ 
              border: 'none', 
              backgroundColor: '#fef2f2', 
              cursor: 'pointer', 
              padding: '6px', 
              borderRadius: '8px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              color: '#ef4444',
              transition: 'all 0.15s ease'
            }} 
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fee2e2'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#fef2f2'}
            onClick={() => onDeleteProduct(product.id)}
            title="Delete Product"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h18" />
              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
            </svg>
          </button>
        </div>
      )
    }
  ];

  const sidebarStyles: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    right: 0,
    width: hasVariants ? '1120px' : '520px',
    height: '100vh',
    backgroundColor: '#ffffff',
    boxShadow: '-4px 0 15px rgba(0, 0, 0, 0.1)',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
    borderLeft: '1px solid #e5e7eb',
    animation: 'slideInRight 0.25s ease-out',
    transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
  };

  const backdropStyles: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    backdropFilter: 'blur(4px)',
    zIndex: 999
  };

  const activeColumns = columns.filter(col => visibleColumns.includes(col.key));

  return (
    <div style={{ padding: '1rem 2.5rem', fontFamily: 'Inter, system-ui, -apple-system, sans-serif', backgroundColor: '#ffffff', minHeight: '100vh', display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
      {/* Compact Page Header + Action Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem' }}>
        {/* Compact Horizontal Toolbar */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', width: '100%', justifyContent: 'flex-end' }}>
          {/* Search box */}
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              padding: '0.4rem 0.75rem',
              border: '1px solid #cbd5e1',
              borderRadius: '6px',
              fontSize: '0.85rem',
              outline: 'none',
              width: '200px',
            }}
          />
          
          {/* Filter button */}
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            style={{
              padding: '0.4rem 0.75rem',
              border: '1px solid #cbd5e1',
              borderRadius: '6px',
              backgroundColor: showFilters ? '#eff6ff' : '#ffffff',
              color: showFilters ? '#2563eb' : '#4b5563',
              fontSize: '0.85rem',
              fontWeight: 500,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
            Filter
          </button>

          {/* Columns button */}
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => setShowColumnDropdown(!showColumnDropdown)}
              style={{
                padding: '0.4rem 0.75rem',
                border: '1px solid #cbd5e1',
                borderRadius: '6px',
                backgroundColor: '#ffffff',
                color: '#4b5563',
                fontSize: '0.85rem',
                fontWeight: 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line><line x1="15" y1="3" x2="15" y2="21"></line></svg>
              Columns
            </button>
            {showColumnDropdown && (
              <div 
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '4px',
                  backgroundColor: '#ffffff',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  zIndex: 1000,
                  padding: '0.5rem',
                  minWidth: '160px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                }}
                onMouseLeave={() => setShowColumnDropdown(false)}
              >
                {ALL_COLUMNS.map(col => (
                  <label key={col.key} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: '#374151', cursor: 'pointer', padding: '2px 4px' }}>
                    <input
                      type="checkbox"
                      checked={visibleColumns.includes(col.key)}
                      onChange={() => {
                        if (visibleColumns.includes(col.key)) {
                          setVisibleColumns(visibleColumns.filter(k => k !== col.key));
                        } else {
                          setVisibleColumns([...visibleColumns, col.key]);
                        }
                      }}
                    />
                    {col.label}
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Refresh button */}
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            style={{
              padding: '0.45rem 0.65rem',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              backgroundColor: '#ffffff',
              color: '#475569',
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
              transition: 'all 0.15s ease',
            }}
            title="Refresh Products"
          >
            <RotateCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>

          {/* Import Button */}
          <Button onClick={() => setIsImportOpen(true)} variant="secondary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}>Import</Button>

          {/* Create Product button */}
          <Button onClick={handleOpenCreate} variant="primary" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', fontWeight: 600, whiteSpace: 'nowrap' }}>+ Create Product</Button>

          {/* MaxxERP Sync button component */}
          <MaxxSyncButton onSyncTriggered={onRefresh} />
        </div>
      </div>

      <DataTable
        columns={activeColumns}
        data={products}
        searchVal={searchQuery}
        setSearchVal={setSearchQuery}
        searchPlaceholder="Search in catalogue..."
        pageSize={pageSize}
        setPageSize={setPageSize}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalItems={totalItems}
        hideSearch={true}
        hideFilterRow={!showFilters}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        onRowClick={(row) => handleOpenDetail(row)}
      />

      <ImportWizard 
        isOpen={isImportOpen} 
        onClose={() => setIsImportOpen(false)} 
        entityType="catalogue" 
        onImportComplete={onRefresh} 
      />

      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      {isCreateOpen && (
        <>
          <div style={backdropStyles} onClick={() => setIsCreateOpen(false)} />
          <div style={sidebarStyles}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#ffffff' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  backgroundColor: '#f5f3ff',
                  color: '#6366f1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(99, 102, 241, 0.08)'
                }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <path d="M16 10a4 4 0 0 1-8 0" />
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#1f2937' }}>
                    {editingProduct ? 'Edit Product' : 'Create Product'}
                  </h3>
                  <span style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '0.15rem', display: 'inline-block' }}>
                    Add a new product to your inventory
                  </span>
                </div>
              </div>
              <button 
                onClick={() => setIsCreateOpen(false)} 
                style={{ 
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: '#f3f4f6',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#4b5563',
                  fontSize: '1rem',
                  fontWeight: 'bold',
                  transition: 'background-color 0.15s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e5e7eb'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flex: 1, overflow: 'hidden', height: 'calc(100vh - 120px)' }}>
              
              {/* Left Column: Product Info */}
              <div style={{ 
                flex: 1, 
                padding: '1.5rem', 
                overflowY: 'auto', 
                display: 'flex', 
                flexDirection: 'column', 
                gap: '1.25rem', 
                borderRight: hasVariants ? '1px solid #f3f4f6' : 'none'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f3f4f6', paddingBottom: '0.5rem' }}>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#1f2937' }}>Product Details</h4>
                  
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: '#2563eb', cursor: 'pointer', fontWeight: 600 }}>
                    <input
                      type="checkbox"
                      checked={hasVariants}
                      onChange={(e) => setHasVariants(e.target.checked)}
                      style={{ cursor: 'pointer' }}
                    />
                    Product has multiple variants
                  </label>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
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
                    <div style={{ width: '180px', flexShrink: 0 }}>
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
                        minHeight: '80px', 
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

                  <div style={{ display: 'flex', gap: '1rem' }}>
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
                        options={
                          formData.brand_id
                            ? [
                                { value: formData.brand_id, label: editingProduct?.brand || 'Selected' }
                              ]
                            : []
                        }
                        async={{
                          url: '/catalogue/brands',
                          params: { limit: 10 },
                          transform: (res: any) => [
                            { value: '', label: 'None (Generic)' },
                            ...(res?.data || []).map((b: any) => ({ value: String(b.id), label: b.name }))
                          ]
                        }}
                      />
                    </InputWithIcon>
                  </div>

                  <div style={{ display: 'flex', gap: '1rem' }}>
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
                        options={
                          formData.category_id
                            ? [
                                { value: formData.category_id, label: editingProduct?.category || 'Selected' }
                              ]
                            : []
                        }
                        async={{
                          url: '/catalogue/categories',
                          params: { limit: 10 },
                          transform: (res: any) => [
                            { value: '', label: 'None' },
                            ...(res?.data || []).map((c: any) => ({ value: String(c.id), label: c.name }))
                          ]
                        }}
                      />
                    </InputWithIcon>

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
                        options={
                          formData.group_id
                            ? [
                                { value: formData.group_id, label: editingProduct?.group || 'Selected' }
                              ]
                            : []
                        }
                        async={{
                          url: '/catalogue/groups',
                          params: { limit: 10 },
                          transform: (res: any) => [
                            { value: '', label: 'None' },
                            ...(res?.data || []).map((g: any) => ({ value: String(g.id), label: g.name }))
                          ]
                        }}
                      />
                    </InputWithIcon>
                  </div>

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

                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <div style={{ flex: 1 }}>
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
                    </div>

                    {!hasVariants && (
                      <div style={{ flex: 1 }}>
                        <InputWithIcon
                          icon={
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                              <line x1="9" y1="3" x2="9" y2="21" />
                            </svg>
                          }
                          label="SKU Code"
                        >
                          <input
                            type="text"
                            placeholder="e.g. WIDGET-RED"
                            value={formData.sku}
                            onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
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
                    )}
                  </div>

                  <InputWithIcon
                    icon={
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="3" y1="5" x2="3" y2="19" />
                        <line x1="8" y1="5" x2="8" y2="19" />
                        <line x1="12" y1="5" x2="12" y2="19" />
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

                  {/* Price List Managed Toggle */}
                  {tenantCode !== 'ajitpharma' && (
                    <div
                      onClick={() => setFormData({ ...formData, is_pricelist_managed: !formData.is_pricelist_managed })}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem',
                        borderRadius: '10px', border: `1.5px solid ${formData.is_pricelist_managed ? '#2563eb' : '#e5e7eb'}`,
                        backgroundColor: formData.is_pricelist_managed ? '#f9fafb' : '#ffffff', cursor: 'pointer', userSelect: 'none'
                      }}
                    >
                      <div style={{ width: '36px', height: '20px', borderRadius: '999px', backgroundColor: formData.is_pricelist_managed ? '#2563eb' : '#d1d5db', position: 'relative', flexShrink: 0 }}>
                        <div style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#fff', position: 'absolute', top: '3px', left: formData.is_pricelist_managed ? '19px' : '3px', transition: 'left 0.2s' }} />
                      </div>
                      <div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: formData.is_pricelist_managed ? '#1f2937' : '#374151' }}>Price List Managed</div>
                        <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>Dynamic price resolutions will override base retail/unit prices</div>
                      </div>
                    </div>
                  )}

                  {/* MRP and Sale Price Inputs (conditional) */}
                  {!formData.is_pricelist_managed && (
                    <div style={{ display: 'flex', gap: '1rem' }}>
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
                      backgroundColor: formData.is_batch_level_pricing_enabled ? '#f9fafb' : '#ffffff', cursor: 'pointer', userSelect: 'none'
                    }}
                  >
                    <div style={{ width: '36px', height: '20px', borderRadius: '999px', backgroundColor: formData.is_batch_level_pricing_enabled ? '#2563eb' : '#d1d5db', position: 'relative', flexShrink: 0 }}>
                      <div style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#fff', position: 'absolute', top: '3px', left: formData.is_batch_level_pricing_enabled ? '19px' : '3px', transition: 'left 0.2s' }} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: formData.is_batch_level_pricing_enabled ? '#1f2937' : '#374151' }}>Batch Level Pricing</div>
                      <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>Calculate variant prices using batch cost rules</div>
                    </div>
                  </div>

                  {/* Order Limits: MOQ and Order Multiple */}
                  <div style={{ display: 'flex', gap: '1rem' }}>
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

                  <div style={{
                    display: 'flex',
                    padding: '0.85rem 1.25rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    backgroundColor: '#f9fafb',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: '0.5rem'
                  }}>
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
                        flex: 1
                      }}
                    >
                      <div style={{
                        width: '38px',
                        height: '20px',
                        borderRadius: '99px',
                        backgroundColor: formData.is_batch_tracking_enabled ? '#3b82f6' : '#cbd5e1',
                        position: 'relative',
                        transition: 'background-color 0.2s ease'
                      }}>
                        <div style={{
                          width: '14px',
                          height: '14px',
                          borderRadius: '50%',
                          backgroundColor: '#ffffff',
                          position: 'absolute',
                          top: '3px',
                          left: formData.is_batch_tracking_enabled ? '21px' : '3px',
                          transition: 'left 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.15)'
                        }} />
                      </div>
                      
                      <div style={{ color: '#4b5563', display: 'flex', alignItems: 'center' }}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                          <line x1="12" y1="22.08" x2="12" y2="12" />
                        </svg>
                      </div>
                      
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151' }}>
                        Batch Tracking
                      </span>
                    </div>

                    {formData.is_batch_tracking_enabled && (
                      <>
                        <div style={{ width: '1px', height: '24px', backgroundColor: '#e5e7eb', margin: '0 1rem' }} />
                        <div 
                          onClick={() => setFormData({ ...formData, is_expiry_enabled: !formData.is_expiry_enabled })}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            cursor: 'pointer',
                            userSelect: 'none',
                            flex: 1
                          }}
                        >
                          <div style={{
                            width: '38px',
                            height: '20px',
                            borderRadius: '99px',
                            backgroundColor: formData.is_expiry_enabled ? '#3b82f6' : '#cbd5e1',
                            position: 'relative',
                            transition: 'background-color 0.2s ease'
                          }}>
                            <div style={{
                              width: '14px',
                              height: '14px',
                              borderRadius: '50%',
                              backgroundColor: '#ffffff',
                              position: 'absolute',
                              top: '3px',
                              left: formData.is_expiry_enabled ? '21px' : '3px',
                              transition: 'left 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.15)'
                            }} />
                          </div>
                          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151' }}>
                            Expiry Tracking
                          </span>
                        </div>
                      </>
                    )}

                    <div style={{ width: '1px', height: '24px', backgroundColor: '#e5e7eb', margin: '0 1rem' }} />

                    <div 
                      onClick={() => setFormData({ ...formData, is_serial_tracking_enabled: !formData.is_serial_tracking_enabled })}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        cursor: 'pointer',
                        userSelect: 'none',
                        flex: 1
                      }}
                    >
                      <div style={{
                        width: '38px',
                        height: '20px',
                        borderRadius: '99px',
                        backgroundColor: formData.is_serial_tracking_enabled ? '#3b82f6' : '#cbd5e1',
                        position: 'relative',
                        transition: 'background-color 0.2s ease'
                      }}>
                        <div style={{
                          width: '14px',
                          height: '14px',
                          borderRadius: '50%',
                          backgroundColor: '#ffffff',
                          position: 'absolute',
                          top: '3px',
                          left: formData.is_serial_tracking_enabled ? '21px' : '3px',
                          transition: 'left 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.15)'
                        }} />
                      </div>

                      <div style={{ color: '#4b5563', display: 'flex', alignItems: 'center' }}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 7V5a2 2 0 0 1 2-2h2" />
                          <path d="M17 3h2a2 2 0 0 1 2 2v2" />
                          <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
                          <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
                        </svg>
                      </div>

                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151' }}>
                        Serial Tracking
                      </span>
                    </div>
                  </div>

                  <div style={{
                    display: 'flex',
                    padding: '0.85rem 1.25rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    backgroundColor: '#f9fafb',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: '0.5rem'
                  }}>
                    <div 
                      onClick={() => setFormData({ ...formData, is_active: !formData.is_active })}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        cursor: 'pointer',
                        userSelect: 'none',
                        flex: 1
                      }}
                    >
                      <div style={{
                        width: '38px',
                        height: '20px',
                        borderRadius: '99px',
                        backgroundColor: formData.is_active ? '#10b981' : '#cbd5e1',
                        position: 'relative',
                        transition: 'background-color 0.2s ease'
                      }}>
                        <div style={{
                          width: '14px',
                          height: '14px',
                          borderRadius: '50%',
                          backgroundColor: '#ffffff',
                          position: 'absolute',
                          top: '3px',
                          left: formData.is_active ? '21px' : '3px',
                          transition: 'left 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.15)'
                        }} />
                      </div>
                      
                      <div style={{ color: '#4b5563', display: 'flex', alignItems: 'center' }}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                          <polyline points="22 4 12 14.01 9 11.01" />
                        </svg>
                      </div>
                      
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151' }}>
                        Active Status
                      </span>
                    </div>
                  </div>

                  {/* Packaging Options Section */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', borderTop: '1px solid #f3f4f6', paddingTop: '1.25rem', marginTop: '0.5rem' }}>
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
                      <span style={{ fontSize: '0.8rem', color: '#9ca3af', fontStyle: 'italic' }}>No packaging options configured.</span>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {(formData.packings || []).map((packing, index) => (
                          <div key={(packing as any).id || packing.name || `pkg_${index}`} style={{
                            display: 'flex',
                            gap: '0.5rem',
                            alignItems: 'center',
                            backgroundColor: '#f9fafb',
                            padding: '0.75rem',
                            borderRadius: '8px',
                            border: '1px solid #e5e7eb'
                          }}>
                            <input
                              type="text"
                              placeholder="Name"
                              value={packing.name}
                              onChange={(e) => {
                                const updated = [...formData.packings];
                                updated[index].name = e.target.value;
                                setFormData({ ...formData, packings: updated });
                              }}
                              style={{ flex: 2, padding: '0.4rem 0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.82rem', width: '100px' }}
                              required
                            />
                            <input
                              type="number"
                              placeholder="Multiplier"
                              value={packing.size}
                              onChange={(e) => {
                                const updated = [...formData.packings];
                                updated[index].size = Number(e.target.value) || 1;
                                setFormData({ ...formData, packings: updated });
                              }}
                              style={{ width: '60px', padding: '0.4rem 0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.82rem' }}
                              required
                              min="0.0001"
                              step="any"
                            />
                            <input
                              type="text"
                              placeholder="Remarks"
                              value={packing.remarks}
                              onChange={(e) => {
                                const updated = [...formData.packings];
                                updated[index].remarks = e.target.value;
                                setFormData({ ...formData, packings: updated });
                              }}
                              style={{ flex: 3, padding: '0.4rem 0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.82rem', width: '100px' }}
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
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* General Action Buttons when not in multi-column variants mode */}
                {!hasVariants && (
                  <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid #e5e7eb' }}>
                    <button 
                      type="button" 
                      onClick={() => setIsCreateOpen(false)}
                      style={{
                        padding: '0.6rem 1.25rem',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        backgroundColor: '#ffffff',
                        color: '#374151',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ffffff'}
                    >
                      Cancel
                    </button>
                    
                    <button 
                      type="submit"
                      style={{
                        padding: '0.6rem 1.25rem',
                        border: 'none',
                        borderRadius: '8px',
                        backgroundColor: '#2563eb',
                        color: '#ffffff',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        transition: 'all 0.15s ease',
                        boxShadow: '0 2px 6px rgba(37, 99, 235, 0.15)'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ marginRight: '0.5rem' }}>
                        <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" />
                        <line x1="12" y1="8" x2="12" y2="16" stroke="currentColor" />
                        <line x1="8" y1="12" x2="16" y2="12" stroke="currentColor" />
                      </svg>
                      {editingProduct ? 'Save Product' : 'Create Product'}
                    </button>
                  </div>
                )}
              </div>

              {/* Right Column: Variants Configuration */}
              {hasVariants && (
                <div style={{ 
                  width: '500px', 
                  padding: '1.5rem', 
                  overflowY: 'auto', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '1.25rem',
                  backgroundColor: '#faf5ff'
                }}>
                  <div style={{ borderBottom: '1px solid #f3e8ff', paddingBottom: '0.5rem', textAlign: 'left' }}>
                    <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#6b21a8' }}>Attributes & Variants</h4>
                    <p style={{ margin: '0.15rem 0 0 0', fontSize: '0.78rem', color: '#7c3aed' }}>Select combinations to generate variants list</p>
                  </div>

                  {/* Attributes Selector Dropdown */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', textAlign: 'left' }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#6b21a8' }}>Configure Option Attribute</label>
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
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', textAlign: 'left' }}>
                    {localAttributesList
                      .filter(attr => activeAttributeIds.includes(String(attr.id)))
                      .map(attr => {
                        const selectedVals = bulkSelectedValues[String(attr.id)] || [];
                        return (
                          <div key={attr.id} style={{ 
                            padding: '0.85rem', 
                            backgroundColor: '#ffffff', 
                            border: '1.5px solid #f3e8ff', 
                            borderRadius: '10px',
                            boxShadow: '0 1px 3px rgba(139, 92, 246, 0.05)'
                          }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#4b5563' }}>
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
                                  fontSize: '1.1rem',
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
                            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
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
                                      padding: '0.2rem 0.55rem',
                                      borderRadius: '6px',
                                      fontSize: '0.75rem',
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

                    {/* Inline Attribute Creator Panel */}
                    {showAddAttributeInline ? (
                      <div style={{ 
                        padding: '1rem', 
                        backgroundColor: '#ffffff', 
                        border: '1.5px dashed #8b5cf6', 
                        borderRadius: '10px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.75rem'
                      }}>
                        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#6b21a8' }}>New Custom Attribute</div>
                        <input
                          type="text"
                          placeholder="Attribute name (e.g. Size)"
                          value={inlineAttrName}
                          onChange={(e) => setInlineAttrName(e.target.value)}
                          style={{
                            padding: '0.45rem 0.6rem',
                            border: '1.5px solid #e5e7eb',
                            borderRadius: '6px',
                            fontSize: '0.8rem',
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
                            padding: '0.45rem 0.6rem',
                            border: '1.5px solid #e5e7eb',
                            borderRadius: '6px',
                            fontSize: '0.8rem',
                            outline: 'none',
                            width: '100%'
                          }}
                        />
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            onClick={() => setShowAddAttributeInline(false)}
                            style={{ padding: '0.35rem 0.75rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer', backgroundColor: '#ffffff' }}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={handleAddAttributeInline}
                            style={{ padding: '0.35rem 0.75rem', border: 'none', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer', backgroundColor: '#8b5cf6', color: '#ffffff', fontWeight: 600 }}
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
                          padding: '0.55rem',
                          border: '1.5px dashed #8b5cf6',
                          borderRadius: '10px',
                          color: '#8b5cf6',
                          backgroundColor: 'transparent',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.35rem',
                          transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f5f3ff'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <circle cx="12" cy="12" r="10" />
                          <line x1="12" y1="8" x2="12" y2="16" />
                          <line x1="8" y1="12" x2="16" y2="12" />
                        </svg>
                        + Add Custom Option
                      </button>
                    )}
                  </div>

                  {/* Generator Action Controls */}
                  {activeAttributeIds.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.6rem 0.8rem', backgroundColor: '#ffffff', borderRadius: '8px', border: '1.5px solid #e9d5ff', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Button
                          type="button"
                          variant="primary"
                          disabled={pendingCombinationCount === 0}
                          onClick={handleGenerateAndAddCombinations}
                          style={{
                            padding: '0.35rem 0.85rem',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            backgroundColor: pendingCombinationCount > 0 ? '#7c3aed' : '#cbd5e1',
                            borderColor: pendingCombinationCount > 0 ? '#7c3aed' : '#cbd5e1',
                            color: '#ffffff',
                            borderRadius: '6px',
                            cursor: pendingCombinationCount > 0 ? 'pointer' : 'not-allowed',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            height: '32px',
                          }}
                        >
                          <span>✦ Generate & Add to List</span>
                          {pendingCombinationCount > 0 && (
                            <span style={{ backgroundColor: 'rgba(255,255,255,0.28)', padding: '0.1rem 0.45rem', borderRadius: '10px', fontSize: '0.72rem' }}>
                              +{pendingCombinationCount}
                            </span>
                          )}
                        </Button>

                        <Button
                          type="button"
                          variant="secondary"
                          onClick={handleClearAttributeSelections}
                          style={{
                            padding: '0.3rem 0.65rem',
                            fontSize: '0.75rem',
                            borderColor: '#d1d5db',
                            color: '#4b5563',
                            borderRadius: '6px',
                            height: '32px',
                          }}
                        >
                          Reset Chips
                        </Button>
                      </div>

                      {generatedVariants.length > 0 && (
                        <button
                          type="button"
                          onClick={handleClearAllVariants}
                          style={{
                            border: 'none',
                            background: 'none',
                            color: '#ef4444',
                            fontSize: '0.75rem',
                            cursor: 'pointer',
                            fontWeight: 600,
                            padding: '0.2rem 0.4rem',
                            textDecoration: 'underline',
                          }}
                        >
                          Clear All ({generatedVariants.length})
                        </button>
                      )}
                    </div>
                  )}

                  {/* Generated Combinations Configurator */}
                  {/* Generated Combinations Configurator */}
                  {generatedVariants.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', textAlign: 'left', marginTop: '0.5rem', overflowX: 'auto' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#374151' }}>Generated Variations ({generatedVariants.length})</span>
                      
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem', textAlign: 'left', minWidth: '600px' }}>
                        <thead>
                          <tr style={{ borderBottom: '1.5px solid #e5e7eb' }}>
                            <th style={{ padding: '0.5rem', color: '#4b5563', fontWeight: 600 }}>Variant</th>
                            <th style={{ padding: '0.5rem', color: '#4b5563', fontWeight: 600 }}>SKU Code</th>
                            <th style={{ padding: '0.5rem', color: '#4b5563', fontWeight: 600, textAlign: 'center' }}>Pricelist</th>
                            <th style={{ padding: '0.5rem', color: '#4b5563', fontWeight: 600, textAlign: 'center' }}>Batch Price</th>
                            <th style={{ padding: '0.5rem', color: '#4b5563', fontWeight: 600 }}>MRP / Sale Price</th>
                            <th style={{ padding: '0.5rem', color: '#4b5563', fontWeight: 600 }}>Stock</th>
                            <th style={{ padding: '0.5rem', color: '#4b5563', fontWeight: 600 }}>Barcode</th>
                            <th style={{ padding: '0.5rem', color: '#4b5563', fontWeight: 600, textAlign: 'center' }}>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {generatedVariants.map((gv, idx) => (
                            <tr key={(gv as any).id || (gv as any).variant_id || gv.sku || `gv_${idx}`} style={{ borderBottom: '1px solid #f3f4f6' }}>
                              <td style={{ padding: '0.5rem', fontWeight: 600, color: '#111827' }}>
                                {gv.attrTexts.join(', ')}
                              </td>
                              <td style={{ padding: '0.5rem' }}>
                                <input
                                  type="text"
                                  placeholder="SKU"
                                  value={gv.sku}
                                  onChange={(e) => {
                                    const updated = [...generatedVariants];
                                    updated[idx].sku = e.target.value;
                                    setGeneratedVariants(updated);
                                  }}
                                  style={{ padding: '0.35rem 0.5rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.75rem', width: '100%', maxWidth: '120px', outline: 'none', fontFamily: 'monospace' }}
                                />
                              </td>
                              <td style={{ padding: '0.5rem', textAlign: 'center' }}>
                                <input
                                  type="checkbox"
                                  checked={!!gv.is_pricelist_managed}
                                  onChange={(e) => {
                                    const updated = [...generatedVariants];
                                    updated[idx].is_pricelist_managed = e.target.checked;
                                    setGeneratedVariants(updated);
                                  }}
                                  style={{ cursor: 'pointer' }}
                                />
                              </td>
                              <td style={{ padding: '0.5rem', textAlign: 'center' }}>
                                <input
                                  type="checkbox"
                                  checked={!!gv.is_batch_level_pricing_enabled}
                                  disabled={!gv.is_pricelist_managed}
                                  onChange={(e) => {
                                    const updated = [...generatedVariants];
                                    updated[idx].is_batch_level_pricing_enabled = e.target.checked;
                                    setGeneratedVariants(updated);
                                  }}
                                  style={{ cursor: gv.is_pricelist_managed ? 'pointer' : 'not-allowed' }}
                                />
                              </td>
                              <td style={{ padding: '0.5rem' }}>
                                {!gv.is_pricelist_managed ? (
                                  <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                                    <input
                                      type="number"
                                      placeholder="MRP"
                                      value={gv.mrp ?? 0}
                                      onChange={(e) => {
                                        const updated = [...generatedVariants];
                                        updated[idx].mrp = parseFloat(e.target.value) || 0;
                                        setGeneratedVariants(updated);
                                      }}
                                      style={{ padding: '0.35rem 0.5rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.75rem', width: '60px', outline: 'none' }}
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
                                      style={{ padding: '0.35rem 0.5rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.75rem', width: '60px', outline: 'none' }}
                                    />
                                  </div>
                                ) : (
                                  <span style={{ fontSize: '0.7rem', color: '#9ca3af', fontStyle: 'italic' }}>Pricelist Managed</span>
                                )}
                              </td>
                              <td style={{ padding: '0.5rem' }}>
                                <input
                                  type="number"
                                  placeholder="Stock"
                                  value={gv.stock ?? 0}
                                  onChange={(e) => {
                                    const updated = [...generatedVariants];
                                    updated[idx].stock = parseInt(e.target.value) || 0;
                                    setGeneratedVariants(updated);
                                  }}
                                  style={{ padding: '0.35rem 0.5rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.75rem', width: '100%', maxWidth: '60px', outline: 'none' }}
                                />
                              </td>
                              <td style={{ padding: '0.5rem' }}>
                                <input
                                  type="text"
                                  placeholder="Barcode"
                                  value={gv.barcodes || ''}
                                  onChange={(e) => {
                                    const updated = [...generatedVariants];
                                    updated[idx].barcodes = e.target.value;
                                    setGeneratedVariants(updated);
                                  }}
                                  style={{ padding: '0.35rem 0.5rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.75rem', width: '100%', maxWidth: '100px', outline: 'none' }}
                                />
                              </td>
                              <td style={{ padding: '0.5rem', textAlign: 'center' }}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setGeneratedVariants(prev => prev.filter((_, i) => i !== idx));
                                  }}
                                  style={{
                                    border: 'none',
                                    background: 'none',
                                    cursor: 'pointer',
                                    color: '#ef4444',
                                    fontSize: '1.1rem',
                                    fontWeight: 'bold',
                                    padding: '0 4px'
                                  }}
                                  title="Remove Variant"
                                >
                                  &times;
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Actions for right column */}
                  <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: 'auto', paddingTop: '1.25rem', borderTop: '1px solid #f3e8ff' }}>
                    <button 
                      type="button" 
                      onClick={() => setIsCreateOpen(false)}
                      style={{
                        padding: '0.55rem 1.1rem',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        backgroundColor: '#ffffff',
                        color: '#475569',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      Cancel
                    </button>
                    
                    <button 
                      type="submit"
                      style={{
                        padding: '0.55rem 1.1rem',
                        border: 'none',
                        borderRadius: '8px',
                        backgroundColor: '#8b5cf6',
                        color: '#ffffff',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        boxShadow: '0 2px 6px rgba(139, 92, 246, 0.2)'
                      }}
                    >
                      Save Product
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </>
      )}
    </div>
  );
};
