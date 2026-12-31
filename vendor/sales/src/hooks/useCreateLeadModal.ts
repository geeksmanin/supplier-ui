import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useToast, useMediaQuery, uploadMediaFile, resolveMediaUrl } from '@geeksman/core-ui';
import { fetchPostalCodeDetails, useCRMLeads } from '@geeksman/contacts';

interface UseCreateLeadModalArgs {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function useCreateLeadModal({ isOpen, onClose, onSuccess }: UseCreateLeadModalArgs) {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { showToast } = useToast();
  const { fetchOrganisations, createOrUpdateLead } = useCRMLeads();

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

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const [media, setMedia] = useState<string[]>([]);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  const getMediaUrl = useCallback((path: string) => resolveMediaUrl(path) || '', []);

  const handleMediaUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploadingMedia(true);
    try {
      const next = [...media];
      for (const file of Array.from(files)) {
        const url = await uploadMediaFile(file, 'crm_leads');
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
      fetchOrganisations()
        .then((list) => setOrganisations(Array.isArray(list) ? list : []))
        .catch(() => {});
    }
  }, [isOpen, fetchOrganisations]);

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
        company: selectedOrgId ? organisations.find((o) => String(o.id) === selectedOrgId)?.name || company : company,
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

      await createOrUpdateLead(payload);
      showToast('Lead created successfully!', 'success');
      onSuccess();
      onClose();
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

  return {
    isDesktop,
    subProps,
  };
}
