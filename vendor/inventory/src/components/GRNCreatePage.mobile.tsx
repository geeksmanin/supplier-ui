import React from 'react';
import {
  ArrowLeft,
  PackageCheck,
  FileText,
  Truck,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { Button, Input, Select, DraftBanner } from '@geeksman/core-ui';
import { GRNCreateSubProps } from './GRNCreatePage.types';
import { EntityAttachmentsField } from './EntityAttachmentsField';
import { GRN_MEDIA_FOLDER } from '../utils/entityAttachments';

const cardStyle: React.CSSProperties = {
  backgroundColor: '#ffffff',
  borderRadius: '12px',
  border: '1px solid #e2e8f0',
  padding: '1.1rem',
  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.85rem',
  width: '100%',
  boxSizing: 'border-box'
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: '0.85rem',
  fontWeight: 700,
  color: '#0f172a',
  display: 'flex',
  alignItems: 'center',
  gap: '0.45rem',
  borderBottom: '1px solid #f1f5f9',
  paddingBottom: '0.45rem',
  textTransform: 'uppercase'
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.8rem',
  fontWeight: 600,
  color: '#475569',
  marginBottom: '0.35rem'
};

export const GRNCreatePageMobile: React.FC<GRNCreateSubProps> = ({
  headerForm,
  setHeaderForm,
  updateField,
  saving,
  handleSave,
  handleCancel,
  hasDraft,
  draftTime,
  handleRestoreDraft,
  handleDismissDraft,
  purchaseOrders,
  loadingPOs,
  handleRefreshPOs,
  selectedPO,
  handlePOSelect,
  suppliers,
  attachmentUrls,
  handleAttachmentChange,
  syncingAttachments
}) => {
  const poOptions = React.useMemo(() => [
    { value: '', label: 'Select Purchase Order...' },
    ...purchaseOrders.map((p) => ({
      value: String(p.id),
      label: `${p.purchase_order_number || `PO #${p.id}`} — ${p.supplier_name || 'Vendor'} (${p.status})`
    }))
  ], [purchaseOrders]);


  const supplierOptions = React.useMemo(() => [
    { value: '', label: 'Select Supplier / Vendor...' },
    ...suppliers.map((s) => ({
      value: String(s.id),
      label: s.display_name || s.name || s.company_name || `Supplier #${s.id}`
    }))
  ], [suppliers]);

  const isPO = headerForm.source_mode === 'document' && headerForm.source_document.entity_type === 'purchase_order';
  const canSubmit = headerForm.source_mode === 'supplier'
    ? Boolean(headerForm.supplier_name.trim())
    : isPO
      ? Boolean(headerForm.source_document.entity_id)
      : Boolean(headerForm.source_document.display_entity_id.trim());

  return (
    <div
      style={{
        padding: '0.85rem',
        paddingBottom: '6rem',
        backgroundColor: '#f8fafc',
        minHeight: '100vh',
        boxSizing: 'border-box'
      }}
    >
      {/* Mobile Top Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '0.85rem'
        }}
      >
        <button
          type="button"
          onClick={handleCancel}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            background: 'none',
            border: 'none',
            color: '#2563eb',
            fontSize: '0.875rem',
            fontWeight: 600,
            cursor: 'pointer',
            padding: 0
          }}
        >
          <ArrowLeft size={16} /> Back to GRNs
        </button>

        <span
          style={{
            fontSize: '0.7rem',
            fontWeight: 700,
            padding: '0.2rem 0.55rem',
            borderRadius: '6px',
            backgroundColor: '#eff6ff',
            color: '#2563eb',
            border: '1px solid #bfdbfe'
          }}
        >
          RECEIVING & QC
        </span>
      </div>

      {/* Unsaved Draft Banner */}
      {hasDraft && (
        <div style={{ marginBottom: '0.85rem' }}>
          <DraftBanner
            draftTime={draftTime}
            onRestore={handleRestoreDraft}
            onDiscard={handleDismissDraft}
          />
        </div>
      )}

      {/* Stacked Form Cards */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave();
        }}
        style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
      >
        {/* CARD 1: PROCUREMENT REFERENCE */}
        <div style={cardStyle}>
          <div style={sectionTitleStyle}>
            <FileText size={15} color="#2563eb" />
            1. Receipt Reference
          </div>

          <div>
            <label style={labelStyle}>Receipt Source *</label>
            <Select
              value={headerForm.source_mode}
              onChange={(val) => updateField('source_mode', String(val) as any)}
              options={[
                { value: 'document', label: 'Reference Document (PO / Transfer)' },
                { value: 'supplier', label: 'Direct Supplier Inward' }
              ]}
            />
          </div>

          {headerForm.source_mode === 'document' ? (
            <>
              <div>
                <label style={labelStyle}>Document Type *</label>
                <Select
                  value={headerForm.source_document.entity_type}
                  onChange={(val) =>
                    updateField('source_document', {
                      ...headerForm.source_document,
                      entity_type: String(val) as any
                    })
                  }
                  options={[
                    { value: 'purchase_order', label: 'Purchase Order' },
                    { value: 'transfer_note', label: 'Transfer Note' }
                  ]}
                />
              </div>

              {isPO ? (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <label style={{ ...labelStyle, marginBottom: 0 }}>Approved Purchase Order *</label>
                    <button
                      type="button"
                      onClick={handleRefreshPOs}
                      disabled={loadingPOs}
                      title="Refresh Purchase Orders"
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#2563eb',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        cursor: loadingPOs ? 'not-allowed' : 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        padding: '2px 4px'
                      }}
                    >
                      <RefreshCw size={12} style={{ animation: loadingPOs ? 'spin 1s linear infinite' : 'none' }} />
                      Refresh
                    </button>
                  </div>
                  <Select
                    value={String(headerForm.source_document.entity_id || '')}
                    onChange={(val) => handlePOSelect(val)}
                    placeholder={loadingPOs ? 'Loading POs...' : 'Select Purchase Order...'}
                    options={poOptions}
                    clearable
                  />
                </div>
              ) : (
                <div>
                  <label style={labelStyle}>Transfer Note ID *</label>
                  <Input
                    value={headerForm.source_document.display_entity_id}
                    onChange={(e) =>
                      updateField('source_document', {
                        ...headerForm.source_document,
                        display_entity_id: e.target.value,
                        entity_id: e.target.value
                      })
                    }
                    placeholder="e.g. TR-2026-0042"
                  />
                </div>
              )}
            </>
          ) : (
            <>
              <div>
                <label style={labelStyle}>Supplier / Vendor *</label>
                <Select
                  value={headerForm.supplier_id || ''}
                  onChange={(val) => {
                    const selected = Array.isArray(val) ? val[0] : val;
                    const matched = suppliers.find((s) => String(s.id) === String(selected));
                    if (matched) {
                      updateField('supplier_id', String(matched.id));
                      updateField('supplier_name', matched.display_name || matched.name || matched.company_name);
                    } else {
                      updateField('supplier_id', '');
                    }
                  }}
                  placeholder="Select vendor..."
                  options={supplierOptions}
                  clearable
                />
              </div>

              <div>
                <label style={labelStyle}>Supplier Name</label>
                <Input
                  value={headerForm.supplier_name}
                  onChange={(e) => updateField('supplier_name', e.target.value)}
                  placeholder="Auto-filled from PO or entered directly"
                />
              </div>
            </>
          )}


          <div>
            <label style={labelStyle}>GRN Number</label>
            <Input
              value={headerForm.grn_number}
              onChange={(e) => updateField('grn_number', e.target.value)}
              placeholder="Leave blank to auto-generate"
            />
          </div>
        </div>

        {/* CARD 2: CARRIER & LOGISTICS */}
        <div style={cardStyle}>
          <div style={sectionTitleStyle}>
            <Truck size={15} color="#ea580c" />
            2. Transport Details
          </div>

          <div>
            <label style={labelStyle}>Vehicle Number</label>
            <Input
              value={headerForm.vehicle_number || ''}
              onChange={(e) => updateField('vehicle_number', e.target.value)}
              placeholder="e.g. KA-01-AB-1234"
            />
          </div>

          <div>
            <label style={labelStyle}>Transporter Company</label>
            <Input
              value={headerForm.transporter_name || ''}
              onChange={(e) => updateField('transporter_name', e.target.value)}
              placeholder="e.g. VRL Logistics"
            />
          </div>

          <div>
            <label style={labelStyle}>LR / Challan Number</label>
            <Input
              value={headerForm.challan_number || ''}
              onChange={(e) => updateField('challan_number', e.target.value)}
              placeholder="e.g. LR-9988123"
            />
          </div>
        </div>

        {/* CARD 3: ATTACHMENTS */}
        <div style={cardStyle}>
          <div style={sectionTitleStyle}>
            <ShieldCheck size={15} color="#059669" />
            3. Challans & Photo Scans
          </div>

          <EntityAttachmentsField
            folder={GRN_MEDIA_FOLDER}
            value={attachmentUrls}
            onChange={handleAttachmentChange}
            syncing={syncingAttachments}
            label="Challans / Invoices"
          />
        </div>
      </form>

      {/* Sticky Bottom Action Bar */}
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: '#ffffff',
          borderTop: '1px solid #e2e8f0',
          padding: '0.75rem 1rem',
          display: 'flex',
          gap: '0.75rem',
          zIndex: 40,
          boxShadow: '0 -2px 10px rgba(0,0,0,0.05)'
        }}
      >
        <Button
          type="button"
          variant="secondary"
          onClick={handleCancel}
          style={{ flex: 1 }}
        >
          Cancel
        </Button>
        <Button
          type="button"
          variant="primary"
          onClick={() => handleSave()}
          disabled={saving || !canSubmit}
          style={{ flex: 2, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem' }}
        >
          <PackageCheck size={16} />
          {saving ? 'Creating GRN...' : 'Create GRN'}
        </Button>
      </div>
    </div>
  );
};
