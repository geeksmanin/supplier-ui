import React from 'react';
import { FastVoucherEntryLayout } from '@geeksman/core-ui';
import { LayoutTemplate, Truck, Hash, Building2 } from 'lucide-react';
import type { GrnFastFormPageViewProps } from './GrnFastFormPage.types';

export type GrnFastFormPageDesktopProps = GrnFastFormPageViewProps;

export const GrnFastFormPageDesktop: React.FC<GrnFastFormPageDesktopProps> = ({
  onSwitchToClassic,
  selectedSupplier,
  setSelectedSupplier,
  supplierOptions,
  items,
  voucherDate,
  setVoucherDate,
  grnNumber,
  sourceDocNumber,
  setSourceDocNumber,
  vehicleNumber,
  setVehicleNumber,
  transporterName,
  setTransporterName,
  challanNumber,
  setChallanNumber,
  challanDate,
  setChallanDate,
  remarks,
  setRemarks,
  isSaving,
  isDirty,
  summary,
  handleAddItem,
  handleUpdateItem,
  handleRemoveItem,
  handleClearForm,
  handleSaveVoucher,
  handleRestoreDraft,
  onCancel,
}) => {

  // Secondary Details Drawer (F3)
  const renderMoreDetailsDrawer = (isOpen: boolean, onClose: () => void) => {
    if (!isOpen) return null;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '0.25rem 0' }}>
      {/* Source PO Reference */}
      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
          Source PO / Document Reference
        </label>
        <div style={{ position: 'relative' }}>
          <Hash size={14} style={{ position: 'absolute', left: '0.6rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            type="text"
            placeholder="e.g. PO-2026-0089"
            value={sourceDocNumber}
            onChange={(e) => setSourceDocNumber(e.target.value)}
            style={{
              width: '100%',
              padding: '0.45rem 0.6rem 0.45rem 2rem',
              fontSize: '0.8125rem',
              border: '1px solid #cbd5e1',
              borderRadius: '6px',
              outline: 'none',
              boxSizing: 'border-box'
            }}
          />
        </div>
      </div>

      {/* Vehicle & Transporter Details */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
            Vehicle Number
          </label>
          <div style={{ position: 'relative' }}>
            <Truck size={14} style={{ position: 'absolute', left: '0.6rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              type="text"
              placeholder="e.g. MH-12-AB-1234"
              value={vehicleNumber}
              onChange={(e) => setVehicleNumber(e.target.value)}
              style={{
                width: '100%',
                padding: '0.45rem 0.6rem 0.45rem 2rem',
                fontSize: '0.8125rem',
                border: '1px solid #cbd5e1',
                borderRadius: '6px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
            Transporter Name
          </label>
          <div style={{ position: 'relative' }}>
            <Building2 size={14} style={{ position: 'absolute', left: '0.6rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              type="text"
              placeholder="e.g. VRL Logistics"
              value={transporterName}
              onChange={(e) => setTransporterName(e.target.value)}
              style={{
                width: '100%',
                padding: '0.45rem 0.6rem 0.45rem 2rem',
                fontSize: '0.8125rem',
                border: '1px solid #cbd5e1',
                borderRadius: '6px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>
        </div>
      </div>

      {/* Challan Number & Date */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
            Vendor Challan #
          </label>
          <input
            type="text"
            placeholder="e.g. DC-9910"
            value={challanNumber}
            onChange={(e) => setChallanNumber(e.target.value)}
            style={{
              width: '100%',
              padding: '0.45rem 0.6rem',
              fontSize: '0.8125rem',
              border: '1px solid #cbd5e1',
              borderRadius: '6px',
              outline: 'none',
              boxSizing: 'border-box'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
            Challan Date
          </label>
          <input
            type="date"
            value={challanDate}
            onChange={(e) => setChallanDate(e.target.value)}
            style={{
              width: '100%',
              padding: '0.45rem 0.6rem',
              fontSize: '0.8125rem',
              border: '1px solid #cbd5e1',
              borderRadius: '6px',
              outline: 'none',
              boxSizing: 'border-box'
            }}
          />
        </div>
      </div>

      {/* Receiver Remarks */}
      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>
          Receiving Remarks / Notes
        </label>
        <textarea
          rows={3}
          placeholder="Unloading dock notes, package condition, visual QC observations..."
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          style={{
            width: '100%',
            padding: '0.5rem 0.6rem',
            fontSize: '0.8125rem',
            border: '1px solid #cbd5e1',
            borderRadius: '6px',
            outline: 'none',
            boxSizing: 'border-box',
            resize: 'vertical',
            fontFamily: 'inherit'
          }}
        />
      </div>

      <button
        type="button"
        onClick={onClose}
        style={{
          marginTop: '0.5rem',
          padding: '8px 12px',
          backgroundColor: '#2563eb',
          color: '#ffffff',
          borderRadius: '6px',
          fontWeight: 700,
          fontSize: '0.8125rem',
          border: 'none',
          cursor: 'pointer',
        }}
      >
        Done (Esc)
      </button>
    </div>
  );
};

  const moreDetailsCount = (sourceDocNumber ? 1 : 0) + (vehicleNumber ? 1 : 0) + (challanNumber ? 1 : 0) + (remarks ? 1 : 0);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100vh' }}>
      {/* Top Toggle Bar: Option to Switch back to Classic Form */}
      {onSwitchToClassic && (
        <div
          style={{
            position: 'absolute',
            top: '12px',
            right: '180px',
            zIndex: 45,
          }}
        >
          <button
            type="button"
            onClick={onSwitchToClassic}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 10px',
              borderRadius: '6px',
              border: '1.5px solid #cbd5e1',
              backgroundColor: '#ffffff',
              fontSize: '0.78rem',
              fontWeight: 700,
              color: '#334155',
              cursor: 'pointer',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
            }}
            title="Switch to classic multi-step form"
          >
            <LayoutTemplate size={13} color="#2563eb" />
            <span>Classic Form</span>
          </button>
        </div>
      )}

      {/* Reusable Fast Voucher Desktop Layout */}
      <FastVoucherEntryLayout
        voucherType="GRN"
        documentTitle="Goods Received Note (GRN)"
        voucherNumber={grnNumber || 'GRN-NEW'}
        voucherDate={voucherDate}
        onVoucherDateChange={setVoucherDate}
        status="DRAFT"
        partyConfig={{
          label: 'Supplier / Vendor',
          placeholder: 'Search supplier by name, code or GSTIN [F2]...',
          options: supplierOptions,
        }}
        catalogConfig={{
          searchEndpoint: '/catalogue/variants',
          searchParams: { is_active: true, limit: 40 },
          placeholder: 'Scan barcode or search incoming variants [Ctrl+K]...',
        }}
        batchMode="create"
        pricingConfig={{
          mode: 'manual',
          allowRateOverride: true,
        }}
        selectedParty={selectedSupplier}
        onPartySelect={setSelectedSupplier}
        items={items}
        onAddItem={handleAddItem}
        onUpdateItem={handleUpdateItem}
        onRemoveItem={handleRemoveItem}
        summary={summary}
        isDirty={isDirty}
        onSave={handleSaveVoucher}
        onCancel={onCancel}
        isSaving={isSaving}
        saveButtonLabel="Create GRN (F10)"
        enableBillParking={true}
        onClearForm={handleClearForm}
        draftKey="inventory-grn-fast-draft"
        moreDetails={{
          sourceDocNumber,
          vehicleNumber,
          transporterName,
          challanNumber,
          challanDate,
          remarks,
        }}
        onRestoreDraft={handleRestoreDraft}
        moreDetailsBadgeCount={moreDetailsCount}
        renderMoreDetailsDrawer={renderMoreDetailsDrawer}
      />
    </div>
  );
};
