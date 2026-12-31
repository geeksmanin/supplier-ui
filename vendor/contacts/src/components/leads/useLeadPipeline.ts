import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@geeksman/core-ui';
import { fetchPostalCodeDetails } from '../../services/postalService';
import { useCRMLeads } from '../../hooks/useCRMLeads';
import type { Lead, LeadsProps } from './LeadPipeline.types';

export function useLeadPipeline(): LeadsProps {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFormat, setExportFormat] = useState<'csv' | 'xlsx'>('xlsx');
  const [exporting, setExporting] = useState(false);
  const {
    fetchLeads: loadLeads,
    fetchOrganisations: loadOrgs,
    fetchStaffContacts: loadStaff,
    createOrUpdateLead,
    exportLeads,
    uploadLeadAttachment,
  } = useCRMLeads();

  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'pipeline' | 'list'>('pipeline');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});

  const [title, setTitle] = useState('Mr.');
  const [description, setDescription] = useState('');
  const [value, setValue] = useState(0);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [stage, setStage] = useState('PROSPECTING');
  const [organisations, setOrganisations] = useState<any[]>([]);
  const [selectedOrgId, setSelectedOrgId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [rating, setRating] = useState('');
  const [probability, setProbability] = useState(100);
  const [contactPerson, setContactPerson] = useState('');
  const [whatsApp, setWhatsApp] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [country, setCountry] = useState('');
  const [pincode, setPincode] = useState('');

  const handlePincodeChange = async (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 6);
    setPincode(clean);
    if (clean.length === 6) {
      const details = await fetchPostalCodeDetails(clean);
      if (details) {
        if (details.city) setCity(details.city);
        if (details.state) setState(details.state);
        if (!country) setCountry('India');
      }
    }
  };

  const [utmSource, setUTMSource] = useState('');
  const [utmMedium, setUTMMedium] = useState('');
  const [utmCampaign, setUTMCampaign] = useState('');
  const [ownerId, setOwnerId] = useState('');
  const [staffList, setStaffList] = useState<any[]>([]);

  const [source, setSource] = useState('Pharma Expo-2026');
  const [industry, setIndustry] = useState('Pharmaceutical');
  const [businessType, setBusinessType] = useState('None');
  const [product, setProduct] = useState('Existing User');
  const [media, setMedia] = useState<string[]>([]);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  const getMediaUrl = (path: string) => {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
      return path;
    }
    const baseURL = (window as any).__API_BASE_URL__ || '';
    if (path.startsWith('/')) {
      if (baseURL.startsWith('http://') || baseURL.startsWith('https://')) {
        try {
          const origin = new URL(baseURL).origin;
          return `${origin}${path}`;
        } catch (e) {}
      }
      return path;
    }
    const tenantCode = localStorage.getItem('tenant_code') || 'platform';
    return `${baseURL}/media/${tenantCode}/${path}`;
  };

  const handleMediaUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploadingMedia(true);
    try {
      const next = [...media];
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('bucket', 'crm_leads');
        const res = await uploadLeadAttachment(formData);
        const url = res?.url || res?.uploadId || res?.upload_id;
        if (url) {
          next.push(String(url));
        }
      }
      setMedia(next);
      showToast('Media uploaded successfully!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Media upload failed', 'error');
    } finally {
      setUploadingMedia(false);
    }
  };

  const [showDuplicateConfirm, setShowDuplicateConfirm] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState('');
  const [pendingPayload, setPendingPayload] = useState<any>(null);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const list = await loadLeads();
      setLeads(list);
    } catch {
      showToast('Failed to load leads list', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
    loadOrgs().then((list) => setOrganisations(list));
    loadStaff().then((list) => setStaffList(list));
  }, [loadOrgs, loadStaff]);

  const filteredLeads = leads.filter((lead) => {
    const titleLower = (lead.title || '').toLowerCase();
    const companyLower = (lead.company || '').toLowerCase();
    const query = (searchQuery || '').toLowerCase();
    return titleLower.includes(query) || companyLower.includes(query);
  });

  const getPayload = () => ({
    title,
    description,
    value: Number(value),
    email,
    phone: phone ? `+91${phone}` : '',
    company: selectedOrgId ? organisations.find((o) => String(o.id) === selectedOrgId)?.name || company : company,
    customer_id: selectedOrgId || undefined,
    stage,
    rating: rating || undefined,
    probability: Number(probability),
    contact_person: contactPerson || undefined,
    whatsapp: whatsApp || undefined,
    city: city || undefined,
    state: state || undefined,
    country: country || undefined,
    pincode: pincode || undefined,
    utm_source: utmSource || undefined,
    utm_medium: utmMedium || undefined,
    utm_campaign: utmCampaign || undefined,
    owner_id: ownerId || undefined,
    owner_type: ownerId ? 'staff' : undefined,
    source,
    industry,
    business_type: businessType === 'None' ? '' : businessType,
    product,
    media,
    bypass_duplicate: true,
  });

  const resetForm = () => {
    setTitle('Mr.');
    setDescription('');
    setValue(0);
    setEmail('');
    setPhone('');
    setCompany('');
    setSelectedOrgId('');
    setStage('PROSPECTING');
    setRating('');
    setProbability(100);
    setContactPerson('');
    setWhatsApp('');
    setCity('');
    setState('');
    setCountry('');
    setPincode('');
    setUTMSource('');
    setUTMMedium('');
    setOwnerId('');
    setPendingPayload(null);
    setSource('Pharma Expo-2026');
    setIndustry('Pharmaceutical');
    setBusinessType('None');
    setProduct('Existing User');
    setMedia([]);
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Title is required', 'error');
      return;
    }
    if (!phone || phone.length !== 10) {
      showToast('Mobile number must be exactly 10 digits', 'error');
      return;
    }
    if (pincode && pincode.length !== 6) {
      showToast('Pin code must be exactly 6 digits', 'error');
      return;
    }

    setSubmitting(true);
    const payload = getPayload();
    try {
      await createOrUpdateLead(payload);
      showToast('Lead created successfully!', 'success');
      fetchLeads();
      setShowCreateModal(false);
      resetForm();
    } catch (err: any) {
      if (err.response?.status === 409) {
        setPendingPayload(payload);
        setDuplicateWarning(
          err.response.data?.error ||
            'A duplicate lead was detected. Do you want to bypass duplicate prevention and save this lead anyway?'
        );
        setShowDuplicateConfirm(true);
      } else {
        showToast(err.response?.data?.error || 'Failed to create lead', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleBypassDuplicate = async () => {
    if (!pendingPayload) return;
    setSubmitting(true);
    try {
      const payload = { ...pendingPayload, bypass_duplicate: true };
      await createOrUpdateLead(payload);
      showToast('Lead created successfully (bypass matching)!', 'success');
      fetchLeads();
      setShowCreateModal(false);
      setShowDuplicateConfirm(false);
      resetForm();
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Failed to create lead', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleExportLeads = async (format: 'csv' | 'xlsx') => {
    try {
      showToast('Export job queued. Processing in background...', 'success');
      await exportLeads({
        format,
        stage: columnFilters.stage || '',
        query: searchQuery,
      });
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Failed to trigger export', 'error');
    }
  };

  return {
    leads,
    loading,
    viewMode,
    setViewMode,
    showCreateModal,
    setShowCreateModal,
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    columnFilters,
    setColumnFilters,
    title,
    setTitle,
    description,
    setDescription,
    value,
    setValue,
    email,
    setEmail,
    phone,
    setPhone,
    company,
    setCompany,
    stage,
    setStage,
    organisations,
    selectedOrgId,
    setSelectedOrgId,
    rating,
    setRating,
    probability,
    setProbability,
    contactPerson,
    setContactPerson,
    whatsApp,
    setWhatsApp,
    city,
    setCity,
    state,
    setState,
    country,
    setCountry,
    pincode,
    setPincode: handlePincodeChange,
    utmSource,
    setUTMSource,
    utmMedium,
    setUTMMedium,
    utmCampaign,
    setUTMCampaign,
    ownerId,
    setOwnerId,
    staffList,
    source,
    setSource,
    industry,
    setIndustry,
    businessType,
    setBusinessType,
    product,
    setProduct,
    media,
    setMedia,
    uploadingMedia,
    getMediaUrl,
    handleMediaUpload,
    showDuplicateConfirm,
    setShowDuplicateConfirm,
    duplicateWarning,
    handleBypassDuplicate,
    submitting,
    handleCreateLead,
    filteredLeads,
    onRefresh: fetchLeads,
    handleExportLeads,
    onNavigate: (path: string) => navigate(path),
    showExportModal,
    setShowExportModal,
    exportFormat,
    setExportFormat,
    exporting,
    onStartExport: async () => {
      setExporting(true);
      await handleExportLeads(exportFormat);
      setExporting(false);
      setShowExportModal(false);
    },
  };
}
