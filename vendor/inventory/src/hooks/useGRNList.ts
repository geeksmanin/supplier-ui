import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiClient, createApiClient, SelectOption, useToast, useRefreshOnVisible, useMediaQuery, fetchAllPaginated } from '@geeksman/core-ui';
import { fetchLocationsList } from '@geeksman/locations';
import { fetchCatalogueVariants, fetchCatalogueVariantById, fetchCatalogueProductById } from '@geeksman/catalogue';
import { useContacts } from '@geeksman/contacts';
import { usePurchaseOrders } from '@geeksman/purchase';
import {
  buildGRNItemPackagingMetadata,
  formatNullableString,
  formatNullableTime,
} from '../components/GRNListTypes';
import {
  bindDraftAttachments,
  createDraftToken,
  ENTITY_TYPE_GRN,
  listDraftAttachments,
  listEntityAttachments,
  syncDraftAttachmentUrls,
  syncEntityAttachmentUrls,
  type EntityAttachment
} from '../utils/entityAttachments';
import {
  GRN_STATUS_DRAFT, GRN_STATUS_PENDING_APPROVAL, GRN_STATUS_COMPLETED, GRN_STATUS_CANCELLED,
  QC_TYPE_PASS, QC_TYPE_FAIL, SOURCE_ENTITY_TYPE_PURCHASE_ORDER, SOURCE_ENTITY_TYPE_TRANSFER_NOTE,
  BATCH_ENTITY_TYPE_VARIANT, formatNullableInt, defaultHeaderForm, defaultItemForm, UNIT_PACKING_KEY,
  type GRNStatus, type QCType, type SourceEntityType, type SourceMode, type WizardStep, type SidebarMode,
  type NullableString, type NullableInt, type SourceDocument, type GRNItem, type GRN,
  type CatalogueVariant, type BatchOption, type HeaderFormData, type ItemFormData,
  type VariantPacking, type VariantDetailResponse, type ProductDetailResponse,
} from '../components/GRNList.types';

const invClient = createApiClient({ suffix: '/inventory' });
const batchClient = createApiClient({ suffix: '/batch' });
const fetchGrnsPage = (params: Record<string, any>) => invClient.get('/grns', { params });

export const useGRNList = () => {
  const { fetchContacts, createContact } = useContacts({ autoFetch: false });
  const { fetchPurchaseOrders } = usePurchaseOrders();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchValFromUrl = searchParams.get('search') || '';
  const refreshTrigger = searchParams.get('r') || '';
  const highlightedId = searchParams.get('highlightedId');

  const [data, setData] = useState<GRN[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchVal, setSearchVal] = useState(searchValFromUrl);
  const [completingId, setCompletingId] = useState<number | null>(null);

  useEffect(() => {
    setSearchVal(searchValFromUrl);
  }, [searchValFromUrl]);

  const [locations, setLocations] = useState<SelectOption[]>([]);
  const [variantsList, setVariantsList] = useState<CatalogueVariant[]>([]);
  const [batchesByVariant, setBatchesByVariant] = useState<Record<string, BatchOption[]>>({});
  const [packingsByVariant, setPackingsByVariant] = useState<Record<string, VariantPacking[]>>({});

  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [showSidebar, setShowSidebar] = useState(false);
  const [sidebarMode, setSidebarMode] = useState<SidebarMode>('create');
  const [, setWizardStep] = useState<WizardStep>(1);
  const [activeGrn, setActiveGrn] = useState<GRN | null>(null);
  const [saving, setSaving] = useState(false);

  const [headerForm, setHeaderForm] = useState<HeaderFormData>(defaultHeaderForm());
  const [itemForm, setItemForm] = useState<ItemFormData>(defaultItemForm([], []));
  const [entityAttachments, setEntityAttachments] = useState<EntityAttachment[]>([]);
  const [attachmentUrls, setAttachmentUrls] = useState<string[]>([]);
  const [syncingAttachments, setSyncingAttachments] = useState(false);
  const [createDraftTokenValue, setCreateDraftTokenValue] = useState(createDraftToken);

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
  const [purchaseOrders, setPurchaseOrders] = useState<any[]>([]);

  const fetchSuppliers = async () => {
    try {
      const list = await fetchContacts({ contact_type: 'SUPPLIER', limit: 1000 });
      setSuppliers(list);
    } catch (err) {
      console.error('Failed to load suppliers', err);
    }
  };

  const fetchSelectablePurchaseOrders = async () => {
    try {
      const poList = await fetchPurchaseOrders({ limit: 100, selectable: true } as any);
      setPurchaseOrders(Array.isArray(poList) ? poList : []);
    } catch (err) {
      console.error('Failed to load purchase orders', err);
    }
  };

  const handleCreateSupplier = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!newSupplierName.trim()) {
      showToast('Supplier Name is required', 'error');
      return;
    }
    const codeVal = newSupplierCode.trim() || 'SUPP-' + Math.random().toString(36).substring(2, 7).toUpperCase();
    
    setCreatingSupplier(true);
    try {
      const payload = {
        contact: {
          code: codeVal,
          display_name: newSupplierName.trim(),
          phone: newSupplierPhone.trim() || undefined,
          mobile: newSupplierPhone.trim() || undefined,
          email: newSupplierEmail.trim() || undefined,
          contact_type: 'SUPPLIER',
          status: 'ACTIVE'
        }
      };
      const newSupp = await createContact(payload as any);
      if (newSupp) {
        showToast('Supplier created successfully', 'success');
        await fetchSuppliers();
        setHeaderForm(prev => ({
          ...prev,
          supplier_name: newSupp.display_name || newSupplierName.trim(),
          supplier_id: String(newSupp.id)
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

  const fetchLocations = async (): Promise<SelectOption[]> => {
    try {
      const raw = await fetchLocationsList({ limit: 1000 });
      if (raw.length > 0) {
        const list: SelectOption[] = raw.map((l: { id: string; name: string; code: string }) => ({
          value: String(l.id),
          label: `${l.name || l.code} (${l.code || l.id})`
        }));
        setLocations(list);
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
    return fallbackList;
  };

  const fetchVariants = async (search?: string) => {
    try {
      const res = await fetchCatalogueVariants({ search: search || undefined, limit: 100 });
      if ((res as any).data?.data) {
        const list = Array.isArray((res as any).data.data) ? (res as any).data.data : [(res as any).data.data];
        setVariantsList(list);
        return list as CatalogueVariant[];
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to load catalogue variants', 'error');
    }
    return [] as CatalogueVariant[];
  };

  const fetchBatchesForVariant = async (variantId: string, force = false) => {
    const key = String(variantId);
    if (!force && batchesByVariant[key]) return batchesByVariant[key];

    try {
      const res = await batchClient.get('/batchs', {
        params: {
          page: 1,
          limit: 100,
          entity_type: BATCH_ENTITY_TYPE_VARIANT,
          entity_id: key
        }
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
      const res = await fetchCatalogueVariantById(variantId);
      const detail = (res?.data || null) as VariantDetailResponse | null;
      let packings = sanitizePackings(detail?.packings);

      if (packings.length === 0 && detail?.product_id) {
        const productRes = await fetchCatalogueProductById(String(detail.product_id));
        const productDetail = (productRes?.data || null) as ProductDetailResponse | null;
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

  const fetchGrnById = async (grnId: number): Promise<GRN | null> => {
    try {
      const res = await invClient.get(`/grns/${grnId}`);
      return res.data?.data ?? null;
    } catch (err) {
      console.error(err);
      showToast('Failed to load GRN details', 'error');
      return null;
    }
  };

  const prefetchBatchesForItems = async (items: GRNItem[]) => {
    const variantIds = [...new Set(items.map(item => item.variant_id).filter(Boolean))];
    await Promise.all(variantIds.map(variantId => fetchBatchesForVariant(variantId)));
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/inventory/grns', {
        params: {
          page: currentPage,
          limit: pageSize,
          search: searchVal
        }
      });

      if (res.data?.data) {
        const result = Array.isArray(res.data.data) ? res.data.data : [res.data.data];
        setData(result);
        setTotal((res.data.pagination_data?.total_results || res.data.pagination?.total_results) || result.length);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to load GRNs', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
    fetchSuppliers();
    fetchSelectablePurchaseOrders();
  }, []);

  useEffect(() => {
    fetchData();
  }, [currentPage, pageSize, searchVal, refreshTrigger, highlightedId]);

  useRefreshOnVisible(() => {
    fetchData();
  });

  useEffect(() => {
    if (highlightedId && data.length > 0) {
      const element = document.getElementById(`row-${highlightedId}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.classList.add('row-flash-highlight');
        const timer = setTimeout(() => {
          element.classList.remove('row-flash-highlight');
          setSearchParams(prev => {
            const next = new URLSearchParams(prev);
            next.delete('highlightedId');
            return next;
          }, { replace: true });
        }, 2000);
        return () => clearTimeout(timer);
      }
    }
  }, [highlightedId, data, setSearchParams]);

  const handleCreateHeader = async (e: React.FormEvent) => {
    e.preventDefault();
    if (headerForm.source_mode === 'supplier' && !headerForm.supplier_name.trim()) {
      showToast('Supplier Name is required', 'error');
      return;
    }
    if (headerForm.source_mode === 'document') {
      const isPO = headerForm.source_document.entity_type === SOURCE_ENTITY_TYPE_PURCHASE_ORDER;
      if (isPO && !String(headerForm.source_document.entity_id || '').trim()) {
        showToast('Please select a Purchase Order', 'error');
        return;
      }
      if (!isPO && !headerForm.source_document.display_entity_id.trim()) {
        showToast('Document ID is required', 'error');
        return;
      }
    }

    setSaving(true);
    try {
      const createPayload: Record<string, unknown> = headerForm.source_mode === 'document'
        ? {
            source_document: {
              entity_id: headerForm.source_document.entity_id,
              entity_type: headerForm.source_document.entity_type,
              display_entity_id: headerForm.source_document.display_entity_id
            }
          }
        : { supplier_name: headerForm.supplier_name.trim() };

      if (headerForm.grn_number.trim()) {
        createPayload.grn_number = headerForm.grn_number.trim();
      }

      const createRes = await invClient.post('/grns', createPayload);
      const grnId = createRes.data?.data?.id;
      if (!grnId) {
        throw new Error('GRN created but no ID returned');
      }

      const fullGrn = await fetchGrnById(grnId);
      if (!fullGrn) {
        throw new Error('GRN created but details could not be loaded');
      }

      if (entityAttachments.length > 0 || attachmentUrls.length > 0) {
        try {
          await bindDraftAttachments(createDraftTokenValue, ENTITY_TYPE_GRN, grnId);
        } catch (bindErr) {
          console.error(bindErr);
          showToast(
            'GRN saved, but attachments failed to link. Re-open the GRN to attach again.',
            'error'
          );
        }
      }

      const variants = variantsList.length > 0 ? variantsList : await fetchVariants();
      const form = defaultItemForm(variants, locations);
      if (fullGrn.items?.length) {
        await prefetchBatchesForItems(fullGrn.items);
      } else if (form.variant_id) {
        await fetchBatchesForVariant(form.variant_id);
      }
      setCreateDraftTokenValue(createDraftToken());
      fetchData();
    } catch (err: any) {
      console.error(err);
      showToast(err.message || 'Failed to create GRN', 'error');
    } finally {
      setSaving(false);
    }
  };

  const openCreateFlow = () => {
    navigate(`/inventory-grn/new${window.location.search || ''}`);
  };

  const openGrnDetail = async (grn: GRN) => {
    if (isDesktop) {
      navigate(`/inventory-grn/${grn.id}${window.location.search || ''}`);
      return;
    }
    setSidebarMode('detail');
    setWizardStep(2);
    setShowSidebar(true);
    setActiveGrn(grn);

    const [resolvedVariants, resolvedLocations] = await Promise.all([
      variantsList.length > 0 ? Promise.resolve(variantsList) : fetchVariants(),
      locations.length > 0 ? Promise.resolve(locations) : fetchLocations()
    ]);

    const details = await fetchGrnById(grn.id);
    if (details) {
      if (details.items?.length) {
        await prefetchBatchesForItems(details.items);
      }
      setActiveGrn(details);
      const form = defaultItemForm(resolvedVariants, resolvedLocations);
      setItemForm(form);
      try {
        const attachments = await listEntityAttachments(ENTITY_TYPE_GRN, grn.id);
        setEntityAttachments(attachments);
        setAttachmentUrls(attachments.map((a) => a.file_url));
      } catch {
        setEntityAttachments([]);
        setAttachmentUrls([]);
      }
    }
  };

  const closeSidebar = () => {
    setShowSidebar(false);
    setActiveGrn(null);
    setEntityAttachments([]);
    setAttachmentUrls([]);
  };

  const handleAttachmentChange = async (urls: string[]) => {
    if (syncingAttachments) return;
    const isLocked = activeGrn?.status === GRN_STATUS_COMPLETED || activeGrn?.status === GRN_STATUS_CANCELLED;
    if (sidebarMode === 'detail' && isLocked) return;

    setAttachmentUrls(urls);
    setSyncingAttachments(true);
    try {
      if (sidebarMode === 'create') {
        const next = await syncDraftAttachmentUrls(createDraftTokenValue, entityAttachments, urls);
        setEntityAttachments(next);
        setAttachmentUrls(next.map((a) => a.file_url));
      } else if (activeGrn) {
        const next = await syncEntityAttachmentUrls(
          ENTITY_TYPE_GRN,
          activeGrn.id,
          entityAttachments,
          urls
        );
        setEntityAttachments(next);
        setAttachmentUrls(next.map((a) => a.file_url));
        showToast('Attachments updated', 'success');
      }
    } catch (err: any) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to update attachments', 'error');
      try {
        if (sidebarMode === 'create') {
          const list = await listDraftAttachments(createDraftTokenValue);
          setEntityAttachments(list);
          setAttachmentUrls(list.map((a) => a.file_url));
        } else if (activeGrn) {
          const list = await listEntityAttachments(ENTITY_TYPE_GRN, activeGrn.id);
          setEntityAttachments(list);
          setAttachmentUrls(list.map((a) => a.file_url));
        }
      } catch {
        // ignore reload fallback failure
      }
    } finally {
      setSyncingAttachments(false);
    }
  };

  const onExportAll = async () => fetchAllPaginated(async (page, limit) => {
    const res = await fetchGrnsPage({ page, limit, search: searchVal });
    const raw = res.data?.data;
    const items = raw ? (Array.isArray(raw) ? raw : [raw]) : [];
    const totalCount = res.data?.pagination_data?.total_results ?? res.data?.pagination?.total_results;
    return { items, total: totalCount };
  });

  return {
    data, total, loading, currentPage, setCurrentPage, pageSize, setPageSize, searchVal, setSearchVal,
    fetchData, onExportAll, openCreateFlow, openGrnDetail, completingId,
    showSidebar, closeSidebar, sidebarMode, handleCreateHeader, headerForm, setHeaderForm,
    showNewSupplierForm, setShowNewSupplierForm, suppliers, asyncSupplierConfig, asyncSuppliersMap,
    newSupplierName, setNewSupplierName, newSupplierCode, setNewSupplierCode,
    newSupplierPhone, setNewSupplierPhone, newSupplierEmail, setNewSupplierEmail,
    handleCreateSupplier, creatingSupplier, saving, purchaseOrders,
    attachmentUrls, handleAttachmentChange, syncingAttachments,
    GRN_STATUS_DRAFT, GRN_STATUS_COMPLETED, SOURCE_ENTITY_TYPE_PURCHASE_ORDER,
  };
};
