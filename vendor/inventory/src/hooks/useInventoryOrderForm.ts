import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient, useToast, SelectOption } from '@geeksman/core-ui';
import { fetchLocationsList } from '@geeksman/locations';
import { fetchCatalogueVariantById, fetchCatalogueProductById } from '@geeksman/catalogue';
import { organisationService } from '@geeksman/contacts';
import { fetchBatchesByEntity, type BatchLookupOption } from './useBatchLookup';
import { UNIT_PACKING_KEY, VariantPacking } from '../components/GRNListTypes';

const QC_TYPE_PASS = 'pass' as const;
const BATCH_ENTITY_TYPE_VARIANT = 'variant' as const;

export interface CatalogueVariant {
  id: number | string;
  name?: string;
  sku_code?: string;
}

export type BatchOption = BatchLookupOption;

export interface LineItemForm {
  key: string;
  variant_id: string;
  sku_code: string;
  variant_name: string;
  batch_id: string;
  batch_name: string;
  location_id: string;
  location_name: string;
  qc_type: 'pass' | 'fail';
  quantity: number;
  packaging_name?: string;
  pack_count?: number;
}

interface VariantDetailResponse {
  id: number | string;
  product_id?: number | string;
  packings?: VariantPacking[];
}

interface ProductDetailResponse {
  id: number | string;
  packings?: VariantPacking[];
}

type NullableInt = number | { Int64: number; Valid: boolean } | null;

interface OrderStockRow {
  batch_id: number | null;
  location_id: string;
  available_quantity: number;
}

const parseNullableInt = (val: NullableInt): number | null => {
  if (val === null || val === undefined) return null;
  if (typeof val === 'object' && 'Valid' in val) {
    if (!val.Valid) return null;
    return Number(val.Int64);
  }
  return Number(val);
};

const stockBatchKey = (batchId: number | null | undefined): string =>
  batchId != null && batchId > 0 ? String(batchId) : '';

const buildVariantSelectOption = (v: CatalogueVariant): SelectOption => {
  const sku = v.sku_code || '';
  const name = v.name || '';
  const label = sku && name ? `${sku} — ${name}` : (sku || name || String(v.id));
  return { value: String(v.id), label };
};

const normalizeLocationInventories = (rows: unknown[]): OrderStockRow[] =>
  (Array.isArray(rows) ? rows : []).map((row: any) => ({
    batch_id: parseNullableInt(row.batch_id),
    location_id: String(row.location_id || ''),
    available_quantity: Number(row.passed_quantity ?? 0),
  }));

const computeAvailableStock = (
  stocksList: OrderStockRow[],
  formBatchId: string,
  formLocationId: string
): number => {
  if (!stocksList.length) return 0;
  if (formBatchId && formLocationId) {
    return stocksList.find(
      (s) => stockBatchKey(s.batch_id) === formBatchId && s.location_id === formLocationId
    )?.available_quantity ?? 0;
  }
  if (formBatchId) {
    return stocksList
      .filter((s) => stockBatchKey(s.batch_id) === formBatchId)
      .reduce((sum, s) => sum + (s.available_quantity || 0), 0);
  }
  if (formLocationId) {
    return stocksList
      .filter((s) => s.location_id === formLocationId)
      .reduce((sum, s) => sum + (s.available_quantity || 0), 0);
  }
  return stocksList.reduce((sum, s) => sum + (s.available_quantity || 0), 0);
};

export function useInventoryOrderForm() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [organisations, setOrganisations] = useState<any[]>([]);
  const [selectedOrgId, setSelectedOrgId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [lineItems, setLineItems] = useState<LineItemForm[]>([]);

  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [locations, setLocations] = useState<SelectOption[]>([]);
  const [variantsList, setVariantsList] = useState<CatalogueVariant[]>([]);
  const [selectedVariantOptions, setSelectedVariantOptions] = useState<SelectOption[]>([]);
  const [batchesByVariant, setBatchesByVariant] = useState<Record<string, BatchOption[]>>({});
  const [packingsByVariant, setPackingsByVariant] = useState<Record<string, VariantPacking[]>>({});

  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const [orgSearch, setOrgSearch] = useState('');
  const [searchingOrgs, setSearchingOrgs] = useState(false);
  const orgSearchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lineCounterRef = useRef(0);

  const [orderReference, setOrderReference] = useState('');

  const [formVariantId, setFormVariantId] = useState('');
  const [formSkuCode, setFormSkuCode] = useState('');
  const [formVariantName, setFormVariantName] = useState('');
  const [formBatchId, setFormBatchId] = useState('');
  const [formLocationId, setFormLocationId] = useState('');
  const [formQuantity, setFormQuantity] = useState<number>(1);
  const [formPackagingKey, setFormPackagingKey] = useState(UNIT_PACKING_KEY);
  const [stocksList, setStocksList] = useState<OrderStockRow[]>([]);
  const [matrixCounts, setMatrixCounts] = useState<Record<string, number>>({ unit: 1 });

  const [showScannerModal, setShowScannerModal] = useState(false);
  const [showItemScannerModal, setShowItemScannerModal] = useState(false);

  const markDirty = () => setIsDirty(true);

  const getAvailableMultipliers = (variantId: string) => {
    const packings = packingsByVariant[variantId] || [];
    const list = [{ key: UNIT_PACKING_KEY, name: 'Unit', size: 1 }];
    packings.forEach((packing) => {
      if (packing.size !== 1) {
        list.push({
          key: `${packing.name}::${packing.size}`,
          name: packing.name,
          size: packing.size
        });
      }
    });
    return list;
  };

  const selectedMultiplier =
    getAvailableMultipliers(formVariantId).find((m) => m.key === formPackagingKey) ||
    { key: UNIT_PACKING_KEY, name: 'Unit', size: 1 };

  const updateMatrixCount = (key: string, count: number) => {
    const updated: Record<string, number> = { [key]: count };
    setMatrixCounts(updated);
    setFormPackagingKey(key);
    setFormQuantity(count);
    markDirty();
  };

  const updateSelectedPacking = (key: string) => {
    const existing = matrixCounts[key];
    const nextCount = existing !== undefined && existing > 0 ? existing : 1;
    setMatrixCounts({ [key]: nextCount });
    setFormPackagingKey(key);
    setFormQuantity(nextCount);
    markDirty();
  };

  const mergeVariantsIntoList = (incoming: CatalogueVariant[]) => {
    setVariantsList((prev) => {
      const next = [...prev];
      incoming.forEach((v) => {
        if (!next.some((existing) => String(existing.id) === String(v.id))) {
          next.push(v);
        }
      });
      return next;
    });
  };

  const variantSelectAsync = {
    url: '/catalogue/variants',
    searchParam: 'search',
    params: { page: 1, limit: 50 },
    debounceMs: 300,
    minSearchLength: 0,
    transform: (resBody: unknown) => {
      const data = (resBody as { data?: unknown })?.data ?? [];
      const list = (Array.isArray(data) ? data : [data]) as CatalogueVariant[];
      mergeVariantsIntoList(list);
      return list.map(buildVariantSelectOption);
    }
  };

  const fetchStocksForVariant = async (variantId: string) => {
    try {
      const stocksRes = await apiClient.get('/inventory/location-inventories', {
        params: { variant_id: variantId, limit: 500 }
      });
      const list = stocksRes.data?.data || [];
      setStocksList(normalizeLocationInventories(Array.isArray(list) ? list : [list]));
    } catch (e) {
      console.error(e);
      setStocksList([]);
    }
  };

  const locationOptions = [
    { value: '', label: 'Auto-allocate' },
    ...locations
  ];

  const sanitizePackings = (packings: VariantPacking[] | undefined): VariantPacking[] =>
    (packings || []).filter((packing) => Number.isFinite(packing.size) && packing.size > 0 && Boolean(packing.name?.trim()));

  const buildPackingKey = (packing: VariantPacking): string => `${packing.name}::${packing.size}`;

  const getDefaultPackingKey = (packings: VariantPacking[]): string => {
    const defaultPacking = packings.find((packing) => packing.is_default);
    return defaultPacking ? buildPackingKey(defaultPacking) : UNIT_PACKING_KEY;
  };

  const getPackingOptionsForVariant = (variantId: string): VariantPacking[] => packingsByVariant[variantId] || [];

  const resolveSelectedPacking = (variantId: string, packagingKey: string): VariantPacking | null =>
    getPackingOptionsForVariant(variantId).find((packing) => buildPackingKey(packing) === packagingKey) || null;

  const fetchVariantDetails = async (variantId: string) => {
    if (!variantId) return [] as VariantPacking[];
    if (packingsByVariant[variantId]) return packingsByVariant[variantId];

    try {
      const detail = (await fetchCatalogueVariantById(variantId)) as VariantDetailResponse | null;
      let packings = sanitizePackings(detail?.packings);

      if (packings.length === 0 && detail?.product_id) {
        const productRes = await fetchCatalogueProductById(String(detail.product_id));
        const productDetail = (productRes.data?.data || null) as ProductDetailResponse | null;
        packings = sanitizePackings(productDetail?.packings);
      }

      setPackingsByVariant((prev) => ({ ...prev, [variantId]: packings }));
      return packings;
    } catch (err) {
      console.error(err);
      showToast('Failed to load packaging options', 'error');
      setPackingsByVariant((prev) => ({ ...prev, [variantId]: [] }));
      return [] as VariantPacking[];
    }
  };

  const fetchOrganisations = async (search?: string) => {
    try {
      const list = await organisationService.fetchOrganisations({
        page: 1,
        limit: 100,
        search: search || undefined
      });
      const normalized = Array.isArray(list) ? list : [];
      setOrganisations(normalized);
      return normalized;
    } catch (err) {
      console.error('Failed to fetch organisations', err);
    }
    return [];
  };

  const handleOrgSearchInput = (val: string) => {
    setOrgSearch(val);
    setCustomerName(val);

    if (!val.trim()) {
      setSelectedOrgId('');
      setCustomerPhone('');
      setCustomerEmail('');
      setCustomerAddress('');
    }

    if (orgSearchTimeoutRef.current) {
      clearTimeout(orgSearchTimeoutRef.current);
    }

    if (val.trim().length > 1) {
      setSearchingOrgs(true);
      orgSearchTimeoutRef.current = setTimeout(async () => {
        try {
          await fetchOrganisations(val);
        } catch (e) {
          console.error(e);
        } finally {
          setSearchingOrgs(false);
        }
      }, 350);
    } else {
      setSearchingOrgs(false);
    }
  };

  const selectOrganisation = (org: any) => {
    setSelectedOrgId(String(org.id));
    setCustomerName(org.name || '');
    setOrgSearch(org.name || '');
    setCustomerPhone(org.primary_contact_phone || '');
    setCustomerEmail(org.primary_contact_email || '');

    let formattedAddress = '';
    if (org.billing_address) {
      const parts = [
        org.billing_address.address_line1,
        org.billing_address.address_line2,
        org.billing_address.city,
        org.billing_address.state,
        org.billing_address.postal_code
      ].filter(Boolean);
      formattedAddress = parts.join(', ');
    }
    setCustomerAddress(formattedAddress);
    markDirty();
  };

  const fetchBatchesForVariant = async (variantId: string) => {
    const key = String(variantId);
    if (batchesByVariant[key]) return batchesByVariant[key];

    try {
      const list = await fetchBatchesByEntity({
        entity_type: BATCH_ENTITY_TYPE_VARIANT,
        entity_id: key,
      });
      setBatchesByVariant(prev => ({ ...prev, [key]: list }));
      return list;
    } catch (err) {
      console.error(err);
      return [] as BatchOption[];
    }
  };

  useEffect(() => {
    const init = async () => {
      const rawLocs = await fetchLocationsList({ limit: 1000 }).catch(() => []);
      await fetchOrganisations();

      const locs: SelectOption[] = rawLocs.map((l) => ({
        value: l.id,
        label: `${l.name || ''} (${l.code || ''})`
      }));
      setLocations(locs);
    };
    init();
  }, []);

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

  const clearVariantSelection = () => {
    setFormVariantId('');
    setFormSkuCode('');
    setFormVariantName('');
    setFormBatchId('');
    setFormLocationId('');
    setFormQuantity(1);
    setFormPackagingKey(UNIT_PACKING_KEY);
    setMatrixCounts({ [UNIT_PACKING_KEY]: 1 });
    setSelectedVariantOptions([]);
    setStocksList([]);
  };

  const selectVariant = async (variant: CatalogueVariant) => {
    const vId = String(variant.id);
    const nextPackings = await fetchVariantDetails(vId);
    const defaultPackingKey = nextPackings.length ? getDefaultPackingKey(nextPackings) : UNIT_PACKING_KEY;
    setFormVariantId(vId);
    setFormSkuCode(variant.sku_code || '');
    setFormVariantName(variant.name || '');
    setFormPackagingKey(defaultPackingKey);
    setFormQuantity(1);
    setMatrixCounts({ [defaultPackingKey]: 1 });
    setSelectedVariantOptions([buildVariantSelectOption(variant)]);
    setStocksList([]);
    await Promise.all([
      fetchBatchesForVariant(vId),
      fetchStocksForVariant(vId)
    ]);
  };

  const resolveAndSelectVariant = async (variantId: string) => {
    if (!variantId) {
      clearVariantSelection();
      return;
    }
    let variant = variantsList.find(v => String(v.id) === variantId);
    if (!variant) {
      try {
        variant = (await fetchCatalogueVariantById(variantId)) as CatalogueVariant | undefined;
        if (variant) {
          mergeVariantsIntoList([variant]);
        }
      } catch (err) {
        console.error(err);
        showToast('Failed to load variant', 'error');
        return;
      }
    }
    if (variant) {
      await selectVariant(variant);
    }
  };

  const itemPackings = getPackingOptionsForVariant(formVariantId);
  const selectedPacking = resolveSelectedPacking(formVariantId, formPackagingKey);
  const selectedPackingMultiplier = selectedPacking?.size || 1;
  const computedFinalQuantity =
    (matrixCounts[selectedMultiplier.key] ?? formQuantity ?? 0) * selectedPackingMultiplier;
  const quantityLabelSuffix = selectedPacking && selectedPacking.size > 1
    ? `packs of ${selectedPacking.size}`
    : 'units';

  const availableStock = formVariantId
    ? computeAvailableStock(stocksList, formBatchId, formLocationId)
    : 0;

  const handleAddLineItem = () => {
    if (!formVariantId) {
      showToast('Variant selection is required', 'error');
      return;
    }
    if (!formQuantity || formQuantity <= 0) {
      showToast('Quantity must be greater than zero', 'error');
      return;
    }

    const finalQuantity = computedFinalQuantity;
    if (!finalQuantity || finalQuantity <= 0) {
      showToast('Quantity must be greater than zero', 'error');
      return;
    }

    const available = availableStock;
    if (available <= 0) {
      showToast('Cannot add item with zero available stock', 'error');
      return;
    }

    if (finalQuantity > available) {
      showToast(`Quantity exceeds available stock (max: ${available} units)`, 'error');
      return;
    }

    const selectedLocation = locations.find(l => String(l.value) === formLocationId);
    const selectedBatch = (batchesByVariant[formVariantId] || []).find(b => String(b.id) === formBatchId);
    lineCounterRef.current += 1;

    const newItem: LineItemForm = {
      key: `line-${Date.now()}-${lineCounterRef.current}`,
      variant_id: formVariantId,
      sku_code: formSkuCode,
      variant_name: formVariantName,
      batch_id: formBatchId,
      batch_name: selectedBatch?.name || '',
      location_id: formLocationId,
      location_name: selectedLocation?.label || 'Auto-allocate',
      qc_type: QC_TYPE_PASS,
      quantity: finalQuantity,
      packaging_name: selectedPacking?.name,
      pack_count: selectedPacking ? formQuantity : undefined
    };

    setLineItems(prev => [...prev, newItem]);

    clearVariantSelection();
    markDirty();
    showToast('Line item added', 'success');
  };

  const removeLineItem = (index: number) => {
    setLineItems(prev => prev.filter((_, i) => i !== index));
    markDirty();
  };

  const navigateBack = () => {
    const currentParams = new URLSearchParams(window.location.search);
    currentParams.delete('highlightedId');
    const searchString = currentParams.toString();
    navigate(`/inventory-orders${searchString ? '?' + searchString : ''}`);
  };

  const handleCancelClick = () => {
    if (isDirty) {
      setShowConfirmModal(true);
    } else {
      navigateBack();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const resolvedCustomerName = (orderReference.trim() || customerName.trim());
    if (!resolvedCustomerName) {
      showToast('Order reference / customer name is required', 'error');
      return;
    }

    if (lineItems.length === 0) {
      showToast('Add at least one line item', 'error');
      return;
    }

    const payload = {
      customer_name: resolvedCustomerName,
      customer_phone: customerPhone.trim() || null,
      customer_email: customerEmail.trim() || null,
      customer_address: customerAddress.trim() || null,
      items: lineItems.map(item => ({
        variant_id: item.variant_id,
        sku_code: item.sku_code,
        batch_id: item.batch_id ? parseInt(item.batch_id, 10) : null,
        location_id: item.location_id || null,
        qc_type: item.qc_type,
        quantity: item.quantity
      }))
    };

    setSaving(true);
    try {
      const res = await apiClient.post('/inventory/inventory-orders', payload);
      const created = res.data?.data;
      showToast('Inventory order created successfully', 'success');
      setIsDirty(false);

      const currentParams = new URLSearchParams(window.location.search);
      if (created?.id) {
        currentParams.set('highlightedId', String(created.id));
      }
      navigate(`/inventory-orders?${currentParams.toString()}`);
    } catch (err: any) {
      const message = err.response?.data?.error?.message
        || err.response?.data?.message
        || 'Failed to create inventory order';
      showToast(message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const availableMultipliers = (() => {
    const list = getAvailableMultipliers(formVariantId);
    const selected = list.find((m) => m.key === formPackagingKey) || list[0];
    if (!selected) return list;
    return [selected, ...list.filter((m) => m.key !== selected.key)];
  })();

  const sharedFormProps = {
    orderReference,
    setOrderReference,
    openScanner: () => setShowScannerModal(true),
    openItemScanner: () => setShowItemScannerModal(true),
    lineItems,
    removeLineItem,
    selectedVariantOptions,
    variantSelectAsync,
    resolveAndSelectVariant,
    formVariantId,
    formBatchId,
    setFormBatchId,
    batchesByVariant,
    formLocationId,
    setFormLocationId,
    locationOptions,
    formQuantity,
    setFormQuantity,
    itemPackings,
    formPackagingKey,
    setFormPackagingKey,
    computedFinalQuantity,
    quantityLabelSuffix,
    handleAddLineItem,
    saving,
    handleCancelClick,
    handleSubmit,
    availableStock,
    matrixCounts,
    updateMatrixCount,
    updateSelectedPacking,
    selectedMultiplier,
    availableMultipliers,
    clearVariantSelection,
    organisations,
    selectedOrgId,
    orgSearch,
    searchingOrgs,
    handleOrgSearchInput,
    selectOrganisation,
    customerName,
    setCustomerName,
    customerPhone,
    setCustomerPhone,
    customerEmail,
    setCustomerEmail,
    customerAddress,
    setCustomerAddress,
  };

  return {
    sharedFormProps,
    showScannerModal,
    setShowScannerModal,
    showItemScannerModal,
    setShowItemScannerModal,
    showConfirmModal,
    setShowConfirmModal,
    setOrderReference,
    resolveAndSelectVariant,
    markDirty,
    setIsDirty,
    navigateBack,
    showToast,
  };
}
