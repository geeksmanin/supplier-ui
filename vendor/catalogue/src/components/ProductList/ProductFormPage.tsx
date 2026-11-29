import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  apiClient, 
  useToast, 
  useMediaQuery,
  useFormDraft,
  DraftBanner,
  Button,
  Input,
  Select,
  QuickMasterModal
} from '@geeksman/core-ui';

import { ProductFormPageDesktop } from './ProductFormPage.desktop';
import { ProductFormPageMobile } from './ProductFormPage.mobile';

export interface ResourceRuleConfig {
  resource_type: 'USER' | 'COMPANY' | 'BRANCH';
  display_name: string;
  included_quantity: number;
  max_allowed: number;
  can_extend: boolean;
  addon_purchase_rate: number;
  addon_renewal_rate: number;
}

export interface SubscriptionRuleConfig {
  billing_interval: 'ANNUAL' | 'MONTHLY';
  base_renewal_price: number;
  resourceRules: ResourceRuleConfig[];
}

export interface Variant {
  id?: string | number;
  name: string;
  sku: string;
  sku_code?: string;
  price: number;
  hsn: string;
  weight: number;
  dimensions: string;
  attributes: Record<string, string>;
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
  is_price_tax_inclusive?: boolean;
  min_order_quantity?: number;
  order_multiple?: number;
  mrp?: number;
  sale_price?: number;
  is_active?: boolean;
  packings?: Array<{ name: string; size: number; is_default: boolean; remarks: string }>;
  stock?: number;
  subscription_rule?: SubscriptionRuleConfig;
}

export interface MetadataItem {
  id: string | number;
  name: string;
  values?: any[];
}

export interface ProductFormPageProps {
  id?: string;
  isEdit: boolean;
  loading: boolean;
  formData: {
    name: string;
    description: string;
    product_type: string;
    brand_id: string;
    category_id: string;
    group_id: string;
    is_batch_tracking_enabled: boolean;
    is_expiry_enabled: boolean;
    is_serial_tracking_enabled: boolean;
    barcodes: string;
    tags: string;
    hsn: string;
    hsn_id: string;
    is_active: boolean;
    is_pricelist_managed: boolean;
    is_batch_level_pricing_enabled: boolean;
    is_price_tax_inclusive: boolean;
    min_order_quantity: number;
    order_multiple: number;
    mrp: number;
    sale_price: number;
    sku: string;
    unit: string;
    packings: Array<{ name: string; size: number; is_default: boolean; remarks: string }>;
    image_paths: string[];
    is_refillable: boolean;
    is_returnable_container: boolean;
    default_container_product_id: string;
    default_container_variant_id: string;
    container_capacity: number;
    container_capacity_uom: string;
  };
  brandsList: MetadataItem[];
  categoriesList: MetadataItem[];
  groupsList: MetadataItem[];
  localAttributesList: any[];
  activeAttributeIds: string[];
  generatedVariants: Variant[];
  hsnList: any[];
  hasVariants: boolean;
  expandedVariantIdx: number | null;
  showAddAttributeInline: boolean;
  inlineAttrName: string;
  inlineAttrValues: string;
  setInlineAttrName: (v: string) => void;
  setInlineAttrValues: (v: string) => void;
  setShowAddAttributeInline: (v: boolean) => void;
  setHasVariants: (v: boolean) => void;
  setActiveAttributeIds: React.Dispatch<React.SetStateAction<string[]>>;
  setBulkSelectedValues: React.Dispatch<React.SetStateAction<Record<string, string[]>>>;
  bulkSelectedValues: Record<string, string[]>;
  setGeneratedVariants: React.Dispatch<React.SetStateAction<Variant[]>>;
  setExpandedVariantIdx: (v: number | null) => void;
  handleChange: (fields: Partial<any>) => void;
  handleCancel: () => void;
  handleSubmit: (e: React.FormEvent) => void;
  handleAddAttributeInline: (e: React.MouseEvent) => void;
  handleGenerateAndAddCombinations: () => void;
  handleClearAttributeSelections: () => void;
  handleClearAllVariants: () => void;
  pendingCombinationCount: number;
  // Draft props
  hasDraft: boolean;
  draftTime: string | null;
  handleRestoreDraft: () => void;
  handleDismissDraft: () => void;
  onAddBrandClick: (name?: string) => void;
  onAddCategoryClick: (name?: string) => void;
  onAddGroupClick: (name?: string) => void;
  onAddHsnClick: (name?: string) => void;
}


export const ProductFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 768px)');

  const isEdit = !!id;

  // Metadata lists
  const [brandsList, setBrandsList] = useState<MetadataItem[]>([]);
  const [categoriesList, setCategoriesList] = useState<MetadataItem[]>([]);
  const [groupsList, setGroupsList] = useState<MetadataItem[]>([]);
  const [attributesList, setAttributesList] = useState<any[]>([]);
  const [localAttributesList, setLocalAttributesList] = useState<any[]>([]);
  const [hsnList, setHsnList] = useState<any[]>([]);

  // Form states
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
    hsn_id: '',
    is_active: true,
    is_pricelist_managed: false,
    is_batch_level_pricing_enabled: false,
    is_price_tax_inclusive: false,
    min_order_quantity: 0,
    order_multiple: 1,
    mrp: 0,
    sale_price: 0,
    sku: '',
    unit: '',
    packings: [] as Array<{ name: string; size: number; is_default: boolean; remarks: string }>,
    image_paths: [] as string[],
    is_refillable: false,
    is_returnable_container: false,
    default_container_product_id: '',
    default_container_variant_id: '',
    container_capacity: 0,
    container_capacity_uom: '',
  });

  const [hasVariants, setHasVariants] = useState(false);
  const [bulkSelectedValues, setBulkSelectedValues] = useState<Record<string, string[]>>({});
  const [activeAttributeIds, setActiveAttributeIds] = useState<string[]>([]);
  const EMPTY_VARIANT: Variant = { name: '', sku: '', sku_code: '', price: 0, hsn: '', weight: 0, dimensions: '', attributes: {}, attrTexts: [] };
  const [generatedVariants, setGeneratedVariants] = useState<Variant[]>(!id ? [{ ...EMPTY_VARIANT }] : []);
  const [expandedVariantIdx, setExpandedVariantIdx] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [showAddAttributeInline, setShowAddAttributeInline] = useState(false);

  // Quick master creation configuration
  const [masterCreateConfig, setMasterCreateConfig] = useState<{
    isOpen: boolean;
    type: 'brands' | 'categories' | 'groups' | 'hsn-masters';
    label: string;
    endpoint: string;
    name?: string;
  }>({
    isOpen: false,
    type: 'brands',
    label: 'Brand',
    endpoint: '/catalogue/brands',
    name: '',
  });

  const [inlineAttrName, setInlineAttrName] = useState('');
  const [inlineAttrValues, setInlineAttrValues] = useState('');

  const generatedVariantsRef = React.useRef(generatedVariants);
  generatedVariantsRef.current = generatedVariants;
  const isHydratingRef = React.useRef(isEdit);
  useEffect(() => {
    generatedVariantsRef.current = generatedVariants;
  }, [generatedVariants]);

  const compositeDraftData = React.useMemo(() => ({
    formData,
    hasVariants,
    bulkSelectedValues,
    activeAttributeIds,
    generatedVariants,
  }), [formData, hasVariants, bulkSelectedValues, activeAttributeIds, generatedVariants]);

  // ── IndexedDB Draft Auto-save / Restore ──
  const { hasDraft, draftTime, handleRestoreDraft, handleDismissDraft, handleClearDraft } = useFormDraft({
    formKey: 'catalogue-product-create',
    formData: compositeDraftData,
    isEdit,
    onRestore: (draft: any) => {
      if (!draft) return;
      const restoredFormData = draft.formData || draft;
      setFormData(prev => ({ ...prev, ...restoredFormData }));
      if (draft.hasVariants !== undefined) {
        setHasVariants(draft.hasVariants);
      }
      if (draft.bulkSelectedValues) {
        setBulkSelectedValues(draft.bulkSelectedValues);
      }
      if (draft.activeAttributeIds) {
        setActiveAttributeIds(draft.activeAttributeIds);
      }
      if (draft.generatedVariants) {
        setGeneratedVariants(draft.generatedVariants);
      }
    },
  });

  // Fetch metadata on mount
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [bRes, cRes, gRes, hRes, aRes] = await Promise.all([
          apiClient.get('/catalogue/brands', { params: { limit: 200 } }).catch(() => null),
          apiClient.get('/catalogue/categories', { params: { limit: 200 } }).catch(() => null),
          apiClient.get('/catalogue/groups', { params: { limit: 200 } }).catch(() => null),
          apiClient.get('/catalogue/hsn-masters', { params: { limit: 200 } }).catch(() => null),
          apiClient.get('/catalogue/attributes', { params: { limit: 200 } }).catch(() => null),
        ]);
        if (bRes?.data?.data) setBrandsList(bRes.data.data);
        if (cRes?.data?.data) setCategoriesList(cRes.data.data);
        if (gRes?.data?.data) setGroupsList(gRes.data.data);
        if (hRes?.data?.data) setHsnList(hRes.data.data);
        if (aRes?.data?.data) {
          setAttributesList(aRes.data.data);
          setLocalAttributesList(aRes.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch metadata lists', err);
      }
    };
    fetchMetadata();
  }, []);

  // Fetch product details if editing
  useEffect(() => {
    if (!isEdit) return;

    const fetchProduct = async () => {
      isHydratingRef.current = true;
      setLoading(true);
      try {
        const res = await apiClient.get(`/catalogue/products/${id}`);
        const p = res.data?.data;
        if (p) {
          // Fetch currently selected items to populate their labels in the Select dropdowns
          const promises = [];
          if (p.brand_id) promises.push(apiClient.get(`/catalogue/brands/${p.brand_id}`).then(r => r.data?.data).catch(() => null));
          else promises.push(Promise.resolve(null));

          if (p.category_id) promises.push(apiClient.get(`/catalogue/categories/${p.category_id}`).then(r => r.data?.data).catch(() => null));
          else promises.push(Promise.resolve(null));

          if (p.group_id) promises.push(apiClient.get(`/catalogue/groups/${p.group_id}`).then(r => r.data?.data).catch(() => null));
          else promises.push(Promise.resolve(null));

          if (p.hsn_id) promises.push(apiClient.get(`/catalogue/hsn-masters/${p.hsn_id}`).then(r => r.data?.data).catch(() => null));
          else promises.push(Promise.resolve(null));

          const [brand, category, group, hsn] = await Promise.all(promises);
          if (brand) setBrandsList(prev => prev.some(b => String(b.id) === String(brand.id)) ? prev : [brand, ...prev]);
          if (category) setCategoriesList(prev => prev.some(c => String(c.id) === String(category.id)) ? prev : [category, ...prev]);
          if (group) setGroupsList(prev => prev.some(g => String(g.id) === String(group.id)) ? prev : [group, ...prev]);
          if (hsn) setHsnList(prev => prev.some(h => String(h.id) === String(hsn.id)) ? prev : [hsn, ...prev]);

          setFormData({
            name: p.name,
            description: p.description || '',
            product_type: p.product_type || 'product',
            brand_id: p.brand_id ? String(p.brand_id) : '',
            category_id: p.category_id ? String(p.category_id) : '',
            group_id: p.group_id ? String(p.group_id) : '',
            is_batch_tracking_enabled: !!p.is_batch_tracking_enabled,
            is_expiry_enabled: !!p.is_expiry_enabled,
            is_serial_tracking_enabled: !!p.is_serial_tracking_enabled,
            barcodes: (p.barcodes || []).join(', '),
            tags: (p.tags || []).join(', '),
            hsn: p.hsn_code || '',
            hsn_id: p.hsn_id ? String(p.hsn_id) : '',
            is_active: p.is_active !== false,
            is_pricelist_managed: !!p.is_pricelist_managed,
            is_batch_level_pricing_enabled: !!p.is_batch_level_pricing_enabled,
            is_price_tax_inclusive: !!p.is_price_tax_inclusive,
            min_order_quantity: p.min_order_quantity || 0,
            order_multiple: p.order_multiple || 1,
            mrp: p.mrp || 0,
            sale_price: p.sale_price || 0,
            sku: p.sku_code || '',
            unit: p.unit || '',
            packings: p.packings || [],
            image_paths: p.image_paths || [],
            is_refillable: !!p.is_refillable,
            is_returnable_container: !!p.is_returnable_container,
            default_container_product_id: p.default_container_product_id ? String(p.default_container_product_id) : '',
            default_container_variant_id: p.default_container_variant_id ? String(p.default_container_variant_id) : '',
            container_capacity: p.container_capacity || 0,
            container_capacity_uom: p.container_capacity_uom || '',
          });

          const hasVars = p.variants && p.variants.length > 0;
          setHasVariants(hasVars);

          if (p.variants) {
            const mapped: Variant[] = p.variants.map((v: any) => {
              const attributes: Record<string, string> = {};
              const attrTexts: string[] = [];
              if (v.attributes) {
                v.attributes.forEach((ra: any) => {
                  attributes[String(ra.attribute_id)] = String(ra.attribute_value_id);
                  attrTexts.push(`${ra.attribute_name}: ${ra.value}`);
                });
              }
              return {
                id: v.id ? String(v.id) : undefined,
                name: v.name || p.name,
                sku: v.sku_code || '',
                sku_code: v.sku_code || '',
                price: Number(v.sale_price) || 0,
                hsn: v.hsn || '',
                weight: Number(v.weight) || 0,
                dimensions: v.dimensions || '',
                attributes,
                attrTexts,
                description: v.description || v.name || '',
                image_paths: v.image_paths || [],
                barcodes: v.barcodes ? (Array.isArray(v.barcodes) ? v.barcodes.join(', ') : String(v.barcodes)) : '',
                is_batch_tracking_enabled: v.is_batch_tracking_enabled !== undefined ? !!v.is_batch_tracking_enabled : !!p.is_batch_tracking_enabled,
                is_expiry_enabled: v.is_expiry_enabled !== undefined ? !!v.is_expiry_enabled : !!p.is_expiry_enabled,
                is_pricelist_managed: !!v.is_pricelist_managed,
                is_batch_level_pricing_enabled: !!v.is_batch_level_pricing_enabled,
                is_price_tax_inclusive: !!v.is_price_tax_inclusive,
                mrp: Number(v.mrp) || 0,
                sale_price: Number(v.sale_price) || 0,
                min_order_quantity: Number(v.min_order_quantity) || 0,
                order_multiple: Number(v.order_multiple) || 1,
                packings: v.packings || [],
                subscription_rule: v.subscription_rule ? {
                  billing_interval: v.subscription_rule.billing_interval || 'ANNUAL',
                  base_renewal_price: Number(v.subscription_rule.base_renewal_price) || 0,
                  resourceRules: (v.subscription_rule.resource_rules || v.subscription_rule.resourceRules || []).map((rr: any) => ({
                    resource_type: rr.resource_type,
                    display_name: rr.display_name,
                    included_quantity: Number(rr.included_quantity) || 0,
                    max_allowed: Number(rr.max_allowed) || 1,
                    can_extend: rr.can_extend !== false,
                    addon_purchase_rate: Number(rr.addon_purchase_rate) || 0,
                    addon_renewal_rate: Number(rr.addon_renewal_rate) || 0,
                  })),
                } : undefined,
              };
            });
            setGeneratedVariants(mapped);
            generatedVariantsRef.current = mapped;

            const newBulkSelectedValues: Record<string, string[]> = {};
            const newActiveAttrIdsSet = new Set<string>();
            p.variants.forEach((v: any) => {
              if (v.attributes) {
                v.attributes.forEach((ra: any) => {
                  const attrIdStr = String(ra.attribute_id);
                  newActiveAttrIdsSet.add(attrIdStr);
                  if (!newBulkSelectedValues[attrIdStr]) {
                    newBulkSelectedValues[attrIdStr] = [];
                  }
                  if (!newBulkSelectedValues[attrIdStr].includes(String(ra.attribute_value_id))) {
                    newBulkSelectedValues[attrIdStr].push(String(ra.attribute_value_id));
                  }
                });
              }
            });
            setBulkSelectedValues(newBulkSelectedValues);
            setActiveAttributeIds(Array.from(newActiveAttrIdsSet));
          }
        }
      } catch (err) {
        showToast('Failed to load product details', 'error');
      } finally {
        setLoading(false);
        setTimeout(() => {
          isHydratingRef.current = false;
        }, 100);
      }
    };
    fetchProduct();
  }, [id, isEdit]);

  // Live count of combinations that will be generated from current attribute chip selections
  const pendingCombinationCount = React.useMemo(() => {
    const selectedAttrIds = Object.keys(bulkSelectedValues).filter(id => 
      activeAttributeIds.includes(id) && bulkSelectedValues[id] && bulkSelectedValues[id].length > 0
    );
    if (selectedAttrIds.length === 0) return 0;

    // Sort topologically so parent attributes appear before child attributes
    const sortedAttrIds = [...selectedAttrIds].sort((aId, bId) => {
      const aObj = localAttributesList.find(a => String(a.id) === aId);
      const bObj = localAttributesList.find(a => String(a.id) === bId);
      if (aObj?.parent_attribute_id && String(aObj.parent_attribute_id) === bId) return 1;
      if (bObj?.parent_attribute_id && String(bObj.parent_attribute_id) === aId) return -1;
      return 0;
    });

    const countValidCombos = (index: number, current: Array<{ attrId: string; valId: string }>): number => {
      if (index === sortedAttrIds.length) return 1;
      const attrId = sortedAttrIds[index];
      const attrObj = localAttributesList.find(a => String(a.id) === attrId);
      const valIds = bulkSelectedValues[attrId] || [];
      const parentChoice = (attrObj && attrObj.parent_attribute_id)
        ? current.find(c => String(c.attrId) === String(attrObj.parent_attribute_id))
        : null;

      const validValIds = valIds.filter(vId => {
        if (!parentChoice) return true;
        const valObj = attrObj?.values?.find((v: any) => String(v.id) === String(vId));
        return !valObj?.parent_value_id || String(valObj.parent_value_id) === String(parentChoice.valId);
      });

      let total = 0;
      for (const vId of validValIds) {
        total += countValidCombos(index + 1, [...current, { attrId, valId: String(vId) }]);
      }
      return total;
    };

    return countValidCombos(0, []);
  }, [bulkSelectedValues, activeAttributeIds, localAttributesList]);

  // Non-destructive variant combinations generation: appends new combinations to existing variants
  const handleGenerateAndAddCombinations = () => {
    const selectedAttrIds = Object.keys(bulkSelectedValues).filter(id => 
      activeAttributeIds.includes(id) && bulkSelectedValues[id] && bulkSelectedValues[id].length > 0
    );
    if (selectedAttrIds.length === 0) {
      showToast('Please select at least one attribute and value to generate combinations', 'warning');
      return;
    }

    // Sort topologically so parent attributes appear before child attributes
    const sortedAttrIds = [...selectedAttrIds].sort((aId, bId) => {
      const aObj = localAttributesList.find(a => String(a.id) === aId);
      const bObj = localAttributesList.find(a => String(a.id) === bId);
      if (aObj?.parent_attribute_id && String(aObj.parent_attribute_id) === bId) return 1;
      if (bObj?.parent_attribute_id && String(bObj.parent_attribute_id) === aId) return -1;
      return 0;
    });

    const prodName = formData.name || 'Product';

    const combine = (index: number, current: Array<{ attrId: string; valId: string; attrName: string; valText: string }>) => {
      if (index === sortedAttrIds.length) {
        const attrTexts = current.map(c => `${c.attrName}: ${c.valText}`);
        const variantName = `${prodName} (${current.map(c => c.valText).join(' / ')})`;
        const attrMap: Record<string, string> = {};
        current.forEach(c => { attrMap[String(c.attrId)] = String(c.valId); });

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
          is_price_tax_inclusive: formData.is_price_tax_inclusive,
          min_order_quantity: formData.min_order_quantity,
          order_multiple: formData.order_multiple,
          mrp: formData.mrp,
          sale_price: formData.sale_price,
          packings: [],
        }];
      }

      const attrId = sortedAttrIds[index];
      const attrObj = localAttributesList.find(a => String(a.id) === attrId);
      const attrName = attrObj ? attrObj.name : 'Attr';
      const valIds = bulkSelectedValues[attrId] || [];

      const parentChoice = (attrObj && attrObj.parent_attribute_id)
        ? current.find(c => String(c.attrId) === String(attrObj.parent_attribute_id))
        : null;

      const validValIds = valIds.filter(vId => {
        if (!parentChoice) return true;
        const valObj = attrObj?.values?.find((v: any) => String(v.id) === String(vId));
        return !valObj?.parent_value_id || String(valObj.parent_value_id) === String(parentChoice.valId);
      });
      
      let results: any[] = [];
      validValIds.forEach(vId => {
        const valObj = attrObj ? attrObj.values.find((v: any) => String(v.id) === String(vId)) : null;
        const valText = valObj ? valObj.value : 'Val';
        results = results.concat(combine(index + 1, [...current, { attrId: String(attrId), valId: String(vId), attrName, valText }]));
      });

      return results;
    };

    const newCombos: Variant[] = combine(0, []);

    // Non-destructive append: keep past added items intact, only add combinations not already in the list
    setGeneratedVariants(prev => {
      const existingCombos: Variant[] = [];
      const addedCombos: Variant[] = [];

      newCombos.forEach(nc => {
        const ncAttrKeys = Object.keys(nc.attributes || {});
        const alreadyExists = prev.some(existing => {
          if (!existing.attributes) return false;
          const exAttrKeys = Object.keys(existing.attributes);
          if (ncAttrKeys.length !== exAttrKeys.length) return false;
          return ncAttrKeys.every(k => String(existing.attributes[k]) === String(nc.attributes[k]));
        });

        if (alreadyExists) {
          existingCombos.push(nc);
        } else {
          addedCombos.push(nc);
        }
      });

      // Filter out any blank initial placeholder variant ({ name: '', sku: '', ... })
      const cleanedPrev = prev.filter(v => {
        const isBlank = !v.name && !v.sku && (!v.attributes || Object.keys(v.attributes).length === 0);
        return !isBlank;
      });

      const updated = [...cleanedPrev, ...addedCombos];

      if (addedCombos.length > 0) {
        if (existingCombos.length > 0) {
          showToast(`Added ${addedCombos.length} new variant(s) (${existingCombos.length} existing preserved)`, 'success');
        } else {
          showToast(`Added ${addedCombos.length} variant(s) to the list`, 'success');
        }
      } else {
        showToast('All selected combinations are already present in the variants list', 'info');
      }

      return updated;
    });
  };

  const handleClearAttributeSelections = () => {
    setBulkSelectedValues({});
  };

  const handleClearAllVariants = () => {
    if (window.confirm('Are you sure you want to clear all variants from the list?')) {
      setGeneratedVariants([]);
      showToast('All variants cleared', 'info');
    }
  };

  const handleAddAttributeInline = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!inlineAttrName.trim() || !inlineAttrValues.trim()) return;

    const valuesArray = inlineAttrValues.split(',').map(v => v.trim()).filter(Boolean);
    if (valuesArray.length === 0) return;

    try {
      const createRes = await apiClient.post('/catalogue/attributes', {
        name: inlineAttrName.trim(),
        values: valuesArray
      });
      const newAttrId = createRes.data?.data?.id;
      if (!newAttrId) {
        showToast('Failed to create custom attribute in database', 'error');
        return;
      }

      const detailRes = await apiClient.get(`/catalogue/attributes/${newAttrId}`);
      const newAttr = detailRes.data?.data;
      if (!newAttr || !newAttr.values) {
        showToast('Failed to retrieve created attribute details', 'error');
        return;
      }

      const updatedList = [...localAttributesList, newAttr];
      setLocalAttributesList(updatedList);

      setBulkSelectedValues(prev => ({
        ...prev,
        [String(newAttr.id)]: newAttr.values.map((v: any) => String(v.id))
      }));

      setActiveAttributeIds(prev => [...prev, String(newAttr.id)]);
      showToast('Custom attribute saved and added successfully!', 'success');

      setInlineAttrName('');
      setInlineAttrValues('');
      setShowAddAttributeInline(false);
    } catch (err: any) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to save attribute in backend', 'error');
    }
  };

  // Dirty state check and reload warning
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isDirty]);

  const handleChange = (fields: Partial<typeof formData>) => {
    setFormData(prev => {
      const updated = { ...prev, ...fields };
      setGeneratedVariants(prevVars => prevVars.map(v => {
        const nextV = { ...v };
        if (fields.is_batch_tracking_enabled !== undefined) {
          nextV.is_batch_tracking_enabled = fields.is_batch_tracking_enabled;
        }
        if (fields.is_expiry_enabled !== undefined) {
          nextV.is_expiry_enabled = fields.is_expiry_enabled;
        }
        if (fields.is_pricelist_managed !== undefined) {
          nextV.is_pricelist_managed = fields.is_pricelist_managed;
        }
        if (fields.is_batch_level_pricing_enabled !== undefined) {
          nextV.is_batch_level_pricing_enabled = fields.is_batch_level_pricing_enabled;
        }
        if (fields.mrp !== undefined) {
          nextV.mrp = fields.mrp;
        }
        if (fields.sale_price !== undefined) {
          nextV.price = fields.sale_price;
          nextV.sale_price = fields.sale_price;
        }
        if (fields.min_order_quantity !== undefined) {
          nextV.min_order_quantity = fields.min_order_quantity;
        }
        if (fields.order_multiple !== undefined) {
          nextV.order_multiple = fields.order_multiple;
        }
        return nextV;
      }));
      return updated;
    });
    setIsDirty(true);
  };

  const handleCancel = () => {
    if (isDirty && !window.confirm('Discard all unsaved changes?')) {
      return;
    }
    const currentParams = new URLSearchParams(window.location.search);
    currentParams.delete('highlightedId');
    const searchString = currentParams.toString();
    navigate(`/products${searchString ? '?' + searchString : ''}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const barcodesArray = formData.barcodes ? formData.barcodes.split(',').map(b => b.trim()).filter(Boolean) : [];
    const tagsArray = formData.tags ? formData.tags.split(',').map(t => t.trim()).filter(Boolean) : [];

    const defaultSku = !hasVariants && generatedVariants[0] 
      ? (generatedVariants[0].sku || generatedVariants[0].sku_code || formData.sku || '') 
      : (formData.sku || '');

    const defaultMrp = !hasVariants && generatedVariants[0]
      ? (Number(generatedVariants[0].mrp) || 0)
      : (Number(formData.mrp) || 0);

    const defaultSalePrice = !hasVariants && generatedVariants[0]
      ? (Number(generatedVariants[0].sale_price) || Number(generatedVariants[0].price) || 0)
      : (Number(formData.sale_price) || 0);

    const payload: any = {
      name: formData.name,
      description: formData.description,
      product_type: formData.product_type,
      category_id: formData.category_id ? String(formData.category_id) : null,
      group_id: formData.group_id ? String(formData.group_id) : null,
      brand_id: formData.brand_id ? String(formData.brand_id) : null,
      image_paths: formData.image_paths || [],
      custom_fields: {},
      barcodes: barcodesArray,
      tags: tagsArray,
      is_batch_tracking_enabled: formData.is_batch_tracking_enabled,
      is_expiry_enabled: formData.is_batch_tracking_enabled && !!formData.is_expiry_enabled,
      is_serial_tracking_enabled: formData.is_serial_tracking_enabled,
      is_pricelist_managed: formData.is_pricelist_managed,
      is_batch_level_pricing_enabled: formData.is_batch_level_pricing_enabled,
      is_price_tax_inclusive: formData.is_price_tax_inclusive,
      min_order_quantity: Number(formData.min_order_quantity) || 0,
      order_multiple: Number(formData.order_multiple) || 1,
      mrp: defaultMrp,
      sale_price: defaultSalePrice,
      sku_code: defaultSku,
      hsn_id: formData.hsn_id ? String(formData.hsn_id) : null,
      hsn_code: formData.hsn || '',
      is_active: formData.is_active,
      unit: formData.unit,
      packings: formData.packings || [],
      is_refillable: formData.product_type === 'refillable' || formData.is_refillable,
      is_returnable_container: formData.product_type === 'container' || formData.is_returnable_container,
      default_container_product_id: formData.default_container_product_id ? String(formData.default_container_product_id) : null,
      default_container_variant_id: formData.default_container_variant_id ? String(formData.default_container_variant_id) : null,
      container_capacity: Number(formData.container_capacity) || 0,
      container_capacity_uom: formData.container_capacity_uom || '',
    };

    const shouldIncludeVariants = hasVariants || generatedVariants.length > 0;
    if (shouldIncludeVariants && generatedVariants.length > 0) {
      payload.variants = generatedVariants.map(gv => {
        const barcodesArray = gv.barcodes ? String(gv.barcodes).split(',').map(b => b.trim()).filter(Boolean) : [];
        const tagsArray = gv.tags ? String(gv.tags).split(',').map(t => t.trim()).filter(Boolean) : [];

        const mappedAttributes: Record<string, string> = {};
        if (gv.attributes) {
          Object.entries(gv.attributes).forEach(([attrId, valId]) => {
            if (attrId !== undefined && valId !== undefined && valId !== null) {
              mappedAttributes[String(attrId)] = String(valId);
            }
          });
        }

        return {
          id: gv.id ? String(gv.id) : undefined,
          name: gv.name,
          description: gv.description || '',
          image_paths: gv.image_paths || [],
          custom_fields: gv.custom_fields || {},
          attributes: mappedAttributes,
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
          is_price_tax_inclusive: gv.is_price_tax_inclusive ?? formData.is_price_tax_inclusive,
          min_order_quantity: Number(gv.min_order_quantity) ?? Number(formData.min_order_quantity) ?? 0,
          order_multiple: Number(gv.order_multiple) ?? Number(formData.order_multiple) ?? 1,
          mrp: Number(gv.mrp) ?? Number(formData.mrp) ?? 0,
          sale_price: Number(gv.sale_price) ?? Number(formData.sale_price) ?? 0,
          is_active: gv.is_active !== false,
          packings: formData.packings || [],
        };
      });
    } else {
      payload.variants = [];
    }

    try {
      let savedId = id;
      if (isEdit) {
        await apiClient.put(`/catalogue/products/${id}`, payload);
        showToast('Product updated successfully', 'success');
      } else {
        const createRes = await apiClient.post('/catalogue/products', payload);
        savedId = String(createRes.data?.data?.id || 'new');
        showToast('Product created successfully', 'success');
      }

      const hasAnySubscriptionRule = generatedVariants.some(gv => !!gv.subscription_rule);
      if (savedId && hasAnySubscriptionRule) {
        try {
          const prodRes = await apiClient.get(`/catalogue/products/${savedId}`);
          const savedVariants = prodRes.data?.data?.variants || [];
          for (let i = 0; i < generatedVariants.length; i++) {
            const gv = generatedVariants[i];
            if (gv.subscription_rule) {
              const rawRules = gv.subscription_rule.resourceRules || (gv.subscription_rule as any).resource_rules || [];
              const matching = (gv.id && savedVariants.find((sv: any) => String(sv.id) === String(gv.id))) ||
                (gv.sku && savedVariants.find((sv: any) => (sv.sku_code || sv.sku) === gv.sku)) ||
                (gv.name && savedVariants.find((sv: any) => sv.name === gv.name)) ||
                savedVariants[i];

              const seenTypes = new Set<string>();
              const dedupedRules = rawRules.filter((rr: any) => {
                if (!rr.resource_type || seenTypes.has(rr.resource_type)) return false;
                seenTypes.add(rr.resource_type);
                return true;
              });

              if (matching?.id) {
                await apiClient.post(`/catalogue/variants/${matching.id}/subscription-rule`, {
                  product_id: String(savedId),
                  billing_interval: gv.subscription_rule.billing_interval || 'ANNUAL',
                  base_renewal_price: Number(gv.subscription_rule.base_renewal_price) || 0,
                  resource_rules: dedupedRules.map((rr: any) => ({
                    resource_type: rr.resource_type,
                    display_name: rr.display_name,
                    included_quantity: Number(rr.included_quantity) || 0,
                    max_allowed: Number(rr.max_allowed) || 1,
                    can_extend: rr.can_extend !== false,
                    addon_purchase_rate: Number(rr.addon_purchase_rate) || 0,
                    addon_renewal_rate: Number(rr.addon_renewal_rate) || 0,
                  })),
                });
              }
            }
          }
        } catch (ruleErr: any) {
          console.error('Failed to sync variant subscription rules:', ruleErr);
          showToast(`Warning: Could not save subscription rules: ${ruleErr?.response?.data?.message || ruleErr?.message || 'Check network connection'}`, 'warning');
        }
      }

      setIsDirty(false);
      await handleClearDraft();
      
      const currentParams = new URLSearchParams(window.location.search);
      currentParams.set('highlightedId', savedId || 'new');
      navigate(`/products?${currentParams.toString()}`);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save product', 'error');
    }
  };

  const props: ProductFormPageProps = {
    isEdit,
    loading,
    formData,
    brandsList,
    categoriesList,
    groupsList,
    localAttributesList,
    activeAttributeIds,
    generatedVariants,
    hsnList,
    hasVariants,
    expandedVariantIdx,
    showAddAttributeInline,
    inlineAttrName,
    inlineAttrValues,
    setInlineAttrName,
    setInlineAttrValues,
    setShowAddAttributeInline,
    setHasVariants,
    setActiveAttributeIds,
    setBulkSelectedValues,
    bulkSelectedValues,
    setGeneratedVariants,
    setExpandedVariantIdx,
    handleChange,
    handleCancel,
    handleSubmit,
    handleAddAttributeInline,
    handleGenerateAndAddCombinations,
    handleClearAttributeSelections,
    handleClearAllVariants,
    pendingCombinationCount,
    hasDraft,
    draftTime,
    handleRestoreDraft,
    handleDismissDraft,
    onAddBrandClick: (name?: string) => setMasterCreateConfig({
      isOpen: true,
      type: 'brands',
      label: 'Brand',
      endpoint: '/catalogue/brands',
      name: typeof name === 'string' ? name : '',
    }),
    onAddCategoryClick: (name?: string) => setMasterCreateConfig({
      isOpen: true,
      type: 'categories',
      label: 'Category',
      endpoint: '/catalogue/categories',
      name: typeof name === 'string' ? name : '',
    }),
    onAddGroupClick: (name?: string) => setMasterCreateConfig({
      isOpen: true,
      type: 'groups',
      label: 'Group',
      endpoint: '/catalogue/groups',
      name: typeof name === 'string' ? name : '',
    }),
    onAddHsnClick: (name?: string) => setMasterCreateConfig({
      isOpen: true,
      type: 'hsn-masters',
      label: 'HSN Master',
      endpoint: '/catalogue/hsn-masters',
      name: typeof name === 'string' ? name : '',
    }),
  };

  return (
    <>
      {isDesktop ? (
        <ProductFormPageDesktop {...props} />
      ) : (
        <ProductFormPageMobile {...props} />
      )}

      {/* Quick Master Creation Modal */}
      {masterCreateConfig.isOpen && (
        <QuickMasterModal
          isOpen={masterCreateConfig.isOpen}
          onClose={() => setMasterCreateConfig(prev => ({ ...prev, isOpen: false }))}
          title={`New ${masterCreateConfig.label}`}
          endpoint={masterCreateConfig.endpoint}
          initialName={masterCreateConfig.name || ''}
          masterTabUrl={`/#/catalogue-masters?tab=${masterCreateConfig.type}`}
          onSuccess={(newItem: any) => {
            const idStr = String(newItem.id || '');
            const nameStr = newItem.name || masterCreateConfig.name || idStr;
            const itemObj = { id: idStr as any, name: nameStr };

            if (masterCreateConfig.type === 'brands') {
              setBrandsList(prev => [...prev.filter(b => String(b.id) !== idStr), itemObj]);
              setFormData(prev => ({ ...prev, brand_id: idStr }));
              showToast(`Brand "${nameStr}" created successfully`, 'success');
            } else if (masterCreateConfig.type === 'categories') {
              setCategoriesList(prev => [...prev.filter(c => String(c.id) !== idStr), itemObj]);
              setFormData(prev => ({ ...prev, category_id: idStr }));
              showToast(`Category "${nameStr}" created successfully`, 'success');
            } else if (masterCreateConfig.type === 'groups') {
              setGroupsList(prev => [...prev.filter(g => String(g.id) !== idStr), itemObj]);
              setFormData(prev => ({ ...prev, group_id: idStr }));
              showToast(`Group "${nameStr}" created successfully`, 'success');
            } else if (masterCreateConfig.type === 'hsn-masters') {
              const codeStr = newItem.code || nameStr;
              setHsnList(prev => [...prev.filter(h => String(h.id) !== idStr), { id: idStr, code: codeStr, ...newItem }]);
              setFormData(prev => ({ ...prev, hsn_id: idStr, hsn: codeStr }));
              showToast(`HSN Master "${codeStr}" created successfully`, 'success');
            }
            setMasterCreateConfig(prev => ({ ...prev, isOpen: false }));
          }}
        />
      )}
    </>
  );
};

