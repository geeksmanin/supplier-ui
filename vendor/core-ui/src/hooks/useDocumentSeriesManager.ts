import { useState, useEffect, useCallback, useMemo } from 'react';
import { useToast } from '../components/Toast/Toast';
import { CoreLocationItem, fetchLocationsList } from '../services/locationService';
import {
  DocumentSeries,
  DocumentType,
  DocumentTypeMeta,
  SeriesDomain,
  CreateSeriesPayload,
  UpdateSeriesPayload,
  fetchDocumentSeriesTypes,
  fetchDocumentSeriesList,
  createDocumentSeries,
  updateDocumentSeries,
  deleteDocumentSeries,
  setDefaultDocumentSeries,
  formatSeriesPreview,
} from '../services/documentSeriesService';
import { dispatchDocumentSeriesUpdated } from './useDocumentSeries';

export interface SeriesFormState {
  document_type: DocumentType;
  business_code: string;
  series_code: string;
  name: string;
  prefix: string;
  separator: string;
  padding_digits: number;
  start_number: number;
  next_number: number;
  is_default: boolean;
  is_active: boolean;
  allow_manual_override: boolean;
}

const DEFAULT_FORM_STATE: SeriesFormState = {
  document_type: 'SALES_INVOICE',
  business_code: '*',
  series_code: '',
  name: '',
  prefix: 'INV',
  separator: '',
  padding_digits: 5,
  start_number: 1,
  next_number: 1,
  is_default: false,
  is_active: true,
  allow_manual_override: false,
};

export interface UseDocumentSeriesManagerOptions {
  domain?: SeriesDomain;
  initialDocumentType?: DocumentType;
}

export function useDocumentSeriesManager(options: UseDocumentSeriesManagerOptions = {}) {
  const { domain, initialDocumentType } = options;
  const { showToast } = useToast();

  const [documentTypes, setDocumentTypes] = useState<DocumentTypeMeta[]>([]);
  const [selectedDocType, setSelectedDocType] = useState<DocumentType | 'ALL'>(
    initialDocumentType || 'ALL'
  );
  const [branchFilter, setBranchFilter] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [locations, setLocations] = useState<CoreLocationItem[]>([]);
  const [seriesList, setSeriesList] = useState<DocumentSeries[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingSeries, setEditingSeries] = useState<DocumentSeries | null>(null);
  const [formState, setFormState] = useState<SeriesFormState>(DEFAULT_FORM_STATE);
  const [deleteTarget, setDeleteTarget] = useState<DocumentSeries | null>(null);

  const loadMetadataAndList = useCallback(async () => {
    setLoading(true);
    try {
      const [types, listRes, locs] = await Promise.all([
        fetchDocumentSeriesTypes(domain),
        fetchDocumentSeriesList({
          domain,
          document_type: selectedDocType !== 'ALL' ? selectedDocType : undefined,
          business_code: branchFilter !== 'ALL' ? branchFilter : undefined,
          include_all: branchFilter === 'ALL',
        }),
        fetchLocationsList({ limit: 500 }),
      ]);
      setDocumentTypes(types);
      setSeriesList(listRes.items || []);
      setLocations(locs || []);
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to load document series', 'error');
    } finally {
      setLoading(false);
    }
  }, [domain, selectedDocType, branchFilter, showToast]);

  useEffect(() => {
    void loadMetadataAndList();
  }, [loadMetadataAndList]);

  const branchOptions = useMemo(() => {
    const seen = new Set<string>();
    const opts: { value: string; label: string }[] = [
      { value: '*', label: 'All Branches (* Global)' },
    ];
    for (const loc of locations) {
      const code = (loc.business_code || loc.code || '').trim();
      if (!code || code === '*' || seen.has(code)) continue;
      seen.add(code);
      opts.push({ value: code, label: `${loc.name || code} (${code})` });
    }
    return opts;
  }, [locations]);

  const filteredSeries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return seriesList;
    return seriesList.filter(
      (s) =>
        s.series_code.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.prefix.toLowerCase().includes(q) ||
        s.document_type.toLowerCase().includes(q) ||
        s.next_preview.toLowerCase().includes(q)
    );
  }, [seriesList, searchTerm]);

  const docTypeLabels = useMemo(() => {
    const map: Record<string, string> = {};
    for (const t of documentTypes) {
      map[t.code] = t.label;
    }
    return map;
  }, [documentTypes]);

  const openCreateModal = useCallback(
    (docTypeOverride?: DocumentType) => {
      const defaultType =
        docTypeOverride ||
        (selectedDocType !== 'ALL' ? selectedDocType : documentTypes[0]?.code || 'SALES_INVOICE');
      const meta = documentTypes.find((t) => t.code === defaultType);
      setEditingSeries(null);
      setFormState({
        ...DEFAULT_FORM_STATE,
        document_type: defaultType,
        business_code: branchFilter !== 'ALL' ? branchFilter : '*',
        prefix: meta?.default_prefix || 'DOC',
        series_code: meta?.default_prefix || 'MAIN',
        name: meta ? `${meta.label} Default` : 'Primary Series',
      });
      setIsModalOpen(true);
    },
    [selectedDocType, documentTypes, branchFilter]
  );

  const openEditModal = useCallback((item: DocumentSeries) => {
    setEditingSeries(item);
    setFormState({
      document_type: item.document_type,
      business_code: item.business_code || '*',
      series_code: item.series_code,
      name: item.name,
      prefix: item.prefix,
      separator: item.separator || '',
      padding_digits: item.padding_digits,
      start_number: item.start_number,
      next_number: item.next_number,
      is_default: item.is_default,
      is_active: item.is_active,
      allow_manual_override: item.allow_manual_override,
    });
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingSeries(null);
  }, []);

  const updateFormField = useCallback(
    <K extends keyof SeriesFormState>(field: K, value: SeriesFormState[K]) => {
      setFormState((prev) => {
        const next = { ...prev, [field]: value };
        if (field === 'document_type' && !editingSeries) {
          const meta = documentTypes.find((t) => t.code === value);
          if (meta) {
            next.prefix = meta.default_prefix;
            if (!prev.series_code || documentTypes.some((m) => m.default_prefix === prev.series_code)) {
              next.series_code = meta.default_prefix;
            }
          }
        }
        return next;
      });
    },
    [editingSeries, documentTypes]
  );

  const formPreview = useMemo(
    () =>
      formatSeriesPreview(
        formState.prefix,
        formState.separator,
        formState.padding_digits,
        editingSeries ? formState.next_number : formState.next_number || formState.start_number
      ),
    [formState, editingSeries]
  );

  const handleSave = useCallback(async () => {
    if (!formState.name.trim()) {
      showToast('Series name is required', 'error');
      return;
    }
    if (!editingSeries && !formState.series_code.trim()) {
      showToast('Series code is required (e.g. A, B, GST, CASH)', 'error');
      return;
    }
    setSaving(true);
    try {
      if (editingSeries) {
        const payload: UpdateSeriesPayload = {
          name: formState.name.trim(),
          prefix: formState.prefix.trim(),
          separator: formState.separator,
          padding_digits: Number(formState.padding_digits) || 5,
          next_number: Number(formState.next_number) || 1,
          is_default: formState.is_default,
          is_active: formState.is_active,
          allow_manual_override: formState.allow_manual_override,
        };
        await updateDocumentSeries(editingSeries.id, payload);
        showToast('Document series updated', 'success');
      } else {
        const startNum = Math.max(1, Number(formState.start_number) || 1);
        const nextNum = Math.max(startNum, Number(formState.next_number) || startNum);
        const payload: CreateSeriesPayload = {
          document_type: formState.document_type,
          business_code: formState.business_code || '*',
          series_code: formState.series_code.trim().toUpperCase(),
          name: formState.name.trim(),
          prefix: formState.prefix.trim(),
          separator: formState.separator,
          padding_digits: Number(formState.padding_digits) || 5,
          start_number: startNum,
          next_number: nextNum,
          is_default: formState.is_default,
          is_active: formState.is_active,
          allow_manual_override: formState.allow_manual_override,
        };
        await createDocumentSeries(payload);
        showToast('Document series created', 'success');
      }
      dispatchDocumentSeriesUpdated(formState.document_type);
      setIsModalOpen(false);
      setEditingSeries(null);
      await loadMetadataAndList();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to save document series', 'error');
    } finally {
      setSaving(false);
    }
  }, [editingSeries, formState, loadMetadataAndList, showToast]);

  const handleSetDefault = useCallback(
    async (item: DocumentSeries) => {
      try {
        await setDefaultDocumentSeries(item.id);
        showToast(`${item.series_code} set as default for ${item.document_type}`, 'success');
        dispatchDocumentSeriesUpdated(item.document_type);
        await loadMetadataAndList();
      } catch (err: any) {
        showToast(err?.response?.data?.message || 'Failed to set default series', 'error');
      }
    },
    [loadMetadataAndList, showToast]
  );

  const confirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    try {
      await deleteDocumentSeries(deleteTarget.id);
      showToast(`Deleted series ${deleteTarget.series_code}`, 'success');
      dispatchDocumentSeriesUpdated(deleteTarget.document_type);
      setDeleteTarget(null);
      await loadMetadataAndList();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to delete series', 'error');
    }
  }, [deleteTarget, loadMetadataAndList, showToast]);

  return {
    domain,
    documentTypes,
    docTypeLabels,
    selectedDocType,
    setSelectedDocType,
    branchFilter,
    setBranchFilter,
    branchOptions,
    searchTerm,
    setSearchTerm,
    seriesList: filteredSeries,
    loading,
    saving,
    isModalOpen,
    editingSeries,
    formState,
    formPreview,
    openCreateModal,
    openEditModal,
    closeModal,
    updateFormField,
    handleSave,
    handleSetDefault,
    deleteTarget,
    setDeleteTarget,
    confirmDelete,
    refresh: loadMetadataAndList,
  };
}
