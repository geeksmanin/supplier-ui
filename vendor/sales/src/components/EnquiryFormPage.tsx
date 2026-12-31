import React from 'react';
import {
  Button,
  Input,
  Select,
  ConfirmModal,
  useMediaQuery,
  DraftBanner,
  SpreadsheetGrid,
  SpreadsheetColumn,
} from '@geeksman/core-ui';
import { OrganisationCreateDrawer } from '@geeksman/contacts';
import { useEnquiryFormPage } from '../hooks/useEnquiryFormPage';

export const EnquiryFormPage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const {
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
  } = useEnquiryFormPage();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSave();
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
        onSuccess={handleOrgCreated}
      />

      <ConfirmModal
        isOpen={showDiscardConfirm}
        onCancel={() => setShowDiscardConfirm(false)}
        onConfirm={confirmDiscard}
        title="Discard Unsaved Changes?"
        message="You have unsaved changes. Are you sure you want to leave without saving?"
        confirmText="Discard"
        variant="danger"
      />

    </div>
  );
};


