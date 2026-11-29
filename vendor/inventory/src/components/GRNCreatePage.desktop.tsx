import React, { useEffect } from 'react';
import {
  ArrowLeft,
  RotateCcw,
  PackageCheck,
  Truck,
  FileText,
  ShieldCheck,
  Building2,
  RefreshCw,
  Plus,
  ExternalLink,
  Zap
} from 'lucide-react';
import { Button, Input, Select, DraftBanner } from '@geeksman/core-ui';
import { GRNCreateSubProps } from './GRNCreatePage.types';
import { EntityAttachmentsField } from './EntityAttachmentsField';
import { GRN_MEDIA_FOLDER } from '../utils/entityAttachments';

const cardStyle: React.CSSProperties = {
  backgroundColor: '#ffffff',
  borderRadius: '10px',
  border: '1px solid #e2e8f0',
  padding: '0.85rem 1.15rem',
  boxShadow: '0 1px 2px rgba(0, 0, 0, 0.03)',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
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
  letterSpacing: '0.01em',
  textTransform: 'uppercase'
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.75rem',
  fontWeight: 600,
  color: '#475569',
  marginBottom: '0.25rem'
};

const grid3Style: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
  gap: '0.85rem'
};

export const GRNCreatePageDesktop: React.FC<GRNCreateSubProps> = ({
  headerForm,
  setHeaderForm,
  updateField,
  saving,
  handleSave,
  handleCancel,
  handleClearForm,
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
  showNewSupplierForm,
  setShowNewSupplierForm,
  newSupplierName,
  setNewSupplierName,
  newSupplierCode,
  setNewSupplierCode,
  newSupplierPhone,
  setNewSupplierPhone,
  newSupplierEmail,
  setNewSupplierEmail,
  creatingSupplier,
  handleCreateSupplier,
  attachmentUrls,
  handleAttachmentChange,
  syncingAttachments,
  onSwitchToFast
}) => {
  // Keyboard shortcut: Ctrl+S or Cmd+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!saving) handleSave();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [saving, handleSave]);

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
        width: '100%',
        minHeight: '100vh',
        backgroundColor: '#f8fafc',
        padding: '0.75rem 1.5rem 3rem 1.5rem',
        boxSizing: 'border-box',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
      }}
    >
      {/* Sticky Action Header */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          backgroundColor: 'rgba(248, 250, 252, 0.95)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid #e2e8f0',
          padding: '0.35rem 0',
          marginBottom: '0.85rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem'
        }}
      >
        {/* Left: Breadcrumbs & Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexShrink: 0 }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
            <span>Inventory</span>
            <span>/</span>
            <span style={{ cursor: 'pointer', color: '#2563eb' }} onClick={handleCancel}>GRNs</span>
            <span>/</span>
            <span style={{ fontWeight: 600, color: '#0f172a' }}>New</span>
          </div>

          <span
            style={{
              backgroundColor: '#e0f2fe',
              color: '#0369a1',
              padding: '0.15rem 0.5rem',
              borderRadius: '5px',
              fontSize: '0.7rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.04em'
            }}
          >
            RECEIVING & QC
          </span>
        </div>

        {/* Center: Selected PO & Gate Entry Status Indicators */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
          {selectedPO && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                backgroundColor: '#ffffff',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                padding: '0.3rem 0.65rem',
                fontSize: '0.75rem'
              }}
            >
              <FileText size={13} color="#2563eb" />
              <span style={{ fontWeight: 600, color: '#0f172a' }}>
                {selectedPO.purchase_order_number || `PO #${selectedPO.id}`}
              </span>
              <span
                style={{
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  padding: '0.1rem 0.4rem',
                  borderRadius: '4px',
                  backgroundColor: '#dcfce7',
                  color: '#166534'
                }}
              >
                {selectedPO.status || 'APPROVED'}
              </span>
            </div>
          )}


        </div>

        {/* Right: Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexShrink: 0 }}>
          {onSwitchToFast && (
            <Button
              type="button"
              variant="secondary"
              onClick={onSwitchToFast}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', padding: '0.45rem 0.75rem', backgroundColor: '#eff6ff', borderColor: '#bfdbfe', color: '#1d4ed8' }}
            >
              <Zap size={13} color="#2563eb" /> Fast Voucher
            </Button>
          )}

          <Button
            type="button"
            variant="secondary"
            onClick={handleClearForm}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', padding: '0.45rem 0.75rem' }}
          >
            <RotateCcw size={13} /> Clear Form
          </Button>

          <Button
            type="button"
            variant="secondary"
            onClick={handleCancel}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', padding: '0.45rem 0.75rem' }}
          >
            <ArrowLeft size={13} /> Cancel
          </Button>

          <Button
            type="button"
            variant="primary"
            onClick={() => handleSave()}
            disabled={saving || !canSubmit}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.8rem', padding: '0.45rem 0.95rem' }}
          >
            <PackageCheck size={14} />
            {saving ? 'Creating GRN...' : 'Create GRN (Ctrl+S)'}
          </Button>
        </div>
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

      {/* Form Content: Stacked Cards */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave();
        }}
        style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', maxWidth: '1440px', margin: '0 auto' }}
      >
        {/* CARD 1: RECEIPT SOURCE & PROCUREMENT REFERENCE */}
        <div style={cardStyle}>
          <div style={sectionTitleStyle}>
            <FileText size={15} color="#2563eb" />
            1. Receipt Source & Procurement Reference
          </div>

          <div style={grid3Style}>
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
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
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
                          fontSize: '0.72rem',
                          cursor: loadingPOs ? 'not-allowed' : 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.2rem',
                          padding: '0 2px'
                        }}
                      >
                        <RefreshCw size={11} style={{ animation: loadingPOs ? 'spin 1s linear infinite' : 'none' }} />
                        Refresh
                      </button>
                    </div>
                    <Select
                      value={String(headerForm.source_document.entity_id || '')}
                      onChange={(val) => handlePOSelect(val)}
                      placeholder={loadingPOs ? 'Loading POs...' : 'Search & select approved PO...'}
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
            )}
          </div>

          <div style={grid3Style}>

            <div>
              <label style={labelStyle}>GRN Number (Optional)</label>
              <Input
                value={headerForm.grn_number}
                onChange={(e) => updateField('grn_number', e.target.value)}
                placeholder="Leave blank to auto-generate (e.g. GRN-00042)"
              />
            </div>

            <div>
              <label style={labelStyle}>Supplier Name</label>
              <Input
                value={headerForm.supplier_name}
                onChange={(e) => updateField('supplier_name', e.target.value)}
                placeholder="Auto-filled from PO or entered directly"
                disabled={isPO && Boolean(selectedPO)}
              />
            </div>
          </div>
        </div>

        {/* CARD 2: TRANSPORTER & CARRIER LOGISTICS */}
        <div style={cardStyle}>
          <div style={sectionTitleStyle}>
            <Truck size={15} color="#ea580c" />
            2. Carrier & Transport Details
          </div>

          <div style={grid3Style}>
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
                placeholder="e.g. VRL Logistics, SafeXpress"
              />
            </div>

            <div>
              <label style={labelStyle}>LR / Challan / Delivery Note #</label>
              <Input
                value={headerForm.challan_number || ''}
                onChange={(e) => updateField('challan_number', e.target.value)}
                placeholder="e.g. LR-9988123 / CH-5544"
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Receiving Notes / Quality Remarks</label>
            <Input
              value={headerForm.remarks || ''}
              onChange={(e) => updateField('remarks', e.target.value)}
              placeholder="e.g. Inward consignment received in good condition at Dock 3..."
            />
          </div>
        </div>

        {/* CARD 3: VENDOR ONBOARDING (IF NEEDED) */}
        {headerForm.source_mode === 'supplier' && (
          <div style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={sectionTitleStyle}>
                <Building2 size={15} color="#7c3aed" />
                3. Vendor Master Details
              </div>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setShowNewSupplierForm(!showNewSupplierForm)}
                style={{ fontSize: '0.75rem', padding: '0.25rem 0.55rem' }}
              >
                <Plus size={12} /> {showNewSupplierForm ? 'Close Quick Create' : '+ Quick Create Vendor'}
              </Button>
            </div>

            {showNewSupplierForm && (
              <div
                style={{
                  backgroundColor: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  padding: '0.85rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.65rem'
                }}
              >
                <div style={grid3Style}>
                  <div>
                    <label style={labelStyle}>New Vendor Name *</label>
                    <Input
                      value={newSupplierName}
                      onChange={(e) => setNewSupplierName(e.target.value)}
                      placeholder="e.g. Apex Industrial Supplies"
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Vendor Code (Optional)</label>
                    <Input
                      value={newSupplierCode}
                      onChange={(e) => setNewSupplierCode(e.target.value)}
                      placeholder="Auto-generated if blank"
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Phone Number</label>
                    <Input
                      value={newSupplierPhone}
                      onChange={(e) => setNewSupplierPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setShowNewSupplierForm(false)}
                    style={{ fontSize: '0.75rem' }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    onClick={handleCreateSupplier}
                    disabled={creatingSupplier || !newSupplierName.trim()}
                    style={{ fontSize: '0.75rem' }}
                  >
                    {creatingSupplier ? 'Creating...' : 'Save & Select Vendor'}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* CARD 4: DOCUMENT PROOFS & ATTACHMENTS */}
        <div style={cardStyle}>
          <div style={sectionTitleStyle}>
            <ShieldCheck size={15} color="#059669" />
            4. Delivery Challans, Invoices & Scans
          </div>

          <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b' }}>
            Upload photos of physical LR challans, vendor tax invoices, and package condition scans.
          </p>

          <EntityAttachmentsField
            folder={GRN_MEDIA_FOLDER}
            value={attachmentUrls}
            onChange={handleAttachmentChange}
            syncing={syncingAttachments}
            label="GRN Attachments & Challan Scans"
          />
        </div>
      </form>
    </div>
  );
};
