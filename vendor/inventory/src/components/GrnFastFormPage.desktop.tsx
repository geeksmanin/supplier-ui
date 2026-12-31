import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  FastVoucherEntryLayout, 
  VoucherLineItem, 
  VoucherPartyOption, 
  VoucherSummary,
  useToast,
  apiClient 
} from '@geeksman/core-ui';
import { LayoutTemplate, Calendar, Truck, FileText, Info, Hash, Building2, PackageCheck } from 'lucide-react';
import { createGRNRecord, upsertGRNItem } from '../hooks/useGRNItems';

export interface GrnFastFormPageDesktopProps {
  onSwitchToClassic?: () => void;
}

export const GrnFastFormPageDesktop: React.FC<GrnFastFormPageDesktopProps> = ({
  onSwitchToClassic,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  // Core Header State
  const [selectedSupplier, setSelectedSupplier] = useState<VoucherPartyOption | null>(null);
  const [supplierOptions, setSupplierOptions] = useState<VoucherPartyOption[]>([]);
  const [items, setItems] = useState<VoucherLineItem[]>([]);
  const [voucherDate, setVoucherDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [grnNumber, setGrnNumber] = useState<string>('');
  
  // Secondary Logistics / Source Details
  const [sourceDocNumber, setSourceDocNumber] = useState<string>('');
  const [vehicleNumber, setVehicleNumber] = useState<string>('');
  const [transporterName, setTransporterName] = useState<string>('');
  const [challanNumber, setChallanNumber] = useState<string>('');
  const [challanDate, setChallanDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [remarks, setRemarks] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);

  // Financial Summary State
  const [summary, setSummary] = useState<VoucherSummary>({
    subtotal: 0,
    discount_total: 0,
    shipping_charges: 0,
    tax_breakup: { cgst: 0, sgst: 0, igst: 0 },
    tax_total: 0,
    round_off: 0,
    grand_total: 0,
  });

  // 1. Fetch Suppliers from Contacts Module
  useEffect(() => {
    let isMounted = true;
    const loadSuppliers = async () => {
      try {
        const res = await apiClient.get('/contacts/organisations', {
          params: { is_active: true, page: 1, limit: 1000 }
        }).catch(async () => {
          return await apiClient.get('/contacts/vendors', { params: { limit: 1000 } });
        });

        const raw = res.data?.data || res.data || [];
        if (isMounted && Array.isArray(raw)) {
          const mapped: VoucherPartyOption[] = raw.map((s: any) => ({
            value: String(s.id),
            label: s.name || s.display_name || s.company_name || `Supplier #${s.id}`,
            gstin: s.gstin || s.tax_id || s.tax_number,
            phone: s.phone || s.contact_number,
            state: s.state,
            state_code: s.state_code,
            meta: s,
          }));
          setSupplierOptions(mapped);
        }
      } catch (err) {
        console.error('Failed to load suppliers for fast GRN voucher:', err);
      }
    };
    loadSuppliers();
    return () => { isMounted = false; };
  }, []);

  // Hydrate query params (?po_id=)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const poParam = params.get('po_id');
    if (poParam) {
      setSourceDocNumber(params.get('source_number') || `PO #${poParam}`);
    }
  }, [location.search]);

  // Handle Add Item
  const handleAddItem = useCallback((newItem: VoucherLineItem) => {
    setItems(prev => [...prev, newItem]);
  }, []);

  // Handle Update Item
  const handleUpdateItem = useCallback((index: number, updatedItem: VoucherLineItem) => {
    setItems(prev => {
      const next = [...prev];
      next[index] = updatedItem;
      return next;
    });
  }, []);

  // Handle Remove Item
  const handleRemoveItem = useCallback((index: number) => {
    setItems(prev => prev.filter((_, idx) => idx !== index));
  }, []);

  // Form Reset / Clear
  const handleClearForm = useCallback(() => {
    setSelectedSupplier(null);
    setItems([]);
    setGrnNumber('');
    setSourceDocNumber('');
    setVehicleNumber('');
    setTransporterName('');
    setChallanNumber('');
    setRemarks('');
    setVoucherDate(new Date().toISOString().slice(0, 10));
    setChallanDate(new Date().toISOString().slice(0, 10));
  }, []);

  // Save GRN Voucher (F10)
  const handleSaveVoucher = async () => {
    if (!selectedSupplier) {
      showToast('Please select a Supplier (F2) before saving the GRN', 'warning');
      return;
    }
    if (items.length === 0) {
      showToast('Please add at least one received item row before saving', 'warning');
      return;
    }

    setIsSaving(true);
    try {
      const grnPayload: Record<string, unknown> = {
        source_mode: sourceDocNumber ? 'document' : 'supplier',
        supplier_id: Number(selectedSupplier.value),
        supplier_name: selectedSupplier.label,
        remarks: remarks.trim() || undefined,
        challan_number: challanNumber.trim() || undefined,
        challan_date: challanDate || undefined,
        transporter_name: transporterName.trim() || undefined,
        vehicle_number: vehicleNumber.trim() || undefined,
      };

      if (grnNumber.trim()) {
        grnPayload.grn_number = grnNumber.trim();
      }

      if (sourceDocNumber.trim()) {
        grnPayload.source_document = {
          entity_type: 'purchase_order',
          entity_id: sourceDocNumber.trim(),
          display_entity_id: sourceDocNumber.trim(),
        };
      }

      // Step 1: Create GRN header
      const createRes = await createGRNRecord(grnPayload);
      const grnId = createRes.data?.data?.id;
      if (!grnId) throw new Error('GRN created but no ID returned');

      // Step 2: Put received line items
      for (const item of items) {
        try {
          await upsertGRNItem(grnId, {
            variant_id: String(item.variant_id),
            sku_code: item.sku_code || item.product_name,
            quantity: Number(item.quantity) || 1,
            qc_type: 'pass',
            comments: item.remarks || (item.batch_code ? `Batch: ${item.batch_code}` : null),
          });
        } catch (itemErr: any) {
          console.warn(`Failed to put item ${item.product_name} on GRN ${grnId}:`, itemErr);
        }
      }

      showToast(`GRN created successfully with ${items.length} item(s)!`, 'success');
      handleClearForm();

      // Step 3: Redirect with highlightedId
      const listSearch = location.search ? `${location.search}&highlightedId=${grnId}` : `?highlightedId=${grnId}`;
      navigate(`/inventory-grn${listSearch}`, { replace: true });
    } catch (err: any) {
      console.error('Failed to create GRN:', err);
      const msg = err.response?.data?.error?.message || err.response?.data?.message || err.message || 'Failed to save GRN';
      showToast(msg, 'error');
    } finally {
      setIsSaving(false);
    }
  };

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
        isDirty={
          items.length > 0 ||
          Boolean(selectedSupplier) ||
          Boolean(sourceDocNumber.trim()) ||
          Boolean(vehicleNumber.trim()) ||
          Boolean(remarks.trim())
        }
        onSave={handleSaveVoucher}
        onCancel={() => navigate('/inventory-grn')}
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
        onRestoreDraft={(draft) => {
          if (draft.selectedParty) setSelectedSupplier(draft.selectedParty);
          if (draft.voucherDate) setVoucherDate(draft.voucherDate);
          if (Array.isArray(draft.items)) setItems(draft.items);
          if (draft.moreDetails) {
            if (draft.moreDetails.sourceDocNumber) setSourceDocNumber(draft.moreDetails.sourceDocNumber);
            if (draft.moreDetails.vehicleNumber) setVehicleNumber(draft.moreDetails.vehicleNumber);
            if (draft.moreDetails.transporterName) setTransporterName(draft.moreDetails.transporterName);
            if (draft.moreDetails.challanNumber) setChallanNumber(draft.moreDetails.challanNumber);
            if (draft.moreDetails.challanDate) setChallanDate(draft.moreDetails.challanDate);
            if (draft.moreDetails.remarks) setRemarks(draft.moreDetails.remarks);
          }
        }}
        moreDetailsBadgeCount={moreDetailsCount}
        renderMoreDetailsDrawer={renderMoreDetailsDrawer}
      />
    </div>
  );
};
