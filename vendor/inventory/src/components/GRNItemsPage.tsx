import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
  apiClient,
  SelectOption,
  useToast,
  ConfirmModal,
  useMediaQuery
} from '@geeksman/core-ui';
import { GRNItemsPageDesktop } from './GRNItemsPage.desktop';
import { GRNItemsPageMobile } from './GRNItemsPage.mobile';
import { withListRefreshSearch } from '../utils/listNavigation';
import {
  ENTITY_TYPE_GRN,
  GRN_MEDIA_FOLDER,
  bindDraftAttachments,
  createDraftToken,
  listDraftAttachments,
  listEntityAttachments,
  syncDraftAttachmentUrls,
  syncEntityAttachmentUrls,
  type EntityAttachment
} from '../utils/entityAttachments';

const GRN_STATUS_DRAFT = 'draft' as const;
const GRN_STATUS_PENDING_APPROVAL = 'pending_approval' as const;
const GRN_STATUS_COMPLETED = 'completed' as const;
const GRN_STATUS_CANCELLED = 'cancelled' as const;
const QC_TYPE_PASS = 'pass' as const;
const QC_TYPE_FAIL = 'fail' as const;
const BATCH_ENTITY_TYPE_VARIANT = 'variant' as const;

type GRNStatus =
  | typeof GRN_STATUS_DRAFT
  | typeof GRN_STATUS_PENDING_APPROVAL
  | typeof GRN_STATUS_COMPLETED
  | typeof GRN_STATUS_CANCELLED;
type QCType = typeof QC_TYPE_PASS | typeof QC_TYPE_FAIL;

export type SourceMode = 'document' | 'supplier';
export type SourceEntityType = 'purchase_order' | 'transfer_note';

export interface HeaderFormData {
  grn_number: string;
  source_mode: SourceMode;
  source_document: {
    entity_type: SourceEntityType;
    entity_id: string;
    display_entity_id: string;
  };
  supplier_name: string;
  supplier_id?: string;
}

const defaultHeaderForm = (): HeaderFormData => ({
  grn_number: '',
  source_mode: 'document',
  source_document: {
    entity_type: 'purchase_order',
    entity_id: '',
    display_entity_id: ''
  },
  supplier_name: '',
  supplier_id: ''
});
import {
  formatNullableInt,
  formatNullableString,
  type NullableString,
  type NullableInt
} from './GRNListTypes';

const buildVariantDisplayName = (variant: CatalogueVariant | undefined, fallbackId: string): string => {
  if (!variant) return fallbackId;
  const sku = variant.sku_code || '';
  const name = variant.name || '';
  if (sku && name) return `${sku} — ${name}`;
  return sku || name || fallbackId;
};

export interface GRNItemMetadata {
  packaging?: { name: string; size: number };
  pack_qty?: number;
}

export interface GRNItem {
  id: number;
  grn_id: number;
  variant_id: string;
  sku_code: NullableString;
  batch_id: NullableInt;
  quantity: number;
  qc_location_id: string;
  target_location_id: string;
  quarantine_location_id?: NullableString;
  qc_type: QCType;
  barcode?: NullableString;
  serial_numbers?: string[];
  comments: NullableString;
  metadata?: GRNItemMetadata;
}

export interface GRN {
  id: number;
  grn_number: string;
  source_document: { entity_id: string; entity_type: string; display_entity_id: string } | null;
  supplier_id: NullableInt;
  supplier_name: NullableString;
  status: GRNStatus;
  pass_quantity: number;
  fail_quantity: number;
  items?: GRNItem[];
}

export interface CatalogueVariant {
  id: number | string;
  name?: string;
  sku_code?: string;
}

export interface VariantPacking {
  name: string;
  size: number;
  is_default?: boolean;
  remarks?: string;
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

export interface BatchOption {
  id: number;
  name: string;
}

export interface ItemFormData {
  variant_id: string;
  sku_code: string;
  batch_id: string;
  batch_code: string;
  manufacturing_date: string;
  expiry_date: string;
  quantity: number;
  qc_location_id: string;
  target_location_id: string;
  quarantine_location_id: string;
  qc_type: QCType;
  comments: string;
  barcode: string;
  packaging_key: string;
  // serial_numbers: list of serial/barcode numbers entered per item for serial-tracked variants.
  serial_numbers: string[];
}

const UNIT_PACKING_KEY = 'unit';

const buildGRNItemPackagingMetadata = (
  selectedPacking: VariantPacking | null | undefined,
  packQty: number
): GRNItemMetadata => {
  const packingName = selectedPacking?.name || 'Unit';
  const packingSize = Number(selectedPacking?.size || 1) > 0 ? Number(selectedPacking?.size || 1) : 1;
  return {
    packaging: { name: packingName, size: packingSize },
    pack_qty: packQty,
  };
};

const defaultItemForm = (locations: SelectOption[], quarantineLocations?: SelectOption[]): ItemFormData => ({
  variant_id: '',
  sku_code: '',
  batch_id: '',
  batch_code: '',
  manufacturing_date: '',
  expiry_date: '',
  quantity: 1,
  qc_location_id: String(locations[0]?.value || ''),
  target_location_id: String(locations[0]?.value || ''),
  quarantine_location_id: String(quarantineLocations?.[0]?.value || locations[0]?.value || ''),
  qc_type: QC_TYPE_PASS,
  comments: '',
  barcode: '',
  packaging_key: UNIT_PACKING_KEY,
  serial_numbers: [],
});

export const GRNItemsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const listSearch = location.search || '';

  const [grn, setGrn] = useState<GRN | null>(null);
  const [loading, setLoading] = useState(true);
  const [locations, setLocations] = useState<SelectOption[]>([]);
  const [quarantineLocations, setQuarantineLocations] = useState<SelectOption[]>([]);
  const [pendingPOLines, setPendingPOLines] = useState<any[]>([]);
  const [loadingPOLines, setLoadingPOLines] = useState(false);
  const [variantsList, setVariantsList] = useState<CatalogueVariant[]>([]);
  const [batchesByVariant, setBatchesByVariant] = useState<Record<string, BatchOption[]>>({});
  const [packingsByVariant, setPackingsByVariant] = useState<Record<string, VariantPacking[]>>({});
  const [itemForm, setItemForm] = useState<ItemFormData>(defaultItemForm([]));
  const [addingItem, setAddingItem] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [creatingBatch, setCreatingBatch] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [showDirtyModal, setShowDirtyModal] = useState(false);
  const [variantSearch, setVariantSearch] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchingVariants, setSearchingVariants] = useState(false);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [entityAttachments, setEntityAttachments] = useState<EntityAttachment[]>([]);
  const [attachmentUrls, setAttachmentUrls] = useState<string[]>([]);
  const [syncingAttachments, setSyncingAttachments] = useState(false);
  const [draftToken] = useState(createDraftToken);

  // States for basic details (Supplier/Reference selection form in Create mode)
  const [headerForm, setHeaderForm] = useState<HeaderFormData>(defaultHeaderForm());
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [asyncSuppliersMap, setAsyncSuppliersMap] = useState<Record<string, any>>({});

  const asyncSupplierConfig = {
    url: '/contacts/vendors',
    searchParam: 'search',
    params: { limit: '10' },
    transform: (res: any) => {
      const list = res?.data || res || [];
      setAsyncSuppliersMap((prev) => {
        const next = { ...prev };
        list.forEach((s: any) => {
          if (s && s.id) {
            next[String(s.id)] = s;
          }
        });
        return next;
      });
      return list
        .filter((s: any) => s?.id != null && s.id !== '')
        .map((s: any) => {
          const nameStr = s.display_name || s.name || s.company_name || s.email || s.code || `Supplier #${s.id}`;
          return {
            value: String(s.id),
            label: nameStr,
            name: nameStr
          };
        });
    }
  };
  const [showNewSupplierForm, setShowNewSupplierForm] = useState(false);
  const [newSupplierName, setNewSupplierName] = useState('');
  const [newSupplierCode, setNewSupplierCode] = useState('');
  const [newSupplierPhone, setNewSupplierPhone] = useState('');
  const [newSupplierEmail, setNewSupplierEmail] = useState('');
  const [creatingSupplier, setCreatingSupplier] = useState(false);
  const [saving, setSaving] = useState(false);

  const isCompleted = grn?.status === GRN_STATUS_COMPLETED;
  const isDraft = grn?.status === GRN_STATUS_DRAFT;
  const isPendingApproval = grn?.status === GRN_STATUS_PENDING_APPROVAL;
  const isCancelled = grn?.status === GRN_STATUS_CANCELLED;
  const isLocked = isCompleted || isCancelled;

  const fetchLocations = async (): Promise<SelectOption[]> => {
    try {
      const res = await apiClient.get('/locations?limit=1000').catch(() => apiClient.get('/inventory/locations?limit=1000'));
      const rawData = res.data?.data;
      const raw = Array.isArray(rawData?.items) ? rawData.items : (Array.isArray(rawData) ? rawData : []);
      if (raw.length > 0) {
        const list: SelectOption[] = raw.map((l: { id: string; name: string; code: string }) => ({
          value: String(l.id),
          label: `${l.name || l.code} (${l.code || l.id})`
        }));
        setLocations(list);

        const qList = raw.filter((l: any) =>
          l.location_type_id === 'lt_quarantine' ||
          String(l.code || '').toLowerCase().includes('quarantine') ||
          String(l.name || '').toLowerCase().includes('quarantine')
        ).map((l: any) => ({
          value: String(l.id),
          label: `${l.name || l.code} (${l.code || l.id})`
        }));
        setQuarantineLocations(qList.length > 0 ? qList : list);

        return list;
      }
    } catch (err) {
      console.error(err);
    }
    const fallbackList: SelectOption[] = [
      { value: 'loc_delhi_wh', label: 'Delhi Central Warehouse (WH-DEL-01)' },
      { value: 'loc_mumbai_wh', label: 'Mumbai Storage Zone (WH-MUM-01)' },
    ];
    setLocations(fallbackList);
    setQuarantineLocations(fallbackList);
    return fallbackList;
  };

  const fetchVariants = async (search?: string) => {
    try {
      const res = await apiClient.get('/catalogue/variants', {
        params: { page: 1, limit: 100, search: search || undefined }
      });
      if (res.data?.data) {
        const list = Array.isArray(res.data.data) ? res.data.data : [res.data.data];
        setVariantsList(list);
        return list as CatalogueVariant[];
      }
    } catch (err) {
      console.error(err);
    }
    return [] as CatalogueVariant[];
  };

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
      const res = await apiClient.get(`/catalogue/variants/${variantId}`);
      const detail = (res.data?.data || null) as VariantDetailResponse | null;
      let packings = sanitizePackings(detail?.packings);

      if (packings.length === 0 && detail?.product_id) {
        const productRes = await apiClient.get(`/catalogue/products/${detail.product_id}`);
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

  const fetchBatchesForVariant = async (variantId: string, force = false) => {
    const key = String(variantId);
    if (!force && batchesByVariant[key]) return batchesByVariant[key];
    try {
      const res = await apiClient.get('/batch/batchs', {
        params: { page: 1, limit: 100, entity_type: BATCH_ENTITY_TYPE_VARIANT, entity_id: key }
      });
      const list = res.data?.data
        ? (Array.isArray(res.data.data) ? res.data.data : [res.data.data]) as BatchOption[]
        : [];
      setBatchesByVariant(prev => ({ ...prev, [key]: list }));
      return list;
    } catch (err) {
      console.error(err);
      return [] as BatchOption[];
    }
  };

  const loadGrn = async () => {
    const isNew = !id || id === 'new';
    setLoading(true);
    try {
      const [locs] = await Promise.all([
        locations.length ? Promise.resolve(locations) : fetchLocations(),
        variantsList.length ? Promise.resolve(variantsList) : fetchVariants()
      ]);
      if (isNew) {
        await fetchSuppliers();
        setGrn({
          id: 0,
          grn_number: '',
          source_document: null,
          supplier_id: null,
          supplier_name: '',
          status: GRN_STATUS_DRAFT,
          pass_quantity: 0,
          fail_quantity: 0,
          items: []
        });
        setItemForm(defaultItemForm(locs.length ? locs : locations));
        setLoading(false);
        return;
      }

      const grnId = Number(id);
      if (!grnId) {
        showToast('Invalid GRN id', 'error');
        navigate(`/inventory-grn${listSearch}`);
        return;
      }

      const res = await apiClient.get(`/inventory/grns/${grnId}`);
      const details: GRN | null = res.data?.data ?? null;
      if (!details) {
        showToast('GRN not found', 'error');
        navigate(`/inventory-grn${listSearch}`);
        return;
      }
      setGrn(details);
      if (details.source_document?.entity_type === 'purchase_order' && details.source_document?.entity_id) {
        loadPendingPOLines(details.source_document.entity_id);
      }
      if (details.items?.length) {
        await Promise.all([...new Set(details.items.map(i => i.variant_id))].map(v => fetchBatchesForVariant(v)));
      }
      try {
        const attachments = await listEntityAttachments(ENTITY_TYPE_GRN, grnId);
        setEntityAttachments(attachments);
        setAttachmentUrls(attachments.map((a) => a.file_url));
      } catch {
        setEntityAttachments([]);
        setAttachmentUrls([]);
      }
      setItemForm(defaultItemForm(locs.length ? locs : locations, quarantineLocations));
    } catch (err) {
      console.error(err);
      showToast('Failed to load GRN', 'error');
      navigate(`/inventory-grn${listSearch}`);
    } finally {
      setLoading(false);
    }
  };

  const loadPendingPOLines = async (poId: string) => {
    setLoadingPOLines(true);
    try {
      const poRes = await apiClient.get(`/purchaseorder/purchaseorders/${poId}`);
      const poData = poRes.data?.data;
      const rawLines = poData?.items || [];
      const pending = rawLines.filter((l: any) => {
        const ordered = Number(l.ordered_quantity || 0);
        const received = Number(l.received_quantity || 0);
        return (ordered - received) > 0;
      });
      setPendingPOLines(pending);
    } catch (e) {
      console.error('Failed to load pending PO lines:', e);
    } finally {
      setLoadingPOLines(false);
    }
  };

  const handleImportPOLine = async (line: any) => {
    if (!grn || isLocked) return;
    const variantId = String(line.variant_id || line.variant_uuid || '');
    const skuCode = line.sku_code || '';
    const ordered = Number(line.ordered_quantity || 0);
    const received = Number(line.received_quantity || 0);
    const pendingQty = Math.max(1, ordered - received);
    const defaultLoc = locations[0]?.value ? String(locations[0].value) : '';
    const qLoc = quarantineLocations[0]?.value ? String(quarantineLocations[0].value) : defaultLoc;
    const batchId = line.batch_id ? String(line.batch_id) : '';

    updateItemForm({
      variant_id: variantId,
      sku_code: skuCode,
      batch_id: batchId,
      batch_code: '',
      quantity: pendingQty,
      target_location_id: defaultLoc,
      qc_location_id: defaultLoc,
      quarantine_location_id: qLoc,
      qc_type: QC_TYPE_PASS,
    });
    setVariantSearch(line.variant_name || skuCode || variantId);
    showToast(`Pre-filled: ${line.variant_name || skuCode || variantId} (${pendingQty} units)`, 'info');
  };

  const handleImportAllPOLines = async () => {
    if (!grn || isLocked || !pendingPOLines.length) return;
    setAddingItem(true);
    try {
      const defaultLoc = locations[0]?.value ? String(locations[0].value) : '';
      const qLoc = quarantineLocations[0]?.value ? String(quarantineLocations[0].value) : defaultLoc;
      for (const line of pendingPOLines) {
        const variantId = String(line.variant_id || line.variant_uuid || '');
        const skuCode = line.sku_code || '';
        const ordered = Number(line.ordered_quantity || 0);
        const received = Number(line.received_quantity || 0);
        const pendingQty = Math.max(1, ordered - received);
        const batchId = line.batch_id ? parseInt(String(line.batch_id), 10) : null;

        await apiClient.put(`/inventory/grns/${grn.id}/items`, {
          variant_id: variantId,
          sku_code: skuCode,
          batch_id: batchId,
          quantity: pendingQty,
          qc_location_id: defaultLoc,
          target_location_id: defaultLoc,
          quarantine_location_id: qLoc,
          qc_type: QC_TYPE_PASS,
          comments: `Imported from PO #${grn.source_document?.display_entity_id || ''}`,
          metadata: {
            packaging: line.metadata?.packaging || { name: line.packaging_name || 'Unit', size: Number(line.packaging_size || 1) },
            pack_qty: pendingQty,
          }
        });
      }
      showToast(`Imported ${pendingPOLines.length} PO line(s) into GRN`, 'success');
      const res = await apiClient.get(`/inventory/grns/${grn.id}`);
      if (res.data?.data) {
        setGrn(res.data.data);
      }
      if (grn.source_document?.entity_id) {
        loadPendingPOLines(grn.source_document.entity_id);
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to import PO lines', 'error');
    } finally {
      setAddingItem(false);
    }
  };

  useEffect(() => {
    loadGrn();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  const goToList = (extra?: Record<string, string>) => {
    const raw = listSearch.startsWith('?') ? listSearch.slice(1) : listSearch;
    const params = new URLSearchParams(raw);
    if (extra) Object.entries(extra).forEach(([k, v]) => params.set(k, v));
    const highlightedId = extra?.highlightedId;
    navigate(`/inventory-grn${withListRefreshSearch(params.toString() ? `?${params.toString()}` : '', highlightedId ? { highlightedId } : undefined)}`);
  };

  const handleCancelClick = () => {
    if (isDirty) {
      setShowDirtyModal(true);
      return;
    }
    goToList();
  };

  const handleSearchInput = (val: string) => {
    setVariantSearch(val);
    setShowSuggestions(true);
    setIsDirty(true);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    if (val.trim().length > 1) {
      setSearchingVariants(true);
      searchTimeoutRef.current = setTimeout(async () => {
        try {
          await fetchVariants(val);
        } finally {
          setSearchingVariants(false);
        }
      }, 350);
    } else if (!val.trim()) {
      // Refresh full list when cleared so dropdown is populated again
      setSearchingVariants(true);
      searchTimeoutRef.current = setTimeout(async () => {
        try {
          await fetchVariants();
        } finally {
          setSearchingVariants(false);
        }
      }, 200);
    }
  };

  const openVariantSuggestions = async () => {
    setShowSuggestions(true);
    // Selected display labels like "SKU — Name" fail client filter; reload base list on focus
    if (variantsList.length === 0 || (itemForm.variant_id && variantSearch.includes('—'))) {
      setSearchingVariants(true);
      try {
        await fetchVariants();
      } finally {
        setSearchingVariants(false);
      }
    }
  };

  const matchesVariantSearch = (v: CatalogueVariant, search: string): boolean => {
    if (!search.trim()) return true;
    const match = search.toLowerCase().trim();
    const sku = (v.sku_code || '').toLowerCase();
    const name = (v.name || '').toLowerCase();
    const label = `${sku} — ${name}`;
    if (sku.includes(match) || name.includes(match) || label.includes(match)) return true;
    // When editing a selected label, match any token (sku / name parts)
    const tokens = match.split(/\s*[—\-|,]+\s*/).filter(Boolean);
    if (tokens.length > 1) {
      return tokens.every(t => sku.includes(t) || name.includes(t));
    }
    return false;
  };

  const [matrixCounts, setMatrixCounts] = useState<Record<string, number>>({ unit: 1 });

  const getAvailableMultipliers = (variantId: string) => {
    const packings = packingsByVariant[variantId] || [];
    const list = [
      { key: 'unit', name: 'Unit', size: 1 }
    ];
    packings.forEach(p => {
      if (p.size !== 1) {
        list.push({
          key: `${p.name}::${p.size}`,
          name: p.name,
          size: p.size
        });
      }
    });
    return list;
  };

  const currentMultipliers = getAvailableMultipliers(itemForm.variant_id);

  const selectedMultiplier =
    currentMultipliers.find((m) => m.key === itemForm.packaging_key) ||
    currentMultipliers[0] ||
    { key: UNIT_PACKING_KEY, name: 'Unit', size: 1 };

  // Selected packaging always appears first in the quantity matrix grid
  const orderedMultipliers = [
    selectedMultiplier,
    ...currentMultipliers.filter((m) => m.key !== selectedMultiplier.key)
  ];

  const computedTotalUnits =
    (matrixCounts[selectedMultiplier.key] ?? itemForm.quantity ?? 0) * selectedMultiplier.size;

  const updateMatrixCount = (key: string, count: number) => {
    // Only one matrix cell can be non-zero at a time
    setMatrixCounts({ [key]: count });
    setItemForm((prev) => ({ ...prev, quantity: count, packaging_key: key }));
    setIsDirty(true);
  };

  const handleVariantChange = async (variantId: string) => {
    const variant = variantsList.find(v => String(v.id) === variantId);
    const nextPackings = variantId ? await fetchVariantDetails(variantId) : [];
    const defaultPackingKey = nextPackings.length ? getDefaultPackingKey(nextPackings) : UNIT_PACKING_KEY;
    setMatrixCounts({ [defaultPackingKey]: 1 });
    setItemForm(prev => ({
      ...prev,
      variant_id: variantId,
      sku_code: variant?.sku_code || '',
      batch_id: '',
      packaging_key: defaultPackingKey,
      quantity: 1
    }));
    setIsDirty(true);
    if (variantId) await fetchBatchesForVariant(variantId);
  };

  const selectVariant = (v: CatalogueVariant) => {
    handleVariantChange(String(v.id));
    setVariantSearch(v.sku_code ? `${v.sku_code} — ${v.name}` : (v.name || String(v.id)));
    setShowSuggestions(false);
  };

  const handleCreateBatchOnTheFly = async (searchTerm: string) => {
    if (creatingBatch || isLocked) return;
    const name = searchTerm.trim();
    if (!name) {
      showToast('Enter a batch name to create', 'error');
      return;
    }
    const variantId = itemForm.variant_id;
    if (!variantId) {
      showToast('Select a variant first', 'error');
      return;
    }
    const existing = (batchesByVariant[variantId] || []).find(b => b.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      setItemForm(prev => ({ ...prev, batch_id: String(existing.id) }));
      showToast('Batch already exists — selected', 'success');
      return;
    }
    const variant = variantsList.find(v => String(v.id) === variantId);
    setCreatingBatch(true);
    try {
      const res = await apiClient.post('/batch/batchs', {
        name,
        entity_type: BATCH_ENTITY_TYPE_VARIANT,
        entity_id: variantId,
        entity_display_name: buildVariantDisplayName(variant, variantId)
      });
      const createdId = res.data?.data?.id;
      await fetchBatchesForVariant(variantId, true);
      if (createdId != null) setItemForm(prev => ({ ...prev, batch_id: String(createdId) }));
      showToast('Batch created successfully', 'success');
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to create batch', 'error');
    } finally {
      setCreatingBatch(false);
    }
  };

  const handleAddItem = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!grn || isLocked) return;
    if (!itemForm.variant_id) {
      showToast('Variant selection is required', 'error');
      return;
    }
    if (!itemForm.quantity || itemForm.quantity <= 0) {
      showToast('Quantity must be greater than 0', 'error');
      return;
    }
    const locationId = itemForm.target_location_id || itemForm.qc_location_id;
    if (!locationId) {
      showToast('Location is required', 'error');
      return;
    }
    const qLocId = itemForm.qc_type === QC_TYPE_FAIL ? (itemForm.quarantine_location_id || locationId) : null;
    if (itemForm.qc_type === QC_TYPE_FAIL && !qLocId) {
      showToast('Quarantine location is required for failed/quarantined items', 'error');
      return;
    }
    const selectedPacking = resolveSelectedPacking(itemForm.variant_id, itemForm.packaging_key);
    const packQty = Number(itemForm.quantity || 0);
    const computedFinalQuantity = packQty * (selectedPacking?.size || 1);
    const metadata = {
      ...buildGRNItemPackagingMetadata(selectedPacking, packQty),
      batch_code: itemForm.batch_code || undefined,
      manufacturing_date: itemForm.manufacturing_date || undefined,
      expiry_date: itemForm.expiry_date || undefined,
    };

    if (grn.id === 0) {
    const newItem: GRNItem = {
        id: -Date.now(),
        grn_id: 0,
        variant_id: itemForm.variant_id,
        sku_code: itemForm.sku_code,
        batch_id: itemForm.batch_id ? Number(itemForm.batch_id) : null,
        quantity: computedFinalQuantity,
        qc_location_id: locationId,
        target_location_id: locationId,
        quarantine_location_id: qLocId,
        qc_type: itemForm.qc_type,
        barcode: itemForm.barcode || null,
        serial_numbers: itemForm.serial_numbers.length > 0 ? [...itemForm.serial_numbers] : undefined,
        comments: itemForm.comments || null,
        metadata,
      };
      setGrn(prev => {
        if (!prev) return null;
        return {
          ...prev,
          items: [...(prev.items || []), newItem]
        };
      });
      setItemForm(defaultItemForm(locations, quarantineLocations));
      setMatrixCounts({ unit: 1 });
      setVariantSearch('');
      setShowSuggestions(false);
      setIsDirty(true);
      return;
    }

    setAddingItem(true);
    try {
      await apiClient.put(`/inventory/grns/${grn.id}/items`, {
        variant_id: itemForm.variant_id,
        sku_code: itemForm.sku_code,
        batch_id: itemForm.batch_id ? parseInt(itemForm.batch_id, 10) : null,
        quantity: computedFinalQuantity,
        qc_location_id: locationId,
        target_location_id: locationId,
        quarantine_location_id: qLocId,
        qc_type: itemForm.qc_type,
        comments: itemForm.comments || null,
        barcode: itemForm.barcode || null,
        serial_numbers: itemForm.serial_numbers.length > 0 ? itemForm.serial_numbers : [],
        metadata,
      });
      const res = await apiClient.get(`/inventory/grns/${grn.id}`);
      const updated = res.data?.data as GRN | undefined;
      if (updated) {
        setGrn(updated);
        if (updated.items?.length) {
          await Promise.all([...new Set(updated.items.map(i => i.variant_id))].map(v => fetchBatchesForVariant(v)));
        }
      }
      setItemForm(defaultItemForm(locations, quarantineLocations));
      setMatrixCounts({ unit: 1 });
      setVariantSearch('');
      setShowSuggestions(false);
      setIsDirty(false);
      showToast('Item added', 'success');
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to add item', 'error');
    } finally {
      setAddingItem(false);
    }
  };

  const handleRemoveItem = async (itemId: number) => {
    if (!grn || isLocked) return;
    if (grn.id === 0) {
      setGrn(prev => {
        if (!prev) return null;
        return {
          ...prev,
          items: (prev.items || []).filter(item => item.id !== itemId)
        };
      });
      return;
    }
    try {
      await apiClient.delete(`/inventory/grns/${grn.id}/items/${itemId}`);
      const res = await apiClient.get(`/inventory/grns/${grn.id}`);
      setGrn(res.data?.data ?? null);
    } catch (err) {
      showToast('Failed to remove item', 'error');
    }
  };

  const handleComplete = async () => {
    handleApprove();
  };

  const handleSubmitApproval = async () => {
    if (!grn || isLocked) return;
    setCompleting(true);
    try {
      await apiClient.post(`/inventory/grns/${grn.id}/submit`);
      showToast('GRN submitted for approval successfully', 'success');
      setIsDirty(false);
      await loadGrn();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to submit GRN for approval', 'error');
    } finally {
      setCompleting(false);
    }
  };

  const handleApprove = async () => {
    if (!grn || isLocked) return;
    setCompleting(true);
    try {
      await apiClient.post(`/inventory/grns/${grn.id}/approve`);
      showToast('GRN approved successfully', 'success');
      setIsDirty(false);
      goToList({ highlightedId: String(grn.id) });
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to approve GRN', 'error');
    } finally {
      setCompleting(false);
    }
  };

  const handleCancel = async () => {
    if (!grn || isLocked) return;
    setCompleting(true);
    try {
      await apiClient.post(`/inventory/grns/${grn.id}/cancel`);
      showToast('GRN cancelled successfully', 'success');
      setIsDirty(false);
      loadGrn();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to cancel GRN', 'error');
    } finally {
      setCompleting(false);
    }
  };

  const resolveLocLabel = (val: string) => locations.find(l => l.value === val)?.label || val;
  const resolveBatchName = (variantId: string, batchId: NullableInt): string => {
    const bid = formatNullableInt(batchId);
    if (!bid) return '-';
    return (batchesByVariant[variantId] || []).find(b => b.id === bid)?.name || String(bid);
  };
  const resolveVariantName = (variantId: string): string => {
    const found = variantsList.find(v => String(v.id) === variantId);
    return found ? (found.sku_code ? `${found.sku_code} — ${found.name}` : (found.name || variantId)) : variantId;
  };

  const resolveSourceLabel = (g: GRN): string => {
    if (g.source_document) {
      const type = g.source_document.entity_type === 'purchase_order' ? 'PO' : 'Transfer';
      return `${type}: ${g.source_document.display_entity_id || g.source_document.entity_id}`;
    }
    const name = formatNullableString(g.supplier_name);
    return name ? `Supplier: ${name}` : 'Direct Receipt';
  };

  const fetchSuppliers = async () => {
    try {
      const res = await apiClient.get('/contacts/vendors', { params: { limit: 1000 } });
      const data = res.data?.data || res.data || [];
      setSuppliers(data);
    } catch (err) {
      console.error('Failed to load suppliers', err);
    }
  };

  const handleCreateSupplier = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!newSupplierName.trim()) {
      showToast('Supplier Name is required', 'error');
      return;
    }
    const code = newSupplierCode.trim() || 'SUPP-' + Math.random().toString(36).substring(2, 7).toUpperCase();
    setCreatingSupplier(true);
    try {
      const payload = {
        contact: {
          code,
          display_name: newSupplierName.trim(),
          phone: newSupplierPhone.trim() || undefined,
          mobile: newSupplierPhone.trim() || undefined,
          email: newSupplierEmail.trim() || undefined,
          contact_type: 'SUPPLIER',
          status: 'ACTIVE'
        }
      };
      const res = await apiClient.post('/contacts/vendors', payload);
      const data = res.data?.data || res.data;
      if (data) {
        showToast('Supplier created successfully', 'success');
        await fetchSuppliers();
        setHeaderForm(prev => ({
          ...prev,
          supplier_name: data.display_name || newSupplierName.trim(),
          supplier_id: String(data.id)
        }));
        setNewSupplierName('');
        setNewSupplierCode('');
        setNewSupplierPhone('');
        setNewSupplierEmail('');
        setShowNewSupplierForm(false);
      }
    } catch (err: any) {
      console.error(err);
      const msg = err.response?.data?.error?.message || err.response?.data?.message || 'Failed to create supplier';
      showToast(msg, 'error');
    } finally {
      setCreatingSupplier(false);
    }
  };

  const handleSaveNewGRN = async () => {
    if (!grn) return;
    if (headerForm.source_mode === 'supplier' && !headerForm.supplier_name.trim()) {
      showToast('Supplier Name is required', 'error');
      return;
    }
    if (headerForm.source_mode === 'document' && !headerForm.source_document.display_entity_id.trim()) {
      showToast('Document ID is required', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload: any = headerForm.source_mode === 'document'
        ? {
            source_document: {
              entity_id: headerForm.source_document.entity_id,
              entity_type: headerForm.source_document.entity_type,
              display_entity_id: headerForm.source_document.display_entity_id
            }
          }
        : { supplier_name: headerForm.supplier_name.trim() };

      if (headerForm.grn_number.trim()) {
        payload.grn_number = headerForm.grn_number.trim();
      }

      const res = await apiClient.post('/inventory/grns', payload);
      const grnId = res.data?.data?.id;
      if (!grnId) throw new Error('Failed to create GRN');

      if (entityAttachments.length > 0 || attachmentUrls.length > 0) {
        try {
          await bindDraftAttachments(draftToken, ENTITY_TYPE_GRN, grnId);
        } catch (bindErr: any) {
          console.error(bindErr);
          showToast(
            bindErr.response?.data?.message ||
              'GRN saved, but attachments failed to link. Re-open the GRN to attach again.',
            'error'
          );
        }
      }

      const draftItems = grn.items || [];
      for (const item of draftItems) {
        await apiClient.put(`/inventory/grns/${grnId}/items`, {
          variant_id: item.variant_id,
          sku_code: item.sku_code,
          batch_id: item.batch_id,
          quantity: item.quantity,
          qc_location_id: item.qc_location_id,
          target_location_id: item.target_location_id,
          qc_type: item.qc_type,
          comments: item.comments,
          barcode: item.barcode,
          metadata: item.metadata,
        });
      }

      showToast('GRN created successfully', 'success');
      setIsDirty(false);
      navigate(`/inventory-grn/${grnId}${listSearch}`, { replace: true });
    } catch (err: any) {
      console.error(err);
      showToast(err.response?.data?.message || err.message || 'Failed to save GRN', 'error');
    } finally {
      setSaving(false);
    }
  };

  const updateItemForm = (patch: Partial<ItemFormData>) => {
    setIsDirty(true);
    setItemForm(prev => ({ ...prev, ...patch }));
  };

  const handleAttachmentChange = async (urls: string[]) => {
    if (!grn || syncingAttachments || isLocked) return;

    setAttachmentUrls(urls);
    setSyncingAttachments(true);
    try {
      const hasEntityId = Number(grn.id) > 0;
      if (hasEntityId) {
        const next = await syncEntityAttachmentUrls(
          ENTITY_TYPE_GRN,
          grn.id,
          entityAttachments,
          urls
        );
        setEntityAttachments(next);
        setAttachmentUrls(next.map((a) => a.file_url));
      } else {
        const next = await syncDraftAttachmentUrls(draftToken, entityAttachments, urls);
        setEntityAttachments(next);
        setAttachmentUrls(next.map((a) => a.file_url));
      }
    } catch (err: any) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to update attachments', 'error');
      try {
        if (Number(grn.id) > 0) {
          const list = await listEntityAttachments(ENTITY_TYPE_GRN, grn.id);
          setEntityAttachments(list);
          setAttachmentUrls(list.map((a) => a.file_url));
        } else {
          const list = await listDraftAttachments(draftToken);
          setEntityAttachments(list);
          setAttachmentUrls(list.map((a) => a.file_url));
        }
      } catch (reloadErr) {
        console.error(reloadErr);
      }
    } finally {
      setSyncingAttachments(false);
    }
  };

  if (loading || !grn) {
    return <div style={{ padding: '2rem', color: '#64748b' }}>Loading GRN…</div>;
  }

  const itemPackings = getPackingOptionsForVariant(itemForm.variant_id);
  const selectedPacking = resolveSelectedPacking(itemForm.variant_id, itemForm.packaging_key);
  const selectedPackingMultiplier = selectedPacking?.size || 1;
  const computedFinalQuantity = Number(itemForm.quantity || 0) * selectedPackingMultiplier;
  const quantityLabelSuffix = selectedPacking && selectedPacking.size > 1
    ? `packs of ${selectedPacking.size}`
    : 'units';

  const shared = {
    grn,
    isDraft,
    isCompleted,
    isPendingApproval,
    isCancelled,
    isLocked,
    itemForm,
    updateItemForm,
    locations,
    variantsList,
    variantBatches: batchesByVariant[itemForm.variant_id] || [],
    itemPackings,
    variantSearch,
    setVariantSearch,
    showSuggestions,
    setShowSuggestions,
    searchingVariants,
    handleSearchInput,
    openVariantSuggestions,
    matchesVariantSearch,
    selectVariant,
    handleVariantChange,
    handleCreateBatchOnTheFly,
    handleAddItem,
    handleRemoveItem,
    handleComplete,
    handleSubmitApproval,
    handleApprove,
    handleCancel,
    handleCancelClick,
    addingItem,
    completing,
    matrixCounts,
    currentMultipliers,
    updateMatrixCount,
    computedTotalUnits,
    selectedPackingKey: itemForm.packaging_key,
    updateSelectedPacking: (key: string) => {
      const existing = matrixCounts[key];
      const nextCount = existing !== undefined && existing > 0 ? existing : 1;
      setMatrixCounts({ [key]: nextCount });
      updateItemForm({ packaging_key: key, quantity: nextCount });
    },
    visibleMultipliers: orderedMultipliers,
    computedFinalQuantity,
    quantityLabelSuffix,
    resolveLocLabel,
    resolveBatchName,
    resolveVariantName,
    resolveSourceLabel,
    QC_TYPE_PASS,
    QC_TYPE_FAIL,
    GRN_STATUS_COMPLETED,
    handleSaveNewGRN,
    headerForm,
    setHeaderForm,
    suppliers,
    asyncSupplierConfig,
    asyncSuppliersMap,
    showNewSupplierForm,
    setShowNewSupplierForm,
    newSupplierName,
    setNewSupplierName,
    newSupplierCode,
    setNewSupplierCode,
    newSupplierPhone,
    setNewSupplierPhone,
    newSupplierEmail,
    setNewSupplierEmail,
    handleCreateSupplier,
    creatingSupplier,
    saving,
    justSubmitted,
    attachmentUrls,
    handleAttachmentChange,
    syncingAttachments,
    grnMediaFolder: GRN_MEDIA_FOLDER,
    quarantineLocations,
    pendingPOLines,
    loadingPOLines,
    handleImportPOLine,
    handleImportAllPOLines,
  };

  return (
    <>
      {isDesktop ? <GRNItemsPageDesktop {...shared} /> : <GRNItemsPageMobile {...shared} />}
      <ConfirmModal
        isOpen={showDirtyModal}
        title="Discard changes?"
        message="You have unsaved item form changes. Leave this page?"
        confirmText="Discard"
        cancelText="Stay"
        onConfirm={() => {
          setShowDirtyModal(false);
          setIsDirty(false);
          goToList();
        }}
        onCancel={() => setShowDirtyModal(false)}
      />
    </>
  );
};
