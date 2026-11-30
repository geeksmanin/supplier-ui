import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiClient, useToast, useMediaQuery, useFormDraft, ConfirmModal, fetchPostalCodeDetails } from '@geeksman/core-ui';
import { LeadFormData } from './LeadFormPage.types';
import { LeadFormPageDesktop } from './LeadFormPage.desktop';
import { LeadFormPageMobile } from './LeadFormPage.mobile';

const initialFormData: LeadFormData = {
  contact_person: '',
  title: '',
  description: '',
  value: 0,
  email: '',
  phone: '',
  whatsapp: '',
  company: '',
  customer_id: '',
  stage: 'PROSPECTING',
  priority: 'MEDIUM',
  rating: 'WARM',
  source: 'Website',
  expected_close_date: '',
  probability: 100,
  industry: '',
  business_type: 'B2B',
  product: '',
  city: '',
  state: '',
  country: 'India',
  pincode: '',
  utm_source: '',
  utm_medium: '',
  utm_campaign: '',
  media: [],
  business_code: '',
  assigned_team_id: '',
  assigned_to_id: ''
};

export const LeadFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const isEdit = Boolean(id);
  const isView = isEdit && !window.location.pathname.includes('/edit') && !window.location.hash.includes('/edit');

  const [formData, setFormData] = useState<LeadFormData>(initialFormData);
  const [organisations, setOrganisations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  // ─── IndexedDB Draft Management ─────────────────────────────────────────────
  const {
    hasDraft,
    draftTime,
    handleRestoreDraft,
    handleDismissDraft,
    handleClearDraft,
    discardAndCloseTab
  } = useFormDraft<LeadFormData>({
    formKey: 'crm-lead-new',
    formData,
    isEdit: Boolean(isEdit),
    onRestore: (savedDraft) => {
      setFormData(savedDraft);
      setIsDirty(true);
      showToast('Unsaved draft restored successfully', 'info');
    }
  });

  // ─── Fetch Organisations Picklist ──────────────────────────────────────────
  const fetchOrganisations = async () => {
    try {
      const res = await apiClient.get('/contacts/organisations', { params: { limit: 200 } });
      setOrganisations(res.data?.data || res.data || []);
    } catch (err) {
      console.error('Failed to load organisations', err);
    }
  };

  // ─── Fetch Lead for Edit Mode ──────────────────────────────────────────────
  const fetchLeadDetails = async (leadId: string) => {
    setLoading(true);
    try {
      const res = await apiClient.get(`/crm/leads/${leadId}`);
      const data = res.data?.data || res.data;
      if (data) {
        setFormData({
          contact_person: data.contact_person || '',
          title: data.title || '',
          description: data.description || '',
          value: Number(data.value) || 0,
          email: data.email || '',
          phone: data.phone || '',
          whatsapp: data.whatsapp || '',
          company: data.company || '',
          customer_id: data.customer_id ? String(data.customer_id) : '',
          stage: data.stage || 'PROSPECTING',
          priority: data.priority || 'MEDIUM',
          rating: data.rating || 'WARM',
          source: data.source || 'Website',
          expected_close_date: data.expected_close_date ? String(data.expected_close_date).split('T')[0] : '',
          probability: data.probability !== undefined ? Number(data.probability) : 100,
          industry: data.industry || '',
          business_type: data.business_type || 'B2B',
          product: data.product || '',
          city: data.city || '',
          state: data.state || '',
          country: data.country || 'India',
          pincode: data.pincode || '',
          utm_source: data.utm_source || '',
          utm_medium: data.utm_medium || '',
          utm_campaign: data.utm_campaign || '',
          media: Array.isArray(data.media) ? data.media : [],
          business_code: data.business_code || '',
          assigned_team_id: data.assigned_team_id || '',
          assigned_to_id: data.assigned_to_id || ''
        });
      }
    } catch (err: any) {
      showToast('Failed to load lead information', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganisations();
    if (isEdit && id) {
      fetchLeadDetails(id);
    }
  }, [id, isEdit]);

  // ─── Unsaved Changes Warning ───────────────────────────────────────────────
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty && !isView) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty, isView]);

  const updateField = useCallback(async (field: keyof LeadFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setIsDirty(true);

    if (field === 'pincode') {
      const clean = String(value || '').replace(/\D/g, '').slice(0, 6);
      if (clean.length === 6) {
        const details = await fetchPostalCodeDetails(clean);
        if (details) {
          setFormData(prev => ({
            ...prev,
            city: details.city || prev.city,
            state: details.state || prev.state,
            country: prev.country || 'India'
          }));
        }
      }
    }
  }, []);

  // ─── File & Camera Media Uploads ───────────────────────────────────────────
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingMedia(true);
    const uploadedUrls: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const formDataUpload = new FormData();
      formDataUpload.append('file', file);

      try {
        const res = await apiClient.post('/media/upload', formDataUpload, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        const url = res.data?.data?.url || res.data?.url || res.data?.file_url;
        if (url) {
          uploadedUrls.push(url);
        }
      } catch (err) {
        console.error('File upload failed', err);
        showToast(`Failed to upload ${file.name}`, 'error');
      }
    }

    if (uploadedUrls.length > 0) {
      setFormData(prev => ({ ...prev, media: [...prev.media, ...uploadedUrls] }));
      setIsDirty(true);
      showToast(`${uploadedUrls.length} file(s) attached successfully`, 'success');
    }
    setUploadingMedia(false);
    if (e.target) e.target.value = '';
  };

  const handleRemoveMedia = (index: number) => {
    setFormData(prev => ({
      ...prev,
      media: prev.media.filter((_, idx) => idx !== index)
    }));
    setIsDirty(true);
  };

  // ─── Save & Submit ─────────────────────────────────────────────────────────
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.contact_person.trim()) {
      showToast('Contact person / name is required', 'warning');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        contact_person: formData.contact_person.trim(),
        title: formData.title.trim() || `${formData.contact_person.trim()} Deal`,
        description: formData.description,
        value: Number(formData.value) || 0,
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        whatsapp: formData.whatsapp.trim(),
        company: formData.company.trim(),
        customer_id: formData.customer_id || undefined,
        stage: formData.stage,
        priority: formData.priority,
        rating: formData.rating,
        source: formData.source,
        expected_close_date: formData.expected_close_date ? new Date(formData.expected_close_date).toISOString() : undefined,
        probability: Number(formData.probability) || 100,
        industry: formData.industry,
        business_type: formData.business_type,
        product: formData.product,
        city: formData.city,
        state: formData.state,
        country: formData.country,
        pincode: formData.pincode,
        utm_source: formData.utm_source,
        utm_medium: formData.utm_medium,
        utm_campaign: formData.utm_campaign,
        media: formData.media,
        business_code: formData.business_code || undefined,
        assigned_team_id: formData.assigned_team_id || undefined,
        assigned_to_id: formData.assigned_to_id || undefined
      };

      let savedId = id;
      if (isEdit && id) {
        await apiClient.put(`/crm/leads/${id}`, payload);
        showToast('Lead updated successfully', 'success');
      } else {
        const res = await apiClient.post('/crm/leads', payload);
        savedId = res.data?.data?.id || res.data?.id;
        showToast('Lead created successfully', 'success');
        await handleClearDraft();
      }

      setIsDirty(false);
      const currentParams = new URLSearchParams(window.location.search);
      if (savedId) {
        currentParams.set('highlightedId', String(savedId));
      }
      navigate(`/sales-leads?${currentParams.toString()}`);
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || 'Failed to save lead';
      showToast(errorMsg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (isDirty && !isView) {
      setShowExitConfirm(true);
      return;
    }
    discardAndCloseTab({
      navigateBack: () => navigate(`/sales-leads${window.location.search}`),
      path: location.pathname
    });
  };

  const handleClearForm = async () => {
    setFormData(initialFormData);
    setIsDirty(false);
    await handleClearDraft();
    showToast('Form cleared', 'info');
  };

  const subProps = {
    formData,
    setFormData,
    updateField,
    organisations,
    isEdit: Boolean(isEdit),
    isView: Boolean(isView),
    loading,
    saving,
    onSave: handleSave,
    onCancel: handleCancel,
    onClearForm: handleClearForm,
    uploadingMedia,
    handleFileUpload,
    handleRemoveMedia,
    hasDraft,
    draftTime,
    onRestoreDraft: handleRestoreDraft,
    onDismissDraft: handleDismissDraft,
    cameraInputRef,
    galleryInputRef
  };

  return (
    <>
      {isDesktop ? (
        <LeadFormPageDesktop {...subProps} />
      ) : (
        <LeadFormPageMobile {...subProps} />
      )}

      <ConfirmModal
        isOpen={showExitConfirm}
        title="Unsaved Changes"
        message="You have unsaved changes in this lead form. Are you sure you want to exit? Your unsubmitted changes may be lost."
        confirmText="Leave Page"
        cancelText="Stay on Page"
        variant="danger"
        onConfirm={() => {
          setShowExitConfirm(false);
          setIsDirty(false);
          discardAndCloseTab({
            navigateBack: () => navigate(`/sales-leads${window.location.search}`),
            path: location.pathname
          });
        }}
        onCancel={() => setShowExitConfirm(false)}
      />
    </>
  );
};

export default LeadFormPage;
