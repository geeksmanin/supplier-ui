import React, { useState, useEffect, useCallback } from 'react';
import { useToast, useMediaUpload } from '@geeksman/core-ui';
import { useOrganisations } from '../../hooks/useOrganisations';
import type { EnterpriseProfileData, ProfileAddress, ProfileDocument } from './EnterpriseProfile.types';

const INITIAL_ADDRESS: ProfileAddress = {
  address_line1: '',
  address_line2: '',
  city: '',
  state: '',
  postal_code: '',
  country: 'India',
};

const INITIAL_PROFILE: EnterpriseProfileData = {
  id: '',
  name: '',
  registration_number: '',
  tax_number: '',
  remark: '',
  logo: '',
  pan: '',
  gst: '',
  tan: '',
  billing_address: { ...INITIAL_ADDRESS },
  shipping_address: { ...INITIAL_ADDRESS },
  documents: [],
};

export function useEnterpriseProfile() {
  const { showToast } = useToast();
  const { uploadMedia } = useMediaUpload();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<EnterpriseProfileData>(INITIAL_PROFILE);

  const [name, setName] = useState('');
  const [regNum, setRegNum] = useState('');
  const [taxNum, setTaxNum] = useState('');
  const [remark, setRemark] = useState('');
  const [pan, setPan] = useState('');
  const [gst, setGst] = useState('');
  const [tan, setTan] = useState('');
  const [billing, setBilling] = useState<ProfileAddress>({ ...INITIAL_ADDRESS });
  const [shipping, setShipping] = useState<ProfileAddress>({ ...INITIAL_ADDRESS });
  const [documents, setDocuments] = useState<ProfileDocument[]>([]);

  const { fetchTenantProfile, fetchStatutory, updateTenantProfile } = useOrganisations();

  const syncFormFields = useCallback((next: EnterpriseProfileData) => {
    setName(next.name);
    setRegNum(next.registration_number);
    setTaxNum(next.tax_number);
    setRemark(next.remark);
    setPan(next.pan);
    setGst(next.gst);
    setTan(next.tan);
    setBilling({ ...next.billing_address });
    setShipping({ ...next.shipping_address });
    setDocuments([...next.documents]);
  }, []);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchTenantProfile();
      if (data) {
        let panVal = '';
        let gstVal = '';
        let tanVal = '';
        try {
          const stat = await fetchStatutory(data.id);
          if (stat) {
            panVal = stat.pan || '';
            gstVal = stat.gst || '';
            tanVal = stat.tan || '';
          }
        } catch (e) {
          console.warn('Failed to load statutory details:', e);
        }

        const addressesList = data.addresses || [];
        const b = addressesList.find((a: any) => a.type === 'BILLING') || INITIAL_ADDRESS;
        const s = addressesList.find((a: any) => a.type === 'SHIPPING') || INITIAL_ADDRESS;

        const nextProfile: EnterpriseProfileData = {
          id: data.id,
          name: data.name || '',
          registration_number: data.registration_number?.String || data.registration_number || '',
          tax_number: data.tax_number?.String || data.tax_number || '',
          remark: data.remark?.String || data.remark || '',
          logo: data.logo?.String || data.logo || '',
          pan: panVal,
          gst: gstVal,
          tan: tanVal,
          billing_address: {
            address_line1: b.address_line1 || '',
            address_line2: b.address_line2 || '',
            city: b.city || '',
            state: b.state || '',
            postal_code: b.postal_code || '',
            country: b.country || 'India',
          },
          shipping_address: {
            address_line1: s.address_line1 || '',
            address_line2: s.address_line2 || '',
            city: s.city || '',
            state: s.state || '',
            postal_code: s.postal_code || '',
            country: s.country || 'India',
          },
          documents: data.documents || [],
        };
        setProfile(nextProfile);
        syncFormFields(nextProfile);
      }
    } catch (err) {
      console.error('Failed to fetch primary enterprise profile:', err);
      showToast('Failed to load profile details', 'error');
    } finally {
      setLoading(false);
    }
  }, [fetchStatutory, fetchTenantProfile, showToast, syncFormFields]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleSaveProfile = useCallback(async (updatedData: EnterpriseProfileData) => {
    setSaving(true);
    try {
      await updateTenantProfile({
        name: updatedData.name,
        registration_number: updatedData.registration_number,
        tax_number: updatedData.tax_number,
        remark: updatedData.remark,
        logo: updatedData.logo,
        gst: updatedData.gst,
        pan: updatedData.pan,
        tan: updatedData.tan,
        billing_address: updatedData.billing_address,
        shipping_address: updatedData.shipping_address,
        documents: updatedData.documents.map((d) => ({
          name: d.name,
          document_type: d.document_type,
          file_id: d.file_id,
          number: d.number,
        })),
      });

      showToast('Enterprise Profile updated successfully', 'success');
      fetchProfile();
    } catch (err: any) {
      console.error('Failed to update enterprise profile:', err);
      showToast(err.response?.data?.message || 'Failed to update profile details', 'error');
    } finally {
      setSaving(false);
    }
  }, [fetchProfile, showToast, updateTenantProfile]);

  const onSave = useCallback((e?: React.FormEvent) => {
    e?.preventDefault();
    handleSaveProfile({
      id: profile.id,
      name,
      registration_number: regNum,
      tax_number: taxNum,
      remark,
      logo: profile.logo,
      pan,
      gst,
      tan,
      billing_address: billing,
      shipping_address: shipping,
      documents,
    });
  }, [billing, documents, gst, handleSaveProfile, name, pan, profile.id, profile.logo, regNum, remark, shipping, tan, taxNum]);

  const copyBillingToShipping = useCallback(() => {
    setShipping({ ...billing });
    showToast('Billing address copied to shipping address', 'success');
  }, [billing, showToast]);

  const addDocumentRow = useCallback(() => {
    setDocuments((prev) => [...prev, { name: '', document_type: 'GST', file_id: '', number: '' }]);
  }, []);

  const removeDocumentRow = useCallback((index: number) => {
    setDocuments((prev) => prev.filter((_, idx) => idx !== index));
  }, []);

  const handleDocumentChange = useCallback((index: number, field: keyof ProfileDocument, value: string) => {
    setDocuments((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  }, []);

  const handleFileUpload = useCallback(async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      showToast('Uploading file...', 'info');
      const res = await uploadMedia(file, 'organisation-documents');
      if (res?.filename) {
        setDocuments((prev) => {
          const updated = [...prev];
          updated[index] = { ...updated[index], file_id: res.filename };
          return updated;
        });
        showToast('File uploaded successfully', 'success');
      }
    } catch (err) {
      console.error(err);
      showToast('File upload failed', 'error');
    }
  }, [showToast, uploadMedia]);

  return {
    loading,
    saving,
    profile,
    setProfile,
    handleSaveProfile,
    refreshProfile: fetchProfile,
    name,
    setName,
    regNum,
    setRegNum,
    taxNum,
    setTaxNum,
    remark,
    setRemark,
    pan,
    setPan,
    gst,
    setGst,
    tan,
    setTan,
    billing,
    setBilling,
    shipping,
    setShipping,
    documents,
    onSave,
    copyBillingToShipping,
    addDocumentRow,
    removeDocumentRow,
    handleDocumentChange,
    handleFileUpload,
  };
}
