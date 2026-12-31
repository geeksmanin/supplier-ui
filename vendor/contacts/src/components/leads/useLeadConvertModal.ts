import { useState, useEffect, useCallback } from 'react';
import { useCRMLeads } from '../../hooks/useCRMLeads';
import type { LeadConvertEnquiryItem, LeadConvertModalProps } from './LeadConvertModal.types';

export function useLeadConvertModal({ lead, onSuccess, onClose }: LeadConvertModalProps) {
  const { convertLead } = useCRMLeads();
  const [displayName, setDisplayName] = useState('');
  const [legalName, setLegalName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [orgName, setOrgName] = useState('');
  const [createEnquiry, setCreateEnquiry] = useState(false);
  const [enquiryItems, setEnquiryItems] = useState<LeadConvertEnquiryItem[]>([
    { id: 'enquiry_init_0', product_id: '', quantity: 1, uom: 'PCS' },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (lead) {
      setDisplayName(lead.title);
      setLegalName(lead.company?.String || '');
      setEmail(lead.email || '');
      setPhone(lead.phone || '');
      setOrgName(lead.company?.String || '');
      setCreateEnquiry(false);
      setEnquiryItems([{ id: 'enquiry_init_0', product_id: '', quantity: 1, uom: 'PCS' }]);
      setError(null);
    }
  }, [lead]);

  const handleAddItem = useCallback(() => {
    setEnquiryItems((prev) => [
      ...prev,
      { id: `enquiry_${Date.now()}_${prev.length}`, product_id: '', quantity: 1, uom: 'PCS' },
    ]);
  }, []);

  const handleRemoveItem = useCallback((idx: number) => {
    setEnquiryItems((prev) => prev.filter((_, i) => i !== idx));
  }, []);

  const handleItemChange = useCallback((idx: number, field: string, value: any) => {
    setEnquiryItems((prev) => {
      const updated = [...prev];
      updated[idx] = { ...updated[idx], [field]: value };
      return updated;
    });
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lead) return;
    setSubmitting(true);
    setError(null);

    const payload = {
      display_name: displayName,
      legal_name: legalName || undefined,
      email: email || undefined,
      phone: phone || undefined,
      organisation_name: orgName || undefined,
      create_enquiry: createEnquiry,
      enquiry_items: createEnquiry ? enquiryItems.filter((item) => item.product_id !== '') : [],
    };

    try {
      await convertLead(lead.id, payload);
      onSuccess();
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to convert lead');
    } finally {
      setSubmitting(false);
    }
  }, [lead, displayName, legalName, email, phone, orgName, createEnquiry, enquiryItems, convertLead, onSuccess, onClose]);

  return {
    displayName,
    setDisplayName,
    legalName,
    setLegalName,
    email,
    setEmail,
    phone,
    setPhone,
    orgName,
    setOrgName,
    createEnquiry,
    setCreateEnquiry,
    enquiryItems,
    submitting,
    error,
    handleAddItem,
    handleRemoveItem,
    handleItemChange,
    handleSubmit,
  };
}
