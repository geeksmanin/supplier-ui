import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  apiClient,
  useToast,
  useFormKeyboardShortcuts,
  useFormDraft,
} from '@geeksman/core-ui';
import { organisationService } from '@geeksman/contacts';
import { fetchVariantById } from '@geeksman/catalogue';
import { getEnquiryById } from './useEnquiryApi';

export interface EnquiryLine {
  product_id: string;
  variant_id?: string;
  quantity: number;
  uom?: string;
}

export const useEnquiryFormPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const isEdit = !!id;

  const [organisations, setOrganisations] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [enquiryNumber, setEnquiryNumber] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [remarks, setRemarks] = useState('');
  const [status, setStatus] = useState('DRAFT');
  const [lines, setLines] = useState<EnquiryLine[]>([
    { product_id: '', variant_id: '', quantity: 1, uom: 'PCS' },
  ]);
  const [showAddOrgModal, setShowAddOrgModal] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const formData = {
    enquiry_number: enquiryNumber,
    customer_id: customerId,
    remarks,
    status,
    lines,
  };

  const { hasDraft, draftTime, handleRestoreDraft, handleDismissDraft, handleClearDraft } = useFormDraft({
    formKey: 'sales-enquiry-new',
    formData,
    isEdit,
    onRestore: (draftData) => {
      if (draftData.enquiry_number) setEnquiryNumber(draftData.enquiry_number);
      if (draftData.customer_id) setCustomerId(draftData.customer_id);
      if (draftData.remarks) setRemarks(draftData.remarks);
      if (draftData.status) setStatus(draftData.status);
      if (draftData.lines) setLines(draftData.lines);
      showToast('Draft restored successfully', 'info');
    },
  });

  useEffect(() => {
    if (!isEdit) {
      setEnquiryNumber(`ENQ-${Math.floor(Date.now() / 1000)}`);
      return;
    }
    const fetchEnquiry = async () => {
      setLoading(true);
      try {
        const res = await getEnquiryById(id!);
        const enquiry = res.data?.data?.enquiry || res.data?.data;
        const linesRes = res.data?.data?.lines || [];
        if (enquiry) {
          setEnquiryNumber(enquiry.enquiry_number || '');
          setCustomerId(String(enquiry.customer_id || ''));
          setRemarks(enquiry.remarks || '');
          setStatus(enquiry.status || 'DRAFT');
          setLines(linesRes);

          if (enquiry.customer_id) {
            organisationService.getOrganisationById(String(enquiry.customer_id))
              .then((org: any) => {
                if (org) {
                  setOrganisations(prev => (prev.some(o => String(o.id) === String(org.id)) ? prev : [...prev, org]));
                }
              })
              .catch(err => console.error('Failed to load organisation details', err));
          }

          const uniqueVariantIds = Array.from(new Set(linesRes.map((l: any) => l.variant_id).filter(Boolean)));
          if (uniqueVariantIds.length > 0) {
            Promise.all(uniqueVariantIds.map(vid => fetchVariantById(String(vid))))
              .then(varResps => {
                const loadedVars = varResps.map(r => r.data?.data).filter(Boolean);
                setVariants(prev => {
                  const next = [...prev];
                  loadedVars.forEach(v => {
                    if (!next.some(x => String(x.id) === String(v.id))) next.push(v);
                  });
                  return next;
                });
              })
              .catch(err => console.error('Failed to load variant details for lines', err));
          }
        }
      } catch {
        showToast('Failed to load enquiry', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchEnquiry();
  }, [id, isEdit]);

  const navigateBackToList = (highlightedId?: string) => {
    const currentParams = new URLSearchParams(window.location.search);
    if (highlightedId) {
      currentParams.set('highlightedId', highlightedId);
    } else {
      currentParams.delete('highlightedId');
    }
    navigate(`/sales-enquiries?${currentParams.toString()}`);
  };

  const handleCancel = () => {
    if (isDirty) {
      setShowDiscardConfirm(true);
      return;
    }
    navigateBackToList();
  };

  const confirmDiscard = () => {
    setShowDiscardConfirm(false);
    setIsDirty(false);
    navigateBackToList();
  };

  const handleSave = async () => {
    if (!customerId) {
      showToast('Please select a customer', 'error');
      return;
    }
    if (lines.length === 0) {
      showToast('Please add at least one line item', 'error');
      return;
    }

    try {
      const payload = {
        enquiry: {
          enquiry_number: enquiryNumber,
          company_id: '1',
          customer_id: String(customerId),
          enquiry_date: new Date().toISOString(),
          remarks: remarks || undefined,
          status,
        },
        lines,
      };

      let savedId = id;
      if (isEdit) {
        await apiClient.put(`/sales/enquiries/${id}`, payload);
        showToast('Enquiry updated successfully', 'success');
      } else {
        const res = await apiClient.post('/sales/enquiries', payload);
        savedId = res.data?.data?.id || res.data?.data?.enquiry?.id || 'new';
        showToast('Enquiry created successfully', 'success');
        handleClearDraft();
      }
      setIsDirty(false);
      navigateBackToList(String(savedId));
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to save enquiry', 'error');
    }
  };

  useFormKeyboardShortcuts({
    onSave: () => handleSave(),
    onCancel: handleCancel,
  });

  const handleOrgCreated = async (newOrgId: string | number) => {
    try {
      const org = await organisationService.getOrganisationById(String(newOrgId));
      if (org) {
        setOrganisations(prev => [...prev, org]);
      }
    } catch (err) {
      console.error(err);
    }
    setCustomerId(String(newOrgId));
    setShowAddOrgModal(false);
  };

  const handleSpreadsheetChange = (newData: any[]) => {
    const updatedData = newData.map(row => {
      const variant = variants.find(v => String(v.id) === String(row.variant_id));
      return {
        ...row,
        product_id: variant ? String(variant.product_id || '') : row.product_id || '',
        quantity: Math.max(1, Number(row.quantity) || 1),
      };
    });
    setLines(updatedData);
    setIsDirty(true);
  };

  const handleAddRow = () => {
    setLines([...lines, { product_id: '', variant_id: '', quantity: 1, uom: 'PCS' }]);
    setIsDirty(true);
  };

  const handleRemoveRow = (index: number) => {
    setLines(lines.filter((_, idx) => idx !== index));
    setIsDirty(true);
  };

  return {
    isEdit,
    organisations,
    setOrganisations,
    variants,
    setVariants,
    enquiryNumber,
    setEnquiryNumber,
    customerId,
    setCustomerId,
    remarks,
    setRemarks,
    status,
    setStatus,
    lines,
    showAddOrgModal,
    setShowAddOrgModal,
    showDiscardConfirm,
    setShowDiscardConfirm,
    loading,
    setIsDirty,
    hasDraft,
    draftTime,
    handleRestoreDraft,
    handleDismissDraft,
    handleCancel,
    confirmDiscard,
    handleSave,
    handleOrgCreated,
    handleSpreadsheetChange,
    handleAddRow,
    handleRemoveRow,
  };
};
