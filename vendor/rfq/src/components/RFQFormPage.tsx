import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  useToast, 
  Button, 
  Select, 
  ConfirmModal,
  useMediaQuery,
  useFormKeyboardShortcuts,
  useFormDraft,
  DraftBanner
} from '@geeksman/core-ui';
import { useRFQForm } from '../hooks/useRFQForm';

export const RFQFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const isEdit = !!id;

  // Form states
  const [rfqNumber, setRfqNumber] = useState('');
  const [companyId, setCompanyId] = useState(1);
  const [branchId, setBranchId] = useState(1);
  const [requestedBy, setRequestedBy] = useState(1);
  const [status, setStatus] = useState('DRAFT');

  const { fetchRFQ, saveRFQ } = useRFQForm();
  const [isDirty, setIsDirty] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

  const formData = {
    rfq_number: rfqNumber,
    company_id: companyId,
    branch_id: branchId,
    requested_by: requestedBy,
    status
  };

  const { hasDraft, draftTime, handleRestoreDraft, handleDismissDraft, handleClearDraft } = useFormDraft({
    formKey: 'rfq-new',
    formData,
    isEdit,
    onRestore: (draftData) => {
      if (draftData.rfq_number) setRfqNumber(draftData.rfq_number);
      if (draftData.company_id) setCompanyId(draftData.company_id);
      if (draftData.branch_id) setBranchId(draftData.branch_id);
      if (draftData.requested_by) setRequestedBy(draftData.requested_by);
      if (draftData.status) setStatus(draftData.status);
      showToast('Draft restored successfully', 'info');
    },
  });

  useEffect(() => {
    if (!isEdit) {
      setRfqNumber(`RFQ-${Math.floor(Date.now() / 1000)}`);
      return;
    }
    const loadRFQ = async () => {
      try {
        const rfq = await fetchRFQ(id!);
        if (rfq) {
          setRfqNumber(rfq.rfq_number || '');
          setCompanyId(rfq.company_id || 1);
          setBranchId(rfq.branch_id || 1);
          setRequestedBy(rfq.requested_by || 1);
          setStatus(rfq.status || 'DRAFT');
        }
      } catch (err) {
        showToast('Failed to load RFQ', 'error');
      }
    };
    loadRFQ();
  }, [id, isEdit, fetchRFQ]);

  const proceedCancel = () => {
    const currentParams = new URLSearchParams(window.location.search);
    currentParams.delete('highlightedId');
    navigate(`/rfqs?${currentParams.toString()}`);
  };

  const handleCancel = () => {
    if (isDirty) {
      setShowDiscardConfirm(true);
      return;
    }
    proceedCancel();
  };

  useFormKeyboardShortcuts({
    onSave: () => handleSave(),
    onCancel: handleCancel
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSave();
  };

  const handleSave = async () => {
    try {
      const payload = {
        rfq_number: rfqNumber,
        company_id: Number(companyId),
        branch_id: Number(branchId),
        requested_by: Number(requestedBy),
        status: status
      };

      const savedId = await saveRFQ(isEdit ? id : undefined, payload);
      if (isEdit) {
        showToast('RFQ updated successfully', 'success');
      } else {
        showToast('RFQ created successfully', 'success');
        handleClearDraft();
      }
      setIsDirty(false);
      const currentParams = new URLSearchParams(window.location.search);
      currentParams.set('highlightedId', String(savedId));
      navigate(`/rfqs?${currentParams.toString()}`);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save RFQ', 'error');
    }
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    padding: '1.5rem',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
  };

  const inputStyle: React.CSSProperties = {
    padding: '0.65rem 0.75rem',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '0.9rem',
    outline: 'none',
    width: '100%',
    maxWidth: '480px',
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'Inter, system-ui, sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh', paddingBottom: '6rem' }}>
      
      {/* Sticky top action bar */}
      <div style={{
        position: 'sticky',
        top: 0,
        backgroundColor: '#ffffff',
        zIndex: 50,
        margin: '-2rem -2rem 2rem -2rem',
        padding: '1rem 2rem',
        borderBottom: '1px solid #e2e8f0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02)'
      }}>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#6b7280', display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
            <span style={{ cursor: 'pointer' }} onClick={handleCancel}>RFQs</span>
            <span>/</span>
            <span style={{ fontWeight: 600, color: '#111827' }}>{isEdit ? 'Edit RFQ' : 'New RFQ'}</span>
          </div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0.25rem 0 0 0', color: '#0f172a' }}>
            {isEdit ? 'Edit RFQ' : 'Create RFQ'}
          </h2>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Button variant="secondary" onClick={handleCancel}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmit}>Save RFQ</Button>
        </div>
      </div>

      <DraftBanner
        hasDraft={hasDraft}
        draftTime={draftTime}
        onRestore={handleRestoreDraft}
        onDismiss={handleDismissDraft}
      />

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: isDesktop ? '2fr 1fr' : '1fr', gap: '2rem' }}>
          
          {/* Left Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={cardStyle}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem', marginBottom: '1.25rem', color: '#1e293b' }}>
                RFQ Information
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', textAlign: 'left' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '0.4rem' }}>RFQ Number *</label>
                  <input
                    type="text"
                    required
                    value={rfqNumber}
                    onChange={e => { setRfqNumber(e.target.value); setIsDirty(true); }}
                    style={inputStyle}
                    disabled={isEdit}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: isDesktop ? '1fr 1fr' : '1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '0.4rem' }}>Company ID</label>
                    <input
                      type="number"
                      value={companyId}
                      onChange={e => { setCompanyId(Number(e.target.value)); setIsDirty(true); }}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '0.4rem' }}>Branch ID</label>
                    <input
                      type="number"
                      value={branchId}
                      onChange={e => { setBranchId(Number(e.target.value)); setIsDirty(true); }}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '0.4rem' }}>Requested By (User ID) *</label>
                  <input
                    type="number"
                    required
                    value={requestedBy}
                    onChange={e => { setRequestedBy(Number(e.target.value)); setIsDirty(true); }}
                    style={inputStyle}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={cardStyle}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem', marginBottom: '1.25rem', color: '#1e293b' }}>
                Status Configuration
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', textAlign: 'left' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '0.4rem' }}>Status</label>
                  <Select
                    value={status}
                    onChange={val => { setStatus(String(val)); setIsDirty(true); }}
                    options={[
                      { value: 'DRAFT', label: 'Draft' },
                      { value: 'PENDING_APPROVAL', label: 'Pending Approval' },
                      { value: 'APPROVED', label: 'Approved' }
                    ]}
                  />
                </div>
              </div>
            </div>
          </div>
          
        </div>
      </form>
      <ConfirmModal
        isOpen={showDiscardConfirm}
        title="Discard Unsaved Changes"
        message="Discard all unsaved changes?"
        confirmText="Discard"
        variant="danger"
        onConfirm={() => {
          setShowDiscardConfirm(false);
          proceedCancel();
        }}
        onCancel={() => setShowDiscardConfirm(false)}
      />
    </div>
  );
};
