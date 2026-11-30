import React, { useState, useEffect, useRef } from 'react';
import { apiClient, useToast, useMediaQuery, fetchPostalCodeDetails } from '@geeksman/core-ui';
import { CreateLeadModalDesktop } from './CreateLeadModal.desktop';
import { CreateLeadModalMobile } from './CreateLeadModal.mobile';

interface CreateLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const CreateLeadModal: React.FC<CreateLeadModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { showToast } = useToast();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [value, setValue] = useState(0);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [stage, setStage] = useState('PROSPECTING');
  const [organisations, setOrganisations] = useState<any[]>([]);
  const [selectedOrgId, setSelectedOrgId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // New states
  const [contactPerson, setContactPerson] = useState('');
  const [pincode, setPincode] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [country, setCountry] = useState('India');
  const [source, setSource] = useState('Pharma Expo-2026');
  const [industry, setIndustry] = useState('Pharmaceutical');
  const [businessType, setBusinessType] = useState('None');
  const [product, setProduct] = useState('Existing User');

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

  // Media references & states
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const [media, setMedia] = useState<string[]>([]);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  const getMediaUrl = (path: string) => {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
      return path;
    }
    const baseURL = apiClient.defaults.baseURL || '';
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
        const res = await apiClient.post('/media/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        const url = res.data?.url || res.data?.uploadId || res.data?.upload_id;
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
      if (cameraInputRef.current) cameraInputRef.current.value = '';
      if (galleryInputRef.current) galleryInputRef.current.value = '';
    }
  };

  useEffect(() => {
    if (isOpen) {
      apiClient.get('/contacts/organisations')
        .then(res => {
          const list = res.data?.data || res.data || [];
          setOrganisations(list);
        })
        .catch(err => console.error('Failed to load organisations', err));
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const resolvedTitle = title.trim() || (contactPerson.trim() ? `${contactPerson} - ${company || 'Individual'}` : '');
    if (!resolvedTitle) {
      showToast('Lead Title or Name / Contact Person is required', 'error');
      return;
    }

    if (phone && phone.length !== 10) {
      showToast('Mobile No must be exactly 10 digits', 'error');
      return;
    }

    if (pincode && pincode.length !== 6) {
      showToast('Pin Code must be exactly 6 digits', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: resolvedTitle,
        description,
        value: Number(value),
        email,
        phone: phone ? `+91${phone}` : '',
        company: selectedOrgId ? organisations.find(o => String(o.id) === selectedOrgId)?.name || company : company,
        customer_id: selectedOrgId || undefined,
        stage,
        source,
        pincode,
        city: city || undefined,
        state: state || undefined,
        country: country || undefined,
        contact_person: contactPerson,
        industry,
        business_type: businessType === 'None' ? '' : businessType,
        product,
        media,
      };

      await apiClient.post('/crm/leads', payload);
      showToast('Lead created successfully!', 'success');
      onSuccess();
      onClose();
      // Reset form
      setTitle('');
      setDescription('');
      setValue(0);
      setEmail('');
      setPhone('');
      setCompany('');
      setSelectedOrgId('');
      setStage('PROSPECTING');
      setContactPerson('');
      setPincode('');
      setSource('Pharma Expo-2026');
      setIndustry('Pharmaceutical');
      setBusinessType('None');
      setProduct('Existing User');
      setMedia([]);
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Failed to create lead', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const subProps = {
    isOpen,
    onClose,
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
    submitting,
    contactPerson,
    setContactPerson,
    pincode,
    setPincode: handlePincodeChange,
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
    handleSubmit,
    cameraInputRef,
    galleryInputRef,
  };

  return isDesktop ? (
    <CreateLeadModalDesktop {...subProps} />
  ) : (
    <CreateLeadModalMobile {...subProps} />
  );
};
