import React, { useState, useEffect } from 'react';
import { apiClient, Button, Input, Select, SelectOption, useToast } from '@geeksman/core-ui';
import { X, Send, ArrowRightLeft, PackagePlus, SlidersHorizontal } from 'lucide-react';
import { StockDimensionType } from './StockLedgerView.types';

export interface QuickStockVoucherModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  dimensionType?: StockDimensionType;
  activeAccountCode?: string;
  locationsList: SelectOption[];
  suppliersList: SelectOption[];
  customersList: SelectOption[];
  variantsList: SelectOption[];
}

type VoucherActionType = 'TRANSFER' | 'INWARD_RECEIPT' | 'ADJUSTMENT';

export const QuickStockVoucherModal: React.FC<QuickStockVoucherModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  dimensionType,
  activeAccountCode,
  locationsList,
  suppliersList,
  customersList,
  variantsList,
}) => {
  const { showToast } = useToast();
  const [actionType, setActionType] = useState<VoucherActionType>('TRANSFER');
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [variantId, setVariantId] = useState('');
  const [fromLocationId, setFromLocationId] = useState('');
  const [toLocationId, setToLocationId] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [batchCode, setBatchCode] = useState('DEFAULT');
  const [quantity, setQuantity] = useState<number>(1);
  const [costPrice, setCostPrice] = useState<number>(0);
  const [poNumber, setPoNumber] = useState('');
  const [serialsText, setSerialsText] = useState('');
  const [narration, setNarration] = useState('');
  const [adjustmentDirection, setAdjustmentDirection] = useState<'GAIN' | 'LOSS'>('GAIN');

  // Pre-fill based on active dimension context
  useEffect(() => {
    if (!isOpen) return;

    // Reset defaults
    setVariantId(variantsList[0]?.value ? String(variantsList[0].value) : '');
    setQuantity(1);
    setBatchCode('DEFAULT');
    setSerialsText('');
    setNarration('');

    const cleanCode = (activeAccountCode || '').replace(/^(LOC-|GATE-|QC-|DMG-|SUPP-|CUST-)/, '');

    if (dimensionType === 'SUPPLIERS') {
      setActionType('INWARD_RECEIPT');
      setSupplierId(cleanCode || (suppliersList[0]?.value ? String(suppliersList[0].value) : ''));
      setToLocationId(locationsList[0]?.value ? String(locationsList[0].value) : '');
    } else if (dimensionType === 'CUSTOMERS') {
      setActionType('TRANSFER');
      setFromLocationId(locationsList[0]?.value ? String(locationsList[0].value) : '');
      setToLocationId(locationsList[1]?.value ? String(locationsList[1].value) : '');
    } else {
      // LOCATIONS
      setActionType('TRANSFER');
      setFromLocationId(cleanCode || (locationsList[0]?.value ? String(locationsList[0].value) : ''));
      const otherLoc = locationsList.find((l) => String(l.value) !== cleanCode);
      setToLocationId(otherLoc?.value ? String(otherLoc.value) : '');
    }
  }, [isOpen, dimensionType, activeAccountCode, locationsList, suppliersList, variantsList]);

  if (!isOpen) return null;

  const parseSerialNumbers = (): string[] => {
    return serialsText
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!variantId) {
      showToast('Please select an item variant', 'error');
      return;
    }
    if (quantity <= 0) {
      showToast('Quantity must be greater than zero', 'error');
      return;
    }

    const serials = parseSerialNumbers();
    if (serials.length > 0 && serials.length !== quantity) {
      showToast(`Serial count (${serials.length}) does not match quantity (${quantity})`, 'error');
      return;
    }

    setSubmitting(true);
    try {
      if (actionType === 'TRANSFER') {
        if (!fromLocationId || !toLocationId) {
          showToast('Source and destination locations are required', 'error');
          setSubmitting(false);
          return;
        }
        if (fromLocationId === toLocationId) {
          showToast('Source and destination locations cannot be identical', 'error');
          setSubmitting(false);
          return;
        }

        await apiClient.post('/inventory/transfers/internal', {
          variant_id: variantId,
          from_location_id: fromLocationId,
          to_location_id: toLocationId,
          batch_code: batchCode || 'DEFAULT',
          quantity: Number(quantity),
          serial_numbers: serials,
          narration: narration || `Transfer ${quantity} from ${fromLocationId} to ${toLocationId}`,
        });
        showToast('Stock transfer posted successfully', 'success');
      } else if (actionType === 'INWARD_RECEIPT') {
        if (!toLocationId) {
          showToast('Destination warehouse location is required', 'error');
          setSubmitting(false);
          return;
        }

        const suppName = suppliersList.find((s) => String(s.value) === supplierId)?.label || supplierId;
        await apiClient.post('/inventory/receiving/direct-receive', {
          variant_id: variantId,
          location_id: toLocationId,
          supplier_id: supplierId,
          supplier_name: String(suppName),
          batch_code: batchCode || 'DEFAULT',
          quantity: Number(quantity),
          cost_price: Number(costPrice) || 0,
          po_number: poNumber,
          serial_numbers: serials,
          narration: narration || `Direct inward receipt from ${supplierId}`,
        });
        showToast('Direct inward receipt posted successfully', 'success');
      } else if (actionType === 'ADJUSTMENT') {
        if (!fromLocationId) {
          showToast('Warehouse location is required for adjustment', 'error');
          setSubmitting(false);
          return;
        }

        // Post adjustment as direct receiving (GAIN) or damage write-off (LOSS)
        if (adjustmentDirection === 'GAIN') {
          await apiClient.post('/inventory/receiving/direct-receive', {
            variant_id: variantId,
            location_id: fromLocationId,
            supplier_id: 'SYSTEM_ADJUSTMENT',
            supplier_name: 'Cycle Count Gain',
            batch_code: batchCode || 'DEFAULT',
            quantity: Number(quantity),
            serial_numbers: serials,
            narration: narration || `Cycle count positive variance at ${fromLocationId}`,
          });
        } else {
          await apiClient.post('/inventory/damage/write-off', {
            variant_id: variantId,
            location_id: fromLocationId,
            batch_code: batchCode || 'DEFAULT',
            quantity: Number(quantity),
            reason: narration || 'Cycle count inventory write-off',
          });
        }
        showToast('Stock adjustment posted successfully', 'success');
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || 'Failed to post stock voucher';
      showToast(errMsg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: '1rem',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '680px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          overflow: 'hidden',
          border: '1px solid #e2e8f0',
        }}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid #f1f5f9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)',
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <PackagePlus size={20} color="#2563eb" />
              Post Double-Entry Stock Voucher
            </h2>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.82rem', color: '#64748b' }}>
              Record real-time physical inventory movement and subledger journals
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: 'none',
              background: '#f1f5f9',
              borderRadius: '8px',
              padding: '6px',
              cursor: 'pointer',
              color: '#64748b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Action Type Tabs */}
        <div style={{ padding: '0.75rem 1.5rem', borderBottom: '1px solid #f1f5f9', display: 'flex', gap: '8px', backgroundColor: '#fafafa' }}>
          <button
            type="button"
            onClick={() => setActionType('TRANSFER')}
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: '8px',
              border: actionType === 'TRANSFER' ? '1px solid #2563eb' : '1px solid #e2e8f0',
              backgroundColor: actionType === 'TRANSFER' ? '#eff6ff' : '#ffffff',
              color: actionType === 'TRANSFER' ? '#1d4ed8' : '#475569',
              fontWeight: actionType === 'TRANSFER' ? '600' : '500',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <ArrowRightLeft size={16} />
            Internal Transfer
          </button>
          <button
            type="button"
            onClick={() => setActionType('INWARD_RECEIPT')}
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: '8px',
              border: actionType === 'INWARD_RECEIPT' ? '1px solid #2563eb' : '1px solid #e2e8f0',
              backgroundColor: actionType === 'INWARD_RECEIPT' ? '#eff6ff' : '#ffffff',
              color: actionType === 'INWARD_RECEIPT' ? '#1d4ed8' : '#475569',
              fontWeight: actionType === 'INWARD_RECEIPT' ? '600' : '500',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <PackagePlus size={16} />
            Inward Receipt
          </button>
          <button
            type="button"
            onClick={() => setActionType('ADJUSTMENT')}
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: '8px',
              border: actionType === 'ADJUSTMENT' ? '1px solid #2563eb' : '1px solid #e2e8f0',
              backgroundColor: actionType === 'ADJUSTMENT' ? '#eff6ff' : '#ffffff',
              color: actionType === 'ADJUSTMENT' ? '#1d4ed8' : '#475569',
              fontWeight: actionType === 'ADJUSTMENT' ? '600' : '500',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <SlidersHorizontal size={16} />
            Stock Adjustment
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflowY: 'auto' }}>
          <div style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Variant / Item Picker */}
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                Item / Variant <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <Select
                options={variantsList}
                value={variantId}
                onChange={(val) => setVariantId(String(val))}
                placeholder="Select item variant..."
              />
            </div>

            {/* Movement Routing Fields */}
            {actionType === 'TRANSFER' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                    From Location <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <Select
                    options={locationsList}
                    value={fromLocationId}
                    onChange={(val) => setFromLocationId(String(val))}
                    placeholder="Source location..."
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                    To Location <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <Select
                    options={locationsList}
                    value={toLocationId}
                    onChange={(val) => setToLocationId(String(val))}
                    placeholder="Target location..."
                  />
                </div>
              </div>
            )}

            {actionType === 'INWARD_RECEIPT' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                    Supplier / Vendor
                  </label>
                  <Select
                    options={suppliersList}
                    value={supplierId}
                    onChange={(val) => setSupplierId(String(val))}
                    placeholder="Select supplier..."
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                    Receiving Location <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <Select
                    options={locationsList}
                    value={toLocationId}
                    onChange={(val) => setToLocationId(String(val))}
                    placeholder="Target warehouse location..."
                  />
                </div>
              </div>
            )}

            {actionType === 'ADJUSTMENT' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                    Warehouse Location <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <Select
                    options={locationsList}
                    value={fromLocationId}
                    onChange={(val) => setFromLocationId(String(val))}
                    placeholder="Location to adjust..."
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                    Adjustment Direction <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <div style={{ display: 'flex', gap: '8px', height: '40px' }}>
                    <button
                      type="button"
                      onClick={() => setAdjustmentDirection('GAIN')}
                      style={{
                        flex: 1,
                        borderRadius: '8px',
                        border: adjustmentDirection === 'GAIN' ? '1px solid #16a34a' : '1px solid #e2e8f0',
                        backgroundColor: adjustmentDirection === 'GAIN' ? '#f0fdf4' : '#ffffff',
                        color: adjustmentDirection === 'GAIN' ? '#15803d' : '#64748b',
                        fontWeight: '600',
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                      }}
                    >
                      + Gain (Surplus)
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdjustmentDirection('LOSS')}
                      style={{
                        flex: 1,
                        borderRadius: '8px',
                        border: adjustmentDirection === 'LOSS' ? '1px solid #ef4444' : '1px solid #e2e8f0',
                        backgroundColor: adjustmentDirection === 'LOSS' ? '#fef2f2' : '#ffffff',
                        color: adjustmentDirection === 'LOSS' ? '#b91c1c' : '#64748b',
                        fontWeight: '600',
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                      }}
                    >
                      - Loss (Shortage)
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Batch & Quantity */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                  Batch Code
                </label>
                <Input
                  value={batchCode}
                  onChange={(e) => setBatchCode(e.target.value)}
                  placeholder="e.g. BATCH-2026-X"
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                  Quantity (Units) <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <Input
                  type="number"
                  min="1"
                  step="1"
                  value={String(quantity)}
                  onChange={(e) => setQuantity(Number(e.target.value) || 1)}
                />
              </div>
            </div>

            {/* Optional Procurement Cost / PO number for inward receipts */}
            {actionType === 'INWARD_RECEIPT' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                    Unit Cost Price (₹)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={String(costPrice)}
                    onChange={(e) => setCostPrice(Number(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                    PO / Invoice Ref
                  </label>
                  <Input
                    value={poNumber}
                    onChange={(e) => setPoNumber(e.target.value)}
                    placeholder="e.g. PO-2026-089"
                  />
                </div>
              </div>
            )}

            {/* Serial Numbers Textarea */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: '600', color: '#334155' }}>
                  Serial Numbers (Optional / Serialized Items)
                </label>
                <span style={{ fontSize: '0.78rem', color: parseSerialNumbers().length === quantity ? '#16a34a' : '#64748b' }}>
                  {parseSerialNumbers().length} of {quantity} entered
                </span>
              </div>
              <textarea
                rows={3}
                value={serialsText}
                onChange={(e) => setSerialsText(e.target.value)}
                placeholder="Enter serial numbers separated by comma or new line (e.g. SN-001, SN-002)..."
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.85rem',
                  fontFamily: 'monospace',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            {/* Narration */}
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                Narration / Journal Note
              </label>
              <Input
                value={narration}
                onChange={(e) => setNarration(e.target.value)}
                placeholder="Optional audit explanation..."
              />
            </div>
          </div>

          {/* Modal Footer */}
          <div
            style={{
              padding: '1rem 1.5rem',
              borderTop: '1px solid #f1f5f9',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '10px',
              backgroundColor: '#f8fafc',
            }}
          >
            <Button variant="secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={submitting}>
              {submitting ? 'Posting Voucher...' : 'Confirm & Post Voucher'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
