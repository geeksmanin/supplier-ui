import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { 
  useToast, 
  INDIAN_STATES_GST_OPTIONS,
  useFormDraft,
  useFormKeyboardShortcuts,
  ConfirmModal
} from '@geeksman/core-ui';
import { useContacts } from '../../../hooks/useContacts';
import { useOrganisations } from '../../../hooks/useOrganisations';
import { usePicklistMaster } from '../../../hooks/usePicklistMaster';
import { ContactFormData } from './contactForm.types';
import { useContactFormDraftSections } from './useContactFormDraftSections';
import {
  getWriteEndpoint,
  getInitialContactFormData,
  buildContactPayload,
  mapContactDetailsToFormData
} from './contactPayload.helper';

export * from './contactForm.types';

export function useContactFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const isEdit = !!id;

  const { getContact, createContact, updateContact, fetchContactTypes, validateCode } = useContacts();
  const { fetchOrganisations } = useOrganisations();
  const { fetchPicklist, createItem } = usePicklistMaster();

  // Determine role/type from URL query parameters or pathname
  const queryParams = new URLSearchParams(window.location.search || window.location.hash.split('?')[1] || '');
  const currentPath = window.location.pathname || window.location.hash || '';
  const isEmployeePath = currentPath.includes('/contacts/employees') || currentPath.includes('/contacts/staff');
  const roleParam = queryParams.get('role') || (isEmployeePath ? 'EMPLOYEE' : 'CUSTOMER');
  const role = roleParam.toUpperCase() as 'CUSTOMER' | 'SUPPLIER' | 'VENDOR' | 'EMPLOYEE';
  const label = role === 'CUSTOMER' ? 'Customer' : role === 'SUPPLIER' ? 'Supplier' : role === 'VENDOR' ? 'Vendor' : 'Staff';
  const isView = queryParams.get('view') === 'true';

  // Metadata
  const [organisations, setOrganisations] = useState<any[]>([]);
  const [contactTypes, setContactTypes] = useState<any[]>([]);
  const [documentTypes, setDocumentTypes] = useState<any[]>([]);
  const [addressTypes, setAddressTypes] = useState<any[]>([]);

  // Picklist options
  const [addressTypeOptions, setAddressTypeOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [documentTypeOptions, setDocumentTypeOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [stateOptions] = useState<Array<{ value: string; label: string }>>(INDIAN_STATES_GST_OPTIONS);

  // Form states
  const [formData, setFormData] = useState<ContactFormData>(() => getInitialContactFormData(role));
  const [loading, setLoading] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [codeExists, setCodeExists] = useState(false);
  const [autoGenerateCode, setAutoGenerateCode] = useState(!isEdit);
  const [showCancelConfirmModal, setShowCancelConfirmModal] = useState(false);

  // Fetch metadata on mount
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [orgsRes, cTypesRes, docTypesRes, addrTypesRes] = await Promise.all([
          fetchOrganisations({ page: 1, limit: 10 }),
          fetchContactTypes({ status: 'ACTIVE', limit: 100 }),
          fetchPicklist('/contacts/document-types', { status: 'ACTIVE', limit: 100 }),
          fetchPicklist('/contacts/address-types', { status: 'ACTIVE', limit: 100 })
        ]);
        setOrganisations(orgsRes.data || []);
        setContactTypes(cTypesRes || []);
        const docs = Array.isArray(docTypesRes) ? docTypesRes : (docTypesRes?.data || []);
        const addrs = Array.isArray(addrTypesRes) ? addrTypesRes : (addrTypesRes?.data || []);
        setDocumentTypes(docs);
        setAddressTypes(addrs);
        setAddressTypeOptions(addrs.map((at: any) => ({ value: at.name, label: at.name })));
        setDocumentTypeOptions(docs.map((dt: any) => ({ value: dt.name, label: dt.name })));
      } catch (err) {
        console.error('Failed to load metadata:', err);
      }
    };
    fetchMetadata();
  }, [fetchOrganisations, fetchContactTypes, fetchPicklist]);

  // Fetch contact details if editing
  useEffect(() => {
    if (!isEdit || !id) return;
    const fetchContact = async () => {
      setLoading(true);
      try {
        const c = await getContact(id);
        if (c) {
          setFormData(mapContactDetailsToFormData(c, role));
          setAutoGenerateCode(false);
        }
      } catch (err: any) {
        console.error('Failed to load contact:', err);
        showToast(err.response?.data?.error?.message || err.message || 'Failed to load contact details', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchContact();
  }, [id, isEdit, getContact, showToast, role]);

  // Validate Code
  useEffect(() => {
    if (!formData.code || autoGenerateCode) {
      setCodeExists(false);
      return;
    }
    const checkCode = async () => {
      try {
        const exists = await validateCode('customer', formData.code);
        setCodeExists(exists && !isEdit);
      } catch (err) {
        console.error(err);
      }
    };
    const timer = setTimeout(checkCode, 500);
    return () => clearTimeout(timer);
  }, [formData.code, autoGenerateCode, isEdit, validateCode]);

  // Dirty state warning
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty && !isView) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty, isView]);

  const handleAutoGenerateToggle = (checked: boolean) => {
    setAutoGenerateCode(checked);
    setFormData(prev => ({ ...prev, code: '' }));
  };

  const { hasDraft, draftRestored, draftTime, handleRestoreDraft, discardDraft, clearSavedDraft, discardAndCloseTab } = useFormDraft({
    formKey: `contact_draft_${role || 'CUSTOMER'}`,
    formData,
    isEdit,
    onRestore: (restoredData: any) => {
      setFormData(restoredData);
      showToast('Form draft restored successfully', 'info');
      setIsDirty(true);
    }
  });

  const handleChange = (fields: any) => {
    if (isView) return;
    setIsDirty(true);
    setFormData(prev => ({ ...prev, ...fields }));
  };

  const draftSections = useContactFormDraftSections({
    formData,
    stateOptions,
    addressTypeOptions,
    setAddressTypeOptions,
    documentTypeOptions,
    setDocumentTypeOptions,
    createItem,
    handleChange,
  });

  const handleClearForm = async () => {
    draftSections.resetSectionDrafts();
    setFormData(getInitialContactFormData(role));
    setAutoGenerateCode(!isEdit);
    await clearSavedDraft();
    setIsDirty(false);
    showToast('Form cleared and reset to defaults', 'success');
  };

  const executeCancel = () => {
    clearSavedDraft();
    setIsDirty(false);
    const returnUrl = `/contacts/${(role || 'customer').toLowerCase()}s`;
    if (discardAndCloseTab) {
      discardAndCloseTab({
        destination: returnUrl,
        navigateBack: () => navigate(returnUrl),
        path: location.pathname
      });
    } else {
      navigate(returnUrl);
    }
  };

  const handleCancel = () => {
    if (isDirty) {
      setShowCancelConfirmModal(true);
      return;
    }
    executeCancel();
  };

  const broadcastContactCreated = (savedId: string) => {
    try {
      const contactName = (formData.display_name || formData.legal_name || 'New Contact').trim();
      if (typeof BroadcastChannel !== 'undefined') {
        const channel = new BroadcastChannel('contacts_channel');
        channel.postMessage({
          type: 'CONTACT_CREATED',
          data: { id: savedId, name: contactName, display_name: contactName, company_name: formData.legal_name, role }
        });
        channel.close();
      }
      localStorage.setItem('last_created_contact', JSON.stringify({
        id: savedId,
        name: contactName,
        display_name: contactName,
        company_name: formData.legal_name,
        role,
        _timestamp: Date.now()
      }));
    } catch (e) {
      console.warn('Cross-tab broadcast error:', e);
    }
  };

  const handleSave = async () => {
    if (codeExists) {
      showToast('Cannot save: Code is already in use', 'error');
      return;
    }

    const missingDesignationRow = (formData.linked_organisations || []).find(
      (orgMap: { organisation_id?: string; designation?: string }) => orgMap?.organisation_id && !String(orgMap?.designation || '').trim()
    );
    if (missingDesignationRow) {
      showToast('Please select a Designation for all linked organisations', 'error');
      return;
    }

    try {
      setLoading(true);
      const activeType = (formData.contact_type || role || 'CUSTOMER').toUpperCase();
      const activeEndpoint = getWriteEndpoint(activeType);
      const contactPayload = buildContactPayload(formData, role, autoGenerateCode);

      let savedId = id;
      if (isEdit && id) {
        await updateContact(id, contactPayload, activeEndpoint);
        showToast(`${label} updated successfully`, 'success');
      } else {
        const resData = await createContact(activeEndpoint, contactPayload);
        savedId = resData?.id || resData?.data?.id || 'new';
        showToast(`${label} created successfully`, 'success');
        broadcastContactCreated(savedId);
      }
      clearSavedDraft();
      setIsDirty(false);
      navigate(`/contacts/${(role || 'customer').toLowerCase()}s?highlightedId=${savedId}`);
    } catch (err: any) {
      console.error(err);
      const errMsg = err.response?.data?.error?.message || err.response?.data?.message || err.message || 'Failed to save contact';
      showToast(errMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  useFormKeyboardShortcuts({
    onSave: () => { if (!isView) handleSave(); },
    onCancel: handleCancel
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSave();
  };

  const cancelModal = (
    <ConfirmModal
      isOpen={showCancelConfirmModal}
      title="Discard Unsaved Changes?"
      message="You have unsaved changes in this contact form. Are you sure you want to discard them and leave?"
      confirmText="Discard Changes"
      cancelText="Keep Editing"
      variant="danger"
      onConfirm={() => {
        setShowCancelConfirmModal(false);
        executeCancel();
      }}
      onCancel={() => setShowCancelConfirmModal(false)}
    />
  );

  const desktopProps = {
    label,
    isEdit,
    isView,
    loading,
    codeExists,
    formData,
    organisations,
    setOrganisations,
    contactTypes,
    documentTypes,
    addressTypes,
    addressTypeOptions,
    setAddressTypeOptions,
    documentTypeOptions,
    setDocumentTypeOptions,
    stateOptions,
    handleChange,
    handleSave,
    handleCancel,
    handleSubmit,
    handleClearForm,
    hasDraft: hasDraft || draftRestored,
    draftRestored,
    draftTime,
    discardDraft,
    handleRestoreDraft,
    autoGenerateCode,
    handleAutoGenerateToggle,
    ...draftSections,
  };

  const mobileProps = {
    ...desktopProps,
    inlineFieldRowStyle: { display: 'flex', alignItems: 'center', gap: '12px' },
    inlineLabelStyle: { width: '30%', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-secondary, #475569)', textAlign: 'left' as const },
    inlineInputWrapperStyle: { width: '70%' },
    inputStyle: { padding: '0.45rem 0.6rem', border: '1px solid var(--color-border, #d1d5db)', borderRadius: '6px', fontSize: '0.85rem', outline: 'none', width: '100%', boxSizing: 'border-box' as const },
  };

  return {
    isEdit,
    loading,
    desktopProps,
    mobileProps,
    cancelModal,
  };
}
