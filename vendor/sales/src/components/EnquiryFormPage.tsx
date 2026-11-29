import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  apiClient, 
  useToast, 
  Button, 
  Input, 
  Select, 
  useMediaQuery,
  useFormKeyboardShortcuts,
  useFormDraft,
  DraftBanner,
  SpreadsheetGrid,
  SpreadsheetColumn
} from '@geeksman/core-ui';
import { OrganisationCreateDrawer } from '@geeksman/contacts';

interface EnquiryLine {
  product_id: string;
  variant_id?: string;
  quantity: number;
  uom?: string;
}

export const EnquiryFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const isEdit = !!id;

  // Metadata dropdowns
  const [organisations, setOrganisations] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);

  // Form states
  const [enquiryNumber, setEnquiryNumber] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [remarks, setRemarks] = useState('');
  const [status, setStatus] = useState('DRAFT');
  const [lines, setLines] = useState<EnquiryLine[]>([
    { product_id: '', variant_id: '', quantity: 1, uom: 'PCS' }
  ]);

  // Quick modals
  const [showAddOrgModal, setShowAddOrgModal] = useState(false);

  const [loading, setLoading] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const formData = {
    enquiry_number: enquiryNumber,
    customer_id: customerId,
    remarks,
    status,
    lines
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
        const res = await apiClient.get(`/sales/enquiries/${id}`);
        const enquiry = res.data?.data?.enquiry || res.data?.data;
        const linesRes = res.data?.data?.lines || [];
        if (enquiry) {
          setEnquiryNumber(enquiry.enquiry_number || '');
          setCustomerId(String(enquiry.customer_id || ''));
          setRemarks(enquiry.remarks || '');
          setStatus(enquiry.status || 'DRAFT');
          setLines(linesRes);

          // Fetch organization name
          if (enquiry.customer_id) {
            apiClient.get(`/contacts/organisations/${enquiry.customer_id}`)
              .then(orgRes => {
                const org = orgRes.data?.data;
                if (org) {
                  setOrganisations(prev => {
                    if (prev.some(o => String(o.id) === String(org.id))) return prev;
                    return [...prev, org];
                  });
                }
              })
              .catch(err => console.error('Failed to load organisation details', err));
          }

          // Fetch lines variant details
          const uniqueVariantIds = Array.from(new Set(linesRes.map((l: any) => l.variant_id).filter(Boolean)));
          if (uniqueVariantIds.length > 0) {
            Promise.all(uniqueVariantIds.map(vid => apiClient.get(`/catalogue/variants/${vid}`)))
              .then(varResps => {
                const loadedVars = varResps.map(r => r.data?.data).filter(Boolean);
                setVariants(prev => {
                  const next = [...prev];
                  loadedVars.forEach(v => {
                    if (!next.some(x => String(x.id) === String(v.id))) {
                      next.push(v);
                    }
                  });
                  return next;
                });
              })
              .catch(err => console.error('Failed to load variant details for lines', err));
          }
        }
      } catch (err) {
        showToast('Failed to load enquiry', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchEnquiry();
  }, [id, isEdit]);

  const handleCancel = () => {
    if (isDirty && !window.confirm('Discard all unsaved changes?')) {
      return;
    }
    const currentParams = new URLSearchParams(window.location.search);
    currentParams.delete('highlightedId');
    navigate(`/sales-enquiries?${currentParams.toString()}`);
  };

  useFormKeyboardShortcuts({
    onSave: () => handleSave(),
    onCancel: handleCancel,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSave();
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
          status: status
        },
        lines: lines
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
      const currentParams = new URLSearchParams(window.location.search);
      currentParams.set('highlightedId', String(savedId));
      navigate(`/sales-enquiries?${currentParams.toString()}`);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save enquiry', 'error');
    }
  };

  const inputStyle: React.CSSProperties = {
    padding: '0.45rem 0.6rem',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    fontSize: '0.85rem',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box'
  };

  const inlineFieldRowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  };

  const inlineLabelStyle: React.CSSProperties = {
    width: '30%',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: '#475569',
    textAlign: 'left',
  };

  const inlineInputWrapperStyle: React.CSSProperties = {
    width: '70%',
  };

  const spreadsheetColumns: SpreadsheetColumn[] = [
    {
      key: 'variant_id',
      label: 'Variant / Product',
      type: 'async-select',
      options: variants.map(v => ({ value: String(v.id), label: `${v.name} (${v.sku_code || 'No SKU'})` })),
      placeholder: 'Search variant...',
      width: '60%',
      async: {
        url: '/catalogue/variants',
        searchParam: 'search',
        transform: (data: any) => {
          const list = data?.data || [];
          setVariants(prev => {
            const next = [...prev];
            list.forEach((v: any) => {
              if (!next.some(x => String(x.id) === String(v.id))) {
                next.push(v);
              }
            });
            return next;
          });
          return list.map((v: any) => ({
            value: String(v.id),
            label: `${v.name} (${v.sku_code || 'No SKU'})`
          }));
        }
      }
    },
    {
      key: 'quantity',
      label: 'Quantity',
      type: 'number',
      width: '20%',
    },
    {
      key: 'uom',
      label: 'UOM',
      type: 'select',
      width: '20%',
      options: [
        { value: 'PCS', label: 'PCS' },
        { value: 'BOX', label: 'BOX' },
        { value: 'KGS', label: 'KGS' },
        { value: 'MTR', label: 'MTR' }
      ]
    }
  ];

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
    setLines([
      ...lines,
      {
        product_id: '',
        variant_id: '',
        quantity: 1,
        uom: 'PCS'
      }
    ]);
    setIsDirty(true);
  };

  const handleRemoveRow = (index: number) => {
    setLines(lines.filter((_, idx) => idx !== index));
    setIsDirty(true);
  };

  return (
    <div style={{ padding: '1rem', fontFamily: 'Inter, system-ui, sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh', paddingBottom: '6rem' }}>
      
      {/* Sticky top action bar */}
      <div style={{
        position: 'sticky',
        top: 0,
        backgroundColor: '#ffffff',
        zIndex: 50,
        margin: '-1rem -1rem 1rem -1rem',
        padding: '0.75rem 1rem',
        borderBottom: '1px solid #e2e8f0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 2px 4px -1px rgba(0, 0, 0, 0.02)'
      }}>
        <div>
          <div style={{ fontSize: '0.75rem', color: '#6b7280', display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
            <span style={{ cursor: 'pointer' }} onClick={handleCancel}>Enquiries</span>
            <span>/</span>
            <span style={{ fontWeight: 600, color: '#111827' }}>{isEdit ? 'Edit Enquiry' : 'New Enquiry'}</span>
          </div>
          <h2 style={{ fontSize: '1rem', fontWeight: 800, margin: '0.15rem 0 0 0', color: '#0f172a' }}>
            {isEdit ? 'Edit Enquiry' : 'Create Enquiry'}
          </h2>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button variant="secondary" onClick={handleCancel}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmit}>Save Enquiry</Button>
        </div>
      </div>

      <DraftBanner
        hasDraft={hasDraft}
        draftTime={draftTime}
        onRestore={handleRestoreDraft}
        onDismiss={handleDismissDraft}
      />

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px', textAlign: 'left' }}>
        
        {/* Basic Details Info Box */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '8px',
          border: '1px solid #e2e8f0',
          padding: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}>
          <h3 style={{ fontSize: '0.85rem', fontWeight: 700, margin: 0, borderBottom: '1px solid #f1f5f9', paddingBottom: '6px', color: '#1e293b' }}>
            Customer & Enquiry Info
          </h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: isDesktop ? '1fr 1fr 1fr' : '1fr', gap: '12px' }}>
            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Enquiry No. *</label>
              <div style={inlineInputWrapperStyle}>
                <input
                  type="text"
                  required
                  value={enquiryNumber}
                  onChange={e => { setEnquiryNumber(e.target.value); setIsDirty(true); }}
                  style={inputStyle}
                  disabled={isEdit}
                />
              </div>
            </div>

            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Customer *</label>
              <div style={{ ...inlineInputWrapperStyle, display: 'flex', gap: '6px' }}>
                <Select
                  value={customerId}
                  onChange={val => { setCustomerId(String(val)); setIsDirty(true); }}
                  placeholder="Search Organisation..."
                  options={organisations.map(o => ({ value: String(o.id), label: `${o.name} (${o.code || ''})` }))}
                  async={{
                    url: '/contacts/organisations',
                    searchParam: 'search',
                    transform: (data: any) => {
                      const list = data?.data || [];
                      setOrganisations(prev => {
                        const next = [...prev];
                        list.forEach((org: any) => {
                          if (!next.some(o => String(o.id) === String(org.id))) {
                            next.push(org);
                          }
                        });
                        return next;
                      });
                      return list.map((org: any) => ({
                        value: String(org.id),
                        label: `${org.name} (${org.code || ''})`
                      }));
                    }
                  }}
                />
                <Button type="button" variant="secondary" onClick={() => setShowAddOrgModal(true)} style={{ padding: '0.45rem 0.6rem' }}>+</Button>
              </div>
            </div>

            <div style={inlineFieldRowStyle}>
              <label style={inlineLabelStyle}>Status</label>
              <div style={inlineInputWrapperStyle}>
                <Select
                  value={status}
                  onChange={val => { setStatus(String(val)); setIsDirty(true); }}
                  options={[
                    { value: 'DRAFT', label: 'Draft' },
                    { value: 'SUBMITTED', label: 'Submitted' },
                    { value: 'CONVERTED', label: 'Converted' },
                    { value: 'CLOSED', label: 'Closed' },
                    { value: 'CANCELLED', label: 'Cancelled' }
                  ]}
                />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
            <label style={{ ...inlineLabelStyle, width: '10%', marginTop: '6px' }}>Remarks</label>
            <div style={{ width: '90%' }}>
              <textarea
                value={remarks}
                onChange={e => { setRemarks(e.target.value); setIsDirty(true); }}
                placeholder="Enter internal details or client instructions..."
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.85rem',
                  minHeight: '60px',
                  outline: 'none',
                  resize: 'vertical',
                  fontFamily: 'inherit',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>
        </div>

        {/* Requested Items spreadsheet section */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '8px',
          border: '1px solid #e2e8f0',
          padding: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}>
          <h3 style={{ fontSize: '0.85rem', fontWeight: 700, margin: 0, borderBottom: '1px solid #f1f5f9', paddingBottom: '6px', color: '#1e293b' }}>
            Requested Items
          </h3>
          <SpreadsheetGrid
            columns={spreadsheetColumns}
            data={lines}
            onChange={handleSpreadsheetChange}
            onAddRow={handleAddRow}
            onRemoveRow={handleRemoveRow}
          />
        </div>

      </form>

      {/* Quick Add Org Modal */}
      <OrganisationCreateDrawer
        isOpen={showAddOrgModal}
        onClose={() => setShowAddOrgModal(false)}
        onSuccess={async (newOrgId) => {
          try {
            const orgRes = await apiClient.get(`/contacts/organisations/${newOrgId}`);
            const org = orgRes.data?.data;
            if (org) {
              setOrganisations(prev => [...prev, org]);
            }
          } catch (err) {
            console.error(err);
          }
          setCustomerId(String(newOrgId));
          setShowAddOrgModal(false);
        }}
      />

    </div>
  );
};


