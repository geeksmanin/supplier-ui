import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  useToast,
  useFormKeyboardShortcuts,
  useDocumentSeries,
  resolveMediaUrl,
} from '@geeksman/core-ui';
import { fetchLocationsList } from '@geeksman/locations';
import { useOrganisations } from '@geeksman/contacts';
import {
  fetchCatalogueVariants,
  fetchCatalogueVariantById,
  useProductVariant,
} from '@geeksman/catalogue';
import { fetchInventorySettings } from '@geeksman/inventory';
import { usePurchaseOrders } from './usePurchaseOrders';
import { withListRefreshSearch } from '../utils/listNavigation';
import {
  ENTITY_TYPE_PURCHASE_ORDER,
  bindDraftAttachments,
  createDraftToken,
  listDraftAttachments,
  listEntityAttachments,
  syncDraftAttachmentUrls,
  syncEntityAttachmentUrls,
  type EntityAttachment,
} from '../utils/entityAttachments';

export interface POLineItem {
  id?: number;
  variant_id: number | string;
  product_id?: number | string;
  sku_code: string;
  variant_name: string;
  image_url?: string;
  pack_qty: number;
  packaging_name: string;
  packaging_size: number;
  pass_qty_received?: number;
  fail_qty_received?: number;
  unit_cost: number;
  remarks?: string;
  line_total: number;
  batch_code?: string;
  product_snapshot?: any;
  metadata?: any;
}

export interface VariantPacking {
  name: string;
  size: number;
  is_default?: boolean;
}

export const DEFAULT_PACKING: VariantPacking = { name: 'Unit', size: 1, is_default: true };

export const buildPackagingKey = (name: string, size: number): string => `${name}::${size}`;

export const packingKeyOf = (item: Pick<POLineItem, 'packaging_name' | 'packaging_size'>): string =>
  buildPackagingKey(item.packaging_name || DEFAULT_PACKING.name, Number(item.packaging_size || 1));

export const formatPackingLabel = (packing: VariantPacking): string =>
  `${packing.name} (${Number(packing.size)}x)`;

const mapApiLineToItem = (it: any): POLineItem => {
  const itMap = (it as any) || {};
  const snap = itMap.product_snapshot || itMap.snapshot || {};
  const meta = itMap.metadata || {};
  const packaging = meta.packaging || {};
  const packagingName = String(packaging.name || snap.packing || DEFAULT_PACKING.name);
  const packagingSize = Number(packaging.size || 1) > 0 ? Number(packaging.size || 1) : 1;
  const packQty = meta.pack_qty != null ? Number(meta.pack_qty) : Number(it.ordered_quantity || 1);
  const unitCost = Number(it.unit_cost || 0);

  let rawImg =
    it.image_url ||
    it.image ||
    snap.image_url ||
    snap.image_path ||
    it.variant?.image_url ||
    it.variant?.thumbnail_url ||
    '';
  if (!rawImg && Array.isArray(snap.image_paths) && snap.image_paths.length > 0) {
    rawImg = snap.image_paths[0];
  }
  if (!rawImg && (meta.image_path || meta.image_url || meta.image)) {
    rawImg = meta.image_path || meta.image_url || meta.image;
  }
  if (!rawImg && Array.isArray(meta.image_paths) && meta.image_paths.length > 0) {
    rawImg = meta.image_paths[0];
  }
  if (!rawImg && Array.isArray(it.variant?.image_paths) && it.variant.image_paths.length > 0) {
    rawImg = it.variant.image_paths[0];
  }
  if (!rawImg && Array.isArray(it.variant?.media_paths) && it.variant.media_paths.length > 0) {
    rawImg = it.variant.media_paths[0];
  }
  const imageUrl = rawImg ? resolveMediaUrl(rawImg) : '';

  const resolvedVariantId =
    snap.variant_id ||
    it.variant_uuid ||
    (it.variant_id && it.variant_id !== 0 && it.variant_id !== '0' ? it.variant_id : '') ||
    snap.product_id ||
    it.product_uuid ||
    (it.product_id && it.product_id !== 0 && it.product_id !== '0' ? it.product_id : '') ||
    '';
  const resolvedProductId =
    snap.product_id ||
    it.product_uuid ||
    (it.product_id && it.product_id !== 0 && it.product_id !== '0' ? it.product_id : '') ||
    snap.variant_id ||
    '';

  return {
    id: it.id,
    variant_id: resolvedVariantId,
    product_id: resolvedProductId,
    sku_code: snap.sku_code || it.sku_code || '',
    variant_name: snap.resolved_name || snap.name || snap.product_name || it.variant_name || '',
    image_url: imageUrl,
    pack_qty: packQty,
    packaging_name: packagingName,
    packaging_size: packagingSize,
    pass_qty_received: Number(it.pass_qty_received || 0),
    fail_qty_received: Number(it.fail_qty_received || 0),
    unit_cost: unitCost,
    remarks: it.remarks || '',
    line_total: Number(it.line_total || packQty * unitCost),
    batch_code: String(it.batch_id || meta.batch_code || meta.batch_id || ''),
    product_snapshot: snap,
    metadata: meta,
  };
};

const sanitizePackings = (packings: VariantPacking[] | undefined): VariantPacking[] =>
  (packings || []).filter((p) => Number.isFinite(p.size) && p.size > 0 && Boolean(p.name?.trim()));

const ensureUnitPacking = (packings: VariantPacking[]): VariantPacking[] => {
  const hasUnitOne = packings.some((p) => p.size === 1 && p.name.trim().toLowerCase() === 'unit');
  return hasUnitOne ? packings : [{ ...DEFAULT_PACKING }, ...packings];
};

const pickDefaultPacking = (packings: VariantPacking[]): VariantPacking =>
  packings.find((p) => p.is_default) || packings[0] || DEFAULT_PACKING;

export function usePurchaseOrderForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const { getOrderById, getOrderLines, createOrder, updateOrder, approveOrder, closeOrder, receiveOrder } =
    usePurchaseOrders();
  const { searchOrganisations, getOrganisationById } = useOrganisations({
    baseFilter: { organisationType: 'supplier' },
    autoFetch: false,
  });
  const { fetchVariant } = useProductVariant();

  const isEditRoute = location.pathname.endsWith('/edit');
  const isNew = !id || id === 'new' || location.pathname.endsWith('/new');
  const isViewMode = !isNew && !isEditRoute;
  const isEdit = !isNew;

  const [viewMode, setViewMode] = useState<'fast' | 'classic'>(() => {
    const params = new URLSearchParams(location.search);
    return params.get('mode') === 'classic' ? 'classic' : 'fast';
  });

  const [purchaseOrderNumber, setPurchaseOrderNumber] = useState('');
  const [businessCode, setBusinessCode] = useState('');
  const documentSeries = useDocumentSeries({
    documentType: 'PURCHASE_ORDER',
    enabled: !isEdit,
    businessCode: businessCode || undefined,
  });
  const [supplierId, setSupplierId] = useState<string>('');
  const [supplierName, setSupplierName] = useState('');
  const [status, setStatus] = useState('DRAFT');
  const [orderDate, setOrderDate] = useState(new Date().toISOString().split('T')[0]);
  const [expectedReceiptDate, setExpectedReceiptDate] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<POLineItem[]>([]);

  const qtyInputRef = useRef<HTMLInputElement>(null);
  const costInputRef = useRef<HTMLInputElement>(null);
  const remarksInputRef = useRef<HTMLInputElement>(null);

  const [draftVariantId, setDraftVariantId] = useState<string>('');
  const [draftQty, setDraftQty] = useState<number>(1);
  const [draftCost, setDraftCost] = useState<number>(0);
  const [draftRemarks, setDraftRemarks] = useState<string>('');
  const [draftPackaging, setDraftPackaging] = useState<VariantPacking>(DEFAULT_PACKING);
  const [packingsList, setPackingsList] = useState<VariantPacking[]>([DEFAULT_PACKING]);
  const [packingsByVariant, setPackingsByVariant] = useState<Record<string, VariantPacking[]>>({});

  const [variants, setVariants] = useState<Array<{ id: number | string; sku: string; name: string; price: number; image?: string }>>([]);
  const [isLocked, setIsLocked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const [showReceiveConfirm, setShowReceiveConfirm] = useState(false);
  const [receiveLocationId, setReceiveLocationId] = useState('');
  const [locationsOptions, setLocationsOptions] = useState<{ value: string; label: string }[]>([]);
  const [loadingLocations, setLoadingLocations] = useState(false);

  const [draftToken] = useState(createDraftToken);
  const [entityAttachments, setEntityAttachments] = useState<EntityAttachment[]>([]);
  const [attachmentUrls, setAttachmentUrls] = useState<string[]>([]);
  const [syncingAttachments, setSyncingAttachments] = useState(false);
  const [selectedItemForDetails, setSelectedItemForDetails] = useState<{ item: POLineItem; index: number } | null>(null);

  const generatePONumber = useCallback(() => {
    const code = `PO-${Math.random().toString(36).substring(2, 9)}`;
    setPurchaseOrderNumber(code);
    setIsDirty(true);
  }, []);

  const mergeVariantsFromSearch = useCallback((list: any[]) => {
    setVariants((prev) => {
      const next = [...prev];
      list.forEach((v) => {
        const vid = String(v.id);
        let image = v.image_url || v.thumbnail_url || v.image || '';
        if (!image && Array.isArray(v.image_paths) && v.image_paths.length > 0) image = v.image_paths[0];
        if (!image && v.product) {
          image = v.product.image_url || v.product.thumbnail_url || (Array.isArray(v.product.image_paths) && v.product.image_paths[0]) || '';
        }
        const entry = {
          id: v.id,
          sku: v.sku_code || v.sku || `SKU-${v.id}`,
          name: v.variant_name || v.name || v.title || `Item #${v.id}`,
          price: Number(v.cost_price || v.unit_cost || v.price || 0),
          image,
        };
        const idx = next.findIndex((ex) => String(ex.id) === vid);
        if (idx >= 0) {
          next[idx] = { ...next[idx], ...entry, image: entry.image || next[idx].image };
        } else {
          next.push(entry);
        }
      });
      return next;
    });
  }, []);

  const resolveVariantInfo = useCallback(async (vid: number | string) => {
    if (!vid || String(vid) === '0') return { name: '', sku: '', cost: 0, image: '' };
    const cachedDetail = await fetchVariant(String(vid));
    if (cachedDetail) {
      const rawImg = cachedDetail.primary_image_url || '';
      return {
        name: cachedDetail.name || '',
        sku: cachedDetail.sku_code || '',
        cost: Number((cachedDetail as any).cost_price || cachedDetail.sale_price || 0),
        image: rawImg ? resolveMediaUrl(rawImg) : '',
      };
    }
    const raw = await fetchCatalogueVariantById(vid);
    if (!raw) return { name: '', sku: '', cost: 0, image: '' };
    const rawImg = raw.image_url || (Array.isArray(raw.image_paths) ? raw.image_paths[0] : '') || '';
    return {
      name: (raw.name || raw.variant_name || raw.title || '').trim(),
      sku: (raw.sku_code || raw.sku || '').trim(),
      cost: Number(raw.cost_price || raw.unit_cost || raw.price || 0),
      image: rawImg ? resolveMediaUrl(rawImg) : '',
    };
  }, [fetchVariant]);

  const loadPackingsForVariant = useCallback(async (variantId: string): Promise<VariantPacking[]> => {
    if (!variantId) {
      setPackingsList([DEFAULT_PACKING]);
      setDraftPackaging(DEFAULT_PACKING);
      return [DEFAULT_PACKING];
    }
    if (packingsByVariant[variantId]) {
      const cached = packingsByVariant[variantId];
      setPackingsList(cached);
      setDraftPackaging(pickDefaultPacking(cached));
      return cached;
    }
    try {
      const detail = await fetchVariant(variantId);
      const raw = detail || (await fetchCatalogueVariantById(variantId));
      let packings = ensureUnitPacking(sanitizePackings(raw?.packings));
      if (packings.length === 0) packings = [DEFAULT_PACKING];
      setPackingsByVariant((prev) => ({ ...prev, [variantId]: packings }));
      setPackingsList(packings);
      setDraftPackaging(pickDefaultPacking(packings));
      return packings;
    } catch {
      setPackingsList([DEFAULT_PACKING]);
      setDraftPackaging(DEFAULT_PACKING);
      return [DEFAULT_PACKING];
    }
  }, [fetchVariant, packingsByVariant]);

  const loadVariants = useCallback(async (searchTerm?: string) => {
    const res = await fetchCatalogueVariants({ page: 1, limit: 50, ...(searchTerm ? { search: searchTerm } : {}) });
    const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
    mergeVariantsFromSearch(list);
    return list;
  }, [mergeVariantsFromSearch]);

  useEffect(() => {
    void loadVariants();
    void searchOrganisations('');
  }, []);

  const hydratePOFromResponse = useCallback(async (po: any) => {
    if (!po) return;
    setPurchaseOrderNumber(po.purchase_order_number || '');
    setBusinessCode(po.business_code || '');
    const rawSID = po.supplier_id != null ? String(po.supplier_id).trim() : '';
    const sid = rawSID && rawSID !== '0' ? rawSID : '';
    let resolvedName = (po.supplier_name || '').trim();
    if (sid && !resolvedName) {
      const org = await getOrganisationById(sid).catch(() => null);
      resolvedName = org?.name || `Supplier #${sid}`;
    }
    setSupplierId(sid);
    setSupplierName(resolvedName);
    setStatus(po.status || 'DRAFT');
    setNotes(po.notes || '');
    if (po.order_date) setOrderDate(String(po.order_date).slice(0, 10));
    if (po.expected_receipt_date) setExpectedReceiptDate(String(po.expected_receipt_date).slice(0, 10));
    setIsLocked(isViewMode || (po.status || 'DRAFT') !== 'DRAFT');

    let lineItems: POLineItem[] = [];
    if (Array.isArray(po.items) && po.items.length > 0) {
      lineItems = po.items.map(mapApiLineToItem);
    } else if (id) {
      const lines = await getOrderLines(id);
      if (Array.isArray(lines) && lines.length > 0) {
        lineItems = lines.map(mapApiLineToItem);
      }
    }

    if (lineItems.length > 0) {
      const resolvedItems = await Promise.all(
        lineItems.map(async (item) => {
          const isPlaceholderName =
            !item.variant_name ||
            item.variant_name.startsWith('Product Variant #') ||
            item.variant_name.startsWith('VAR-') ||
            item.variant_name.startsWith('Variant #') ||
            item.variant_name.startsWith('Item #');
          const isPlaceholderSku = !item.sku_code || item.sku_code.startsWith('VAR-') || item.sku_code.startsWith('SKU-');
          if (item.variant_id && (isPlaceholderName || isPlaceholderSku || !item.image_url)) {
            const info = await resolveVariantInfo(item.variant_id);
            return {
              ...item,
              variant_name: isPlaceholderName && info.name ? info.name : item.variant_name || info.name || `Variant #${item.variant_id}`,
              sku_code: isPlaceholderSku && info.sku ? info.sku : item.sku_code || info.sku || `SKU-${item.variant_id}`,
              unit_cost: item.unit_cost || info.cost,
              image_url: item.image_url || info.image,
            };
          }
          return item;
        })
      );
      setItems(resolvedItems);
      mergeVariantsFromSearch(resolvedItems.map((it) => ({
        id: it.variant_id,
        sku_code: it.sku_code,
        variant_name: it.variant_name,
        unit_cost: it.unit_cost,
        image_url: it.image_url,
      })));
    } else {
      setItems([]);
    }
  }, [getOrderLines, getOrganisationById, id, isViewMode, mergeVariantsFromSearch, resolveVariantInfo]);

  useEffect(() => {
    if (!isEdit || !id) {
      generatePONumber();
      return;
    }
    const fetchPO = async () => {
      setLoading(true);
      try {
        const po = await getOrderById(id);
        await hydratePOFromResponse(po);
        const attachments = await listEntityAttachments(ENTITY_TYPE_PURCHASE_ORDER, id).catch(() => []);
        setEntityAttachments(attachments);
        setAttachmentUrls(attachments.map((a) => a.file_url));
      } catch {
        showToast('Failed to load purchase order details', 'error');
      } finally {
        setLoading(false);
      }
    };
    void fetchPO();
  }, [id, isEdit]);

  const handleSupplierSelect = (val: string | string[], org?: any) => {
    const selectedVal = Array.isArray(val) ? val[0] : val;
    setSupplierId(selectedVal || '');
    setSupplierName(org?.name || org?.display_name || '');
    setIsDirty(true);
  };

  const handleCreateSupplierInGeeksmanTab = (searchTerm?: string) => {
    const returnToPath = encodeURIComponent(window.location.hash || window.location.pathname);
    const query = searchTerm
      ? `?organisation_type=SUPPLIER&name=${encodeURIComponent(searchTerm)}&returnTo=${returnToPath}`
      : `?organisation_type=SUPPLIER&returnTo=${returnToPath}`;
    navigate(`/contacts-organisations/new${query}`);
    showToast('Opened New Supplier creation. Once saved, select it from the picker.', 'info');
  };

  const handleDraftVariantChange = async (val: string | string[]) => {
    const selectedVal = Array.isArray(val) ? val[0] : val;
    setDraftVariantId(selectedVal);
    let found = variants.find((v) => String(v.id) === selectedVal);
    if (!found && selectedVal) {
      const info = await resolveVariantInfo(selectedVal);
      if (info.name || info.sku) {
        found = { id: selectedVal, name: info.name, sku: info.sku, price: info.cost, image: info.image };
        mergeVariantsFromSearch([{ id: selectedVal, name: info.name, variant_name: info.name, sku: info.sku, sku_code: info.sku, price: info.cost, image_url: info.image }]);
      }
    }
    if (found) setDraftCost(found.price);
    await loadPackingsForVariant(selectedVal);
    setTimeout(() => {
      qtyInputRef.current?.focus();
      qtyInputRef.current?.select();
    }, 50);
  };

  const handleAddDraftItem = async () => {
    if (!draftVariantId) {
      showToast('Please select a Product Variant', 'warning');
      return;
    }
    const packing = draftPackaging || DEFAULT_PACKING;
    const packingSize = Number(packing.size || 1) > 0 ? Number(packing.size || 1) : 1;
    const packingName = packing.name || DEFAULT_PACKING.name;
    const key = buildPackagingKey(packingName, packingSize);
    if (items.some((it) => String(it.variant_id) === String(draftVariantId) && packingKeyOf(it) === key)) {
      showToast('This variant with the same packaging is already added', 'warning');
      return;
    }
    let found = variants.find((v) => String(v.id) === draftVariantId);
    if (!found) {
      const info = await resolveVariantInfo(draftVariantId);
      found = { id: draftVariantId, name: info.name, sku: info.sku, price: info.cost, image: info.image };
    }
    const packQty = Number(draftQty || 1);
    const unitCost = Number(draftCost || 0);
    setItems((prev) => [
      ...prev,
      {
        variant_id: draftVariantId,
        sku_code: found?.sku || `SKU-${draftVariantId}`,
        variant_name: found?.name || `Variant #${draftVariantId}`,
        image_url: found?.image || '',
        pack_qty: packQty,
        packaging_name: packingName,
        packaging_size: packingSize,
        unit_cost: unitCost,
        remarks: draftRemarks,
        line_total: packQty * unitCost,
      },
    ]);
    setDraftVariantId('');
    setDraftQty(1);
    setDraftCost(0);
    setDraftRemarks('');
    setDraftPackaging(DEFAULT_PACKING);
    setPackingsList([DEFAULT_PACKING]);
    setIsDirty(true);
  };

  const handleMobileAddItem = () => {
    setItems((prev) => [
      ...prev,
      {
        variant_id: '',
        sku_code: '',
        variant_name: '',
        pack_qty: 1,
        packaging_name: DEFAULT_PACKING.name,
        packaging_size: DEFAULT_PACKING.size,
        unit_cost: 0,
        line_total: 0,
      },
    ]);
    setIsDirty(true);
  };

  const handleItemBatchChange = (index: number, newCode: string) => {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, batch_code: newCode } : it)));
    setIsDirty(true);
  };

  const handleItemFieldChange = (index: number, field: 'pack_qty' | 'unit_cost', rawValue: string) => {
    const numeric = Number(rawValue);
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        const nextQty = field === 'pack_qty' ? Math.max(0, numeric) : Number(item.pack_qty || 0);
        const nextCost = field === 'unit_cost' ? Math.max(0, numeric) : Number(item.unit_cost || 0);
        return { ...item, pack_qty: nextQty, unit_cost: nextCost, line_total: nextQty * nextCost };
      })
    );
    setIsDirty(true);
  };

  const handleMobileItemChange = async (index: number, field: keyof POLineItem, value: any) => {
    if (field === 'variant_id') {
      const selectedId = String(value || '');
      let found = variants.find((v) => String(v.id) === selectedId);
      if (!found && selectedId) {
        const info = await resolveVariantInfo(selectedId);
        found = { id: selectedId, name: info.name, sku: info.sku, price: info.cost, image: info.image };
      }
      const packings = await loadPackingsForVariant(selectedId);
      const defaultPacking = pickDefaultPacking(packings);
      setItems((prev) =>
        prev.map((it, i) => {
          if (i !== index) return it;
          const nextCost = found?.price ?? it.unit_cost;
          return {
            ...it,
            variant_id: selectedId,
            variant_name: found?.name || '',
            sku_code: found?.sku || '',
            image_url: found?.image || '',
            packaging_name: defaultPacking.name,
            packaging_size: defaultPacking.size,
            unit_cost: nextCost,
            line_total: Number(it.pack_qty || 1) * nextCost,
          };
        })
      );
      setIsDirty(true);
      return;
    }
    setItems((prev) =>
      prev.map((it, i) => {
        if (i !== index) return it;
        const next = { ...it, [field]: value };
        next.line_total = Number(next.pack_qty || 0) * Number(next.unit_cost || 0);
        return next;
      })
    );
    setIsDirty(true);
  };

  const handlePackagingSelect = (index: number, key: string) => {
    const item = items[index];
    if (!item) return;
    const pool = packingsByVariant[String(item.variant_id)] || [DEFAULT_PACKING];
    const matched = pool.find((p) => buildPackagingKey(p.name, p.size) === key);
    if (!matched) return;
    setItems((prev) =>
      prev.map((it, i) => (i === index ? { ...it, packaging_name: matched.name, packaging_size: matched.size } : it))
    );
    setIsDirty(true);
  };

  const handleEditItem = (index: number) => {
    const item = items[index];
    if (!item) return;
    setDraftVariantId(String(item.variant_id));
    setDraftQty(Number(item.pack_qty || 1));
    setDraftCost(Number(item.unit_cost || 0));
    setDraftRemarks(item.remarks || '');
    setDraftPackaging({ name: item.packaging_name || DEFAULT_PACKING.name, size: Number(item.packaging_size || 1) });
    mergeVariantsFromSearch([{ id: item.variant_id, sku_code: item.sku_code, variant_name: item.variant_name, unit_cost: item.unit_cost }]);
    void loadPackingsForVariant(String(item.variant_id)).then((packings) => {
      const match = packings.find((p) => buildPackagingKey(p.name, p.size) === packingKeyOf(item));
      if (match) setDraftPackaging(match);
    });
    setItems((prev) => prev.filter((_, i) => i !== index));
    setIsDirty(true);
    setTimeout(() => {
      qtyInputRef.current?.focus();
      qtyInputRef.current?.select();
    }, 50);
  };

  const handleRemoveItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
    setIsDirty(true);
  };

  const grandTotal = items.reduce((acc, it) => acc + (it.line_total || 0), 0);

  const performNavigateBack = () => {
    setShowDiscardConfirm(false);
    if (isEditRoute && id) {
      navigate(`/purchase-orders/${id}${window.location.search}`);
      return;
    }
    const currentParams = new URLSearchParams(window.location.search);
    currentParams.delete('highlightedId');
    navigate(`/purchase-orders?${currentParams.toString()}`);
  };

  const handleCancel = () => {
    if (isDirty) {
      setShowDiscardConfirm(true);
      return;
    }
    performNavigateBack();
  };

  const reloadPO = async () => {
    if (!isEdit || !id) return;
    const po = await getOrderById(id);
    await hydratePOFromResponse(po);
  };

  const handleApprove = async () => {
    if (!isEdit || !id || actionLoading) return;
    setActionLoading(true);
    try {
      await approveOrder(id);
      await reloadPO();
      setIsDirty(false);
    } finally {
      setActionLoading(false);
    }
  };

  const handleClosePO = async () => {
    if (!isEdit || !id || actionLoading) return;
    setShowCloseConfirm(false);
    setActionLoading(true);
    try {
      await closeOrder(id);
      await reloadPO();
      setIsDirty(false);
    } finally {
      setActionLoading(false);
    }
  };

  const requestClosePO = () => {
    if (!isEdit || !id || actionLoading) return;
    setShowCloseConfirm(true);
  };

  const fetchReceiveLocations = async () => {
    setLoadingLocations(true);
    try {
      const [locRes, settingsRes] = await Promise.allSettled([
        fetchLocationsList({ limit: 1000 }),
        fetchInventorySettings(),
      ]);
      const sData = settingsRes.status === 'fulfilled' ? settingsRes.value : null;
      const defaultLocId = sData?.default_gate_location_id?.String || sData?.default_gate_location_id || sData?.default_receiving_location_id || '';
      const rawLocs = locRes.status === 'fulfilled' ? locRes.value : [];
      const locList = Array.isArray((rawLocs as any)?.items) ? (rawLocs as any).items : Array.isArray(rawLocs) ? rawLocs : [];
      const opts = locList.length > 0
        ? locList.map((loc: any) => ({ value: String(loc.id), label: `${loc.name || loc.code} (${loc.code || loc.id})` }))
        : [{ value: 'loc_delhi_wh', label: 'Delhi Central Warehouse (WH-DEL-01)' }];
      setLocationsOptions(opts);
      if (!receiveLocationId) {
        const matched = opts.find((o: any) => String(o.value) === String(defaultLocId));
        setReceiveLocationId(matched ? matched.value : opts[0].value);
      }
      return opts;
    } finally {
      setLoadingLocations(false);
    }
  };

  const requestMarkAsFullyReceived = () => {
    if (!isEdit || !id || actionLoading) return;
    void fetchReceiveLocations();
    setShowReceiveConfirm(true);
  };

  const handleMarkAsFullyReceived = async () => {
    if (!isEdit || !id || actionLoading) return;
    if (!receiveLocationId.trim()) {
      showToast('Please select a destination receiving location', 'warning');
      return;
    }
    setShowReceiveConfirm(false);
    setActionLoading(true);
    try {
      await receiveOrder(id, { location_id: receiveLocationId.trim() });
      await reloadPO();
      setIsDirty(false);
    } finally {
      setActionLoading(false);
    }
  };

  const handleAttachmentChange = async (urls: string[]) => {
    if (syncingAttachments) return;
    setSyncingAttachments(true);
    setIsDirty(true);
    try {
      const next = isEdit && id
        ? await syncEntityAttachmentUrls(ENTITY_TYPE_PURCHASE_ORDER, id, entityAttachments, urls)
        : await syncDraftAttachmentUrls(draftToken, entityAttachments, urls);
      setEntityAttachments(next);
      setAttachmentUrls(next.map((a) => a.file_url));
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to update attachments', 'error');
      const list = isEdit && id
        ? await listEntityAttachments(ENTITY_TYPE_PURCHASE_ORDER, id).catch(() => [])
        : await listDraftAttachments(draftToken).catch(() => []);
      setEntityAttachments(list);
      setAttachmentUrls(list.map((a) => a.file_url));
    } finally {
      setSyncingAttachments(false);
    }
  };

  const handleSave = async () => {
    if (!supplierId) {
      showToast('Please select a Supplier', 'warning');
      return;
    }
    if (items.length === 0) {
      showToast('Please add at least 1 line item to the Purchase Order', 'warning');
      return;
    }
    try {
      const payload = {
        purchase_order_number: purchaseOrderNumber,
        series_id: !isEdit && documentSeries.selectedSeriesId ? documentSeries.selectedSeriesId : undefined,
        series_code: !isEdit && documentSeries.selectedSeries?.series_code ? documentSeries.selectedSeries.series_code : undefined,
        business_code: businessCode || undefined,
        company_id: 1,
        branch_id: 1,
        supplier_id: supplierId,
        supplier_name: supplierName,
        status,
        notes,
        currency: 'INR',
        total_amount: grandTotal,
        order_date: orderDate || undefined,
        expected_receipt_date: expectedReceiptDate || undefined,
        items: items.map((it) => {
          const packQty = Number(it.pack_qty || 0);
          const size = Number(it.packaging_size || 1) > 0 ? Number(it.packaging_size || 1) : 1;
          const unitCost = Number(it.unit_cost || 0);
          const numId = Number(it.variant_id);
          const isNumeric = !isNaN(numId) && numId > 0;
          const variantUuid = String((it as any).variant_uuid || it.variant_id || '');
          const productUuid = String((it as any).product_uuid || it.product_id || '');
          return {
            variant_id: isNumeric ? numId : undefined,
            variant_uuid: variantUuid || undefined,
            product_id: !isNaN(Number(it.product_id)) && Number(it.product_id) > 0 ? Number(it.product_id) : undefined,
            product_uuid: productUuid || undefined,
            sku_code: it.sku_code,
            variant_name: it.variant_name,
            ordered_quantity: packQty * size,
            unit_cost: unitCost,
            remarks: it.remarks,
            batch_code: it.batch_code || undefined,
            line_total: packQty * unitCost,
            metadata: {
              packaging: { name: it.packaging_name || DEFAULT_PACKING.name, size },
              pack_qty: packQty,
              batch_code: it.batch_code || undefined,
            },
          };
        }),
      };

      let savedId = id;
      if (isEdit && id) {
        await updateOrder(id, payload);
      } else {
        const res = await createOrder(payload);
        savedId = String(res?.id || 'new');
        if (savedId && savedId !== 'new' && (entityAttachments.length > 0 || attachmentUrls.length > 0)) {
          await bindDraftAttachments(draftToken, ENTITY_TYPE_PURCHASE_ORDER, savedId).catch(() => {});
        }
      }
      setIsDirty(false);
      navigate(`/purchase-orders${withListRefreshSearch(window.location.search, { highlightedId: savedId })}`);
    } catch {
      // Toasts already handled by usePurchaseOrders
    }
  };

  useFormKeyboardShortcuts({
    onSave: () => { void handleSave(); },
    onCancel: handleCancel,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void handleSave();
  };

  return {
    id,
    navigate,
    location,
    isEditRoute,
    isNew,
    isViewMode,
    isEdit,
    viewMode,
    setViewMode,
    purchaseOrderNumber,
    setPurchaseOrderNumber,
    businessCode,
    setBusinessCode,
    supplierId,
    supplierName,
    status,
    setStatus,
    orderDate,
    setOrderDate,
    expectedReceiptDate,
    setExpectedReceiptDate,
    notes,
    setNotes,
    items,
    setItems,
    qtyInputRef,
    costInputRef,
    remarksInputRef,
    draftVariantId,
    draftQty,
    setDraftQty,
    draftCost,
    setDraftCost,
    draftRemarks,
    setDraftRemarks,
    draftPackaging,
    setDraftPackaging,
    packingsList,
    packingsByVariant,
    variants,
    loadVariants,
    isLocked,
    loading,
    isDirty,
    setIsDirty,
    actionLoading,
    showCloseConfirm,
    setShowCloseConfirm,
    showDiscardConfirm,
    setShowDiscardConfirm,
    showReceiveConfirm,
    setShowReceiveConfirm,
    receiveLocationId,
    setReceiveLocationId,
    locationsOptions,
    loadingLocations,
    attachmentUrls,
    syncingAttachments,
    selectedItemForDetails,
    setSelectedItemForDetails,
    grandTotal,
    generatePONumber,
    handleSupplierSelect,
    handleCreateSupplierInGeeksmanTab,
    handleDraftVariantChange,
    handleAddDraftItem,
    handleMobileAddItem,
    handleMobileItemChange,
    handlePackagingSelect,
    handleItemBatchChange,
    handleItemFieldChange,
    handleEditItem,
    handleRemoveItem,
    handleCancel,
    performNavigateBack,
    handleApprove,
    handleClosePO,
    requestClosePO,
    requestMarkAsFullyReceived,
    handleMarkAsFullyReceived,
    handleAttachmentChange,
    handleSubmit,
    documentSeries,
  };
}
