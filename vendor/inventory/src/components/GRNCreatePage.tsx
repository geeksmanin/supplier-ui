import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  apiClient,
  useToast,
  ConfirmModal,
  useMediaQuery,
  useFormDraft
} from '@geeksman/core-ui';
import { createGRNRecord } from '../hooks/useGRNItems';
import { GRNCreatePageDesktop } from './GRNCreatePage.desktop';
import { GRNCreatePageMobile } from './GRNCreatePage.mobile';
import { GrnFastFormPageDesktop } from './GrnFastFormPage.desktop';
import {
  HeaderFormData,
  PurchaseOrderOption,
  GRNCreateSubProps
} from './GRNCreatePage.types';
import {
  ENTITY_TYPE_GRN,
  bindDraftAttachments,
  createDraftToken,
  listDraftAttachments,
  syncDraftAttachmentUrls,
  type EntityAttachment
} from '../utils/entityAttachments';

const defaultHeaderForm = (): HeaderFormData => ({
  grn_number: '',
  source_mode: 'document',
  source_document: {
    entity_type: 'purchase_order',
    entity_id: '',
    display_entity_id: ''
  },
  supplier_name: '',
  supplier_id: '',
  vehicle_number: '',
  transporter_name: '',
  challan_number: '',
  challan_date: '',
  remarks: ''
});

export interface GRNCreateClassicPageProps {
  onSwitchToFast?: () => void;
}

export const GRNCreateClassicPage: React.FC<GRNCreateClassicPageProps> = ({ onSwitchToFast }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const listSearch = location.search || '';

  const [headerForm, setHeaderForm] = useState<HeaderFormData>(defaultHeaderForm());
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const [draftToken] = useState(createDraftToken);
  const [entityAttachments, setEntityAttachments] = useState<EntityAttachment[]>([]);
  const [attachmentUrls, setAttachmentUrls] = useState<string[]>([]);
  const [syncingAttachments, setSyncingAttachments] = useState(false);

  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrderOption[]>([]);
  const [loadingPOs, setLoadingPOs] = useState(false);
  const [selectedPO, setSelectedPO] = useState<PurchaseOrderOption | null>(null);

  // Quick Inline Supplier Creation State
  const [showNewSupplierForm, setShowNewSupplierForm] = useState(false);
  const [newSupplierName, setNewSupplierName] = useState('');
  const [newSupplierCode, setNewSupplierCode] = useState('');
  const [newSupplierPhone, setNewSupplierPhone] = useState('');
  const [newSupplierEmail, setNewSupplierEmail] = useState('');
  const [creatingSupplier, setCreatingSupplier] = useState(false);

  // Form Draft Integration
  const { hasDraft, draftTime, handleRestoreDraft, handleDismissDraft, handleClearDraft } = useFormDraft<HeaderFormData>({
    formKey: 'inventory-grn-new',
    formData: headerForm,
    isEdit: false,
    onRestore: (draft) => {
      setHeaderForm(draft as HeaderFormData);
      setIsDirty(true);
      showToast('Draft restored successfully', 'info');
    }
  });

  const updateField = <K extends keyof HeaderFormData>(field: K, value: HeaderFormData[K]) => {
    setIsDirty(true);
    setHeaderForm((prev) => ({ ...prev, [field]: value }));
  };

  // Fetch approved purchase orders
  const loadPurchaseOrders = async () => {
    setLoadingPOs(true);
    try {
      const res = await apiClient.get('/purchaseorder/purchaseorders', {
        params: { limit: 100, selectable: true }
      });
      const list = res?.data?.data || [];
      setPurchaseOrders(list);
      return list;
    } catch (err) {
      console.error('Failed to load purchase orders:', err);
      return [];
    } finally {
      setLoadingPOs(false);
    }
  };

  const handleRefreshPOs = async () => {
    setLoadingPOs(true);
    try {
      const res = await apiClient.get('/purchaseorder/purchaseorders', {
        params: { limit: 100, selectable: true }
      });
      const list = res?.data?.data || [];
      setPurchaseOrders(list);
      showToast(`Refreshed ${list.length} purchase orders`, 'success');
    } catch (err) {
      console.error('Failed to refresh purchase orders:', err);
      showToast('Failed to refresh purchase orders', 'error');
    } finally {
      setLoadingPOs(false);
    }
  };

  // Fetch Suppliers
  const loadSuppliers = async () => {
    try {
      const res = await apiClient.get('/contacts/vendors', { params: { limit: 1000 } });
      setSuppliers(res.data?.data || res.data || []);
    } catch (err) {
      console.error('Failed to load suppliers:', err);
    }
  };

  // Hydrate from URL query parameters (e.g. ?po_id=)
  useEffect(() => {
    const initData = async () => {
      const [pos] = await Promise.all([
        loadPurchaseOrders(),
        loadSuppliers()
      ]);

      const params = new URLSearchParams(location.search);
      const poParam = params.get('po_id');
      const sourceNumberParam = params.get('source_number');
      const supplierIdParam = params.get('supplier_id');

      if (poParam) {
        setHeaderForm((prev) => ({
          ...prev,
          supplier_id: supplierIdParam || prev.supplier_id,
          source_document: {
            ...prev.source_document,
            entity_id: poParam,
            display_entity_id: sourceNumberParam || prev.source_document.display_entity_id || `PO #${poParam}`
          }
        }));

        let matchedPO = pos.find((p: any) => String(p.id) === String(poParam));
        if (!matchedPO) {
          try {
            const poRes = await apiClient.get(`/purchaseorder/purchaseorders/${poParam}`);
            matchedPO = poRes?.data?.data;
          } catch (e) {
            console.error('Failed to fetch PO by ID:', e);
          }
        }
        if (matchedPO) {
          setSelectedPO(matchedPO);
          setHeaderForm((prev) => ({
            ...prev,
            supplier_name: matchedPO.supplier_name || prev.supplier_name,
            supplier_id: matchedPO.supplier_id ? String(matchedPO.supplier_id) : prev.supplier_id,
            source_document: {
              ...prev.source_document,
              entity_id: String(matchedPO.id),
              display_entity_id: matchedPO.purchase_order_number || `PO #${matchedPO.id}`
            }
          }));
        }
      }
    };

    initData();
  }, [location.search]);

  // Sync selected PO when source_document.entity_id changes
  useEffect(() => {
    const poId = headerForm.source_document.entity_id;
    if (!poId || purchaseOrders.length === 0) {
      if (!poId) setSelectedPO(null);
      return;
    }
    const matched = purchaseOrders.find((p) => String(p.id) === String(poId));
    if (matched) {
      setSelectedPO(matched);
      if (!headerForm.supplier_name && matched.supplier_name) {
        setHeaderForm((prev) => ({
          ...prev,
          supplier_name: matched.supplier_name || '',
          supplier_id: matched.supplier_id ? String(matched.supplier_id) : prev.supplier_id
        }));
      }
    }
  }, [headerForm.source_document.entity_id, purchaseOrders]);

  // Window beforeunload safeguard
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

  const handlePOSelect = (poId: string | string[]) => {
    const selected = Array.isArray(poId) ? poId[0] : poId;
    if (!selected) {
      setSelectedPO(null);
      updateField('source_document', {
        ...headerForm.source_document,
        entity_id: '',
        display_entity_id: ''
      });
      return;
    }

    const matched = purchaseOrders.find((p) => String(p.id) === String(selected));
    if (matched) {
      setSelectedPO(matched);
      setIsDirty(true);
      setHeaderForm((prev) => ({
        ...prev,
        supplier_name: matched.supplier_name || prev.supplier_name,
        supplier_id: matched.supplier_id ? String(matched.supplier_id) : prev.supplier_id,
        source_document: {
          ...prev.source_document,
          entity_id: String(matched.id),
          display_entity_id: matched.purchase_order_number || `PO #${matched.id}`
        }
      }));
    }
  };

  const goToList = () => navigate(`/inventory-grn${listSearch}`);

  const handleCancel = () => {
    if (isDirty) {
      setShowExitConfirm(true);
      return;
    }
    goToList();
  };

  const handleClearForm = () => {
    setHeaderForm(defaultHeaderForm());
    setSelectedPO(null);
    setAttachmentUrls([]);
    handleClearDraft();
    setIsDirty(false);
    showToast('Form cleared', 'info');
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
      const res = await apiClient.post('/contacts/vendors', payload);
      const newSupp = res.data?.data || res.data;
      if (newSupp) {
        showToast('Supplier created successfully', 'success');
        await loadSuppliers();
        updateField('supplier_name', newSupp.display_name || newSupplierName.trim());
        updateField('supplier_id', String(newSupp.id));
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

  const handleAttachmentChange = async (urls: string[]) => {
    if (syncingAttachments) return;
    setSyncingAttachments(true);
    setIsDirty(true);
    try {
      const next = await syncDraftAttachmentUrls(draftToken, entityAttachments, urls);
      setEntityAttachments(next);
      setAttachmentUrls(next.map((a) => a.file_url));
    } catch (err: any) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to update attachments', 'error');
      try {
        const list = await listDraftAttachments(draftToken);
        setEntityAttachments(list);
        setAttachmentUrls(list.map((a) => a.file_url));
      } catch (reloadErr) {
        console.error(reloadErr);
      }
    } finally {
      setSyncingAttachments(false);
    }
  };

  const handleSave = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (headerForm.source_mode === 'supplier' && !headerForm.supplier_name.trim()) {
      showToast('Supplier Name is required', 'error');
      return;
    }
    if (headerForm.source_mode === 'document') {
      const isPO = headerForm.source_document.entity_type === 'purchase_order';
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
      const createPayload: Record<string, unknown> = {};

      if (headerForm.source_mode === 'document') {
        const displayId = headerForm.source_document.display_entity_id.trim();
        createPayload.source_document = {
          entity_id: headerForm.source_document.entity_id || displayId,
          entity_type: headerForm.source_document.entity_type,
          display_entity_id: displayId
        };
      }

      if (headerForm.supplier_name.trim()) {
        createPayload.supplier_name = headerForm.supplier_name.trim();
      }
      if (headerForm.supplier_id) {
        createPayload.supplier_id = Number(headerForm.supplier_id);
      }
      if (headerForm.grn_number.trim()) {
        createPayload.grn_number = headerForm.grn_number.trim();
      }

      const createRes = await createGRNRecord(createPayload);
      const grnId = createRes.data?.data?.id;
      if (!grnId) throw new Error('GRN created but no ID returned');

      if (entityAttachments.length > 0 || attachmentUrls.length > 0) {
        try {
          await bindDraftAttachments(draftToken, ENTITY_TYPE_GRN, grnId);
        } catch (bindErr: any) {
          console.error(bindErr);
          showToast(
            bindErr.response?.data?.message ||
              'GRN saved, but attachments failed to link. You can re-upload inside the GRN inspection view.',
            'error'
          );
        }
      }

      handleClearDraft();
      setIsDirty(false);
      showToast('GRN created successfully! Proceed with item inspection.', 'success');
      navigate(`/inventory-grn/${grnId}${listSearch}`, { replace: true });
    } catch (err: any) {
      console.error(err);
      showToast(err.response?.data?.message || err.message || 'Failed to create GRN', 'error');
    } finally {
      setSaving(false);
    }
  };

  const subProps: GRNCreateSubProps = {
    headerForm,
    setHeaderForm,
    updateField,
    saving,
    handleSave,
    handleCancel,
    handleClearForm,
    hasDraft,
    draftTime,
    handleRestoreDraft,
    handleDismissDraft: handleClearDraft,
    purchaseOrders,
    loadingPOs,
    handleRefreshPOs,
    selectedPO,
    handlePOSelect,
    suppliers,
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
    creatingSupplier,
    handleCreateSupplier,
    attachmentUrls,
    handleAttachmentChange,
    syncingAttachments,
    onSwitchToFast
  };

  return (
    <>
      {isDesktop ? (
        <GRNCreatePageDesktop {...subProps} />
      ) : (
        <GRNCreatePageMobile {...subProps} />
      )}

      {/* Discard Confirmation Modal */}
      <ConfirmModal
        isOpen={showExitConfirm}
        title="Discard Unsaved GRN?"
        message="You have unsaved changes in this Goods Receipt form. Leaving now will discard unsubmitted entries unless auto-saved to drafts."
        confirmText="Discard & Exit"
        cancelText="Stay on Form"
        onConfirm={() => {
          setShowExitConfirm(false);
          setIsDirty(false);
          goToList();
        }}
        onCancel={() => setShowExitConfirm(false)}
      />
    </>
  );
};

export const GRNCreatePage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const location = useLocation();

  const [viewMode, setViewMode] = useState<'fast' | 'classic'>(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('mode') === 'classic') return 'classic';
    return 'fast';
  });

  if (isDesktop && viewMode === 'fast') {
    return (
      <GrnFastFormPageDesktop
        onSwitchToClassic={() => setViewMode('classic')}
      />
    );
  }

  return (
    <GRNCreateClassicPage
      onSwitchToFast={() => setViewMode('fast')}
    />
  );
};
