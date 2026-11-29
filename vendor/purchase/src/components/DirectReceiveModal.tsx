import React, { useState, useEffect } from 'react';
import { apiClient, useToast, Button, Input, Select } from '@geeksman/core-ui';
import { PackageCheck, AlertTriangle, Calendar, ShieldCheck, MapPin, X } from 'lucide-react';

export interface DirectReceiveItemLine {
  id: number;
  variant_id: string;
  variant_name?: string;
  ordered_qty: number;
  accepted_qty: number;
  rejected_qty: number;
  batch_code: string;
  mfg_date?: string;
  expiry_date?: string;
  mrp?: number;
  rejection_reason?: string;
}

export interface DirectReceiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  poId: string | number;
  poNumber: string;
  supplierId?: string | number;
  supplierName?: string;
  items: DirectReceiveItemLine[];
  onSuccess: () => void;
}

export const DirectReceiveModal: React.FC<DirectReceiveModalProps> = ({
  isOpen,
  onClose,
  poId,
  poNumber,
  supplierId,
  supplierName,
  items: initialItems,
  onSuccess
}) => {
  const { showToast } = useToast();
  const [lines, setLines] = useState<DirectReceiveItemLine[]>(
    initialItems.map(item => ({
      ...item,
      accepted_qty: item.accepted_qty ?? item.ordered_qty ?? 1,
      rejected_qty: item.rejected_qty ?? 0,
      batch_code: item.batch_code || `BATCH-${poNumber || 'INBOUND'}`,
      mfg_date: item.mfg_date || new Date().toISOString().split('T')[0],
      expiry_date: item.expiry_date || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000 * 2).toISOString().split('T')[0],
      mrp: item.mrp || 0
    }))
  );
  const [locations, setLocations] = useState<{ label: string; value: string }[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialItems && initialItems.length > 0) {
      setLines(
        initialItems.map(item => ({
          ...item,
          accepted_qty: item.accepted_qty ?? item.ordered_qty ?? 1,
          rejected_qty: item.rejected_qty ?? 0,
          batch_code: item.batch_code || `BATCH-${poNumber || 'INBOUND'}`,
          mfg_date: item.mfg_date || new Date().toISOString().split('T')[0],
          expiry_date: item.expiry_date || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000 * 2).toISOString().split('T')[0],
          mrp: item.mrp || 0
        }))
      );
    }
  }, [initialItems, poNumber]);

  useEffect(() => {
    const fetchLocationsAndSettings = async () => {
      try {
        const [locRes, settingsRes] = await Promise.allSettled([
          apiClient.get('/locations?limit=200'),
          apiClient.get('/inventory/settings')
        ]);

        let defaultGateLocId = '';
        if (settingsRes.status === 'fulfilled') {
          const sData = settingsRes.value?.data?.data;
          defaultGateLocId = sData?.default_gate_location_id?.String || sData?.default_gate_location_id || '';
        }

        if (locRes.status === 'fulfilled') {
          const locList = locRes.value?.data?.data?.items || locRes.value?.data?.data || [];
          if (Array.isArray(locList) && locList.length > 0) {
            const opts = locList.map((loc: any) => ({
              value: String(loc.id),
              label: `${loc.name} (${loc.code})`
            }));
            setLocations(opts);
            const matchedDefault = opts.find((o: any) => String(o.value) === String(defaultGateLocId));
            if (matchedDefault) {
              setSelectedLocation(matchedDefault.value);
            } else {
              setSelectedLocation(opts[0].value);
            }
          } else {
            setLocations([]);
            setSelectedLocation('');
          }
        }
      } catch {
        setLocations([]);
        setSelectedLocation('');
      }
    };
    fetchLocationsAndSettings();
  }, []);

  if (!isOpen) return null;

  const updateLine = (idx: number, field: keyof DirectReceiveItemLine, val: any) => {
    setLines(prev => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: val };
      return next;
    });
  };

  const handleReceiveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLocation) {
      showToast('Please select a destination receiving location', 'error');
      return;
    }
    setSubmitting(true);
    try {
      // 1. Process Direct Inbound Receipt
      for (const line of lines) {
        const accepted = Number(line.accepted_qty);
        if (accepted > 0) {
          await apiClient.post('/inventory/receiving/direct-receive', {
            po_id: String(poId),
            po_number: poNumber,
            supplier_id: String(supplierId || ''),
            supplier_name: supplierName || '',
            variant_id: line.variant_id,
            location_id: selectedLocation,
            quantity: accepted,
            batch_code: line.batch_code || `BATCH-${poNumber || 'DEFAULT'}`,
            cost_price: Number(line.mrp || 0),
            mfg_date: line.mfg_date ? new Date(line.mfg_date).toISOString() : undefined,
            expiry_date: line.expiry_date ? new Date(line.expiry_date).toISOString() : undefined,
            rejection_reason: line.rejection_reason || undefined
          });
        }
      }

      showToast(`Inbound receipt confirmed for PO #${poNumber}! Stock and PO status updated.`, 'success');
      onSuccess();
      onClose();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to complete inbound receipt', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(15,23,42,0.5)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1050,
      padding: '1rem'
    }}>
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        width: '900px',
        maxWidth: '95vw',
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          padding: '1.25rem 1.75rem',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: '#f8fafc'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <PackageCheck size={20} color="#2563eb" />
              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#2563eb', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Non-WMS Inbound Goods Receipt
              </span>
            </div>
            <h2 style={{ margin: '2px 0 0 0', fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>
              Mark as Arrived & QC Inspection (PO #{poNumber})
            </h2>
            <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
              Supplier: <strong style={{ color: '#334155' }}>{supplierName || supplierId || 'Vendor'}</strong>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: '4px' }}>
            <X size={20} />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleReceiveSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          <div style={{ padding: '1.5rem 1.75rem', overflowY: 'auto', flex: 1 }}>
            <div style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '0.85rem 1.25rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <ShieldCheck size={22} color="#1d4ed8" />
              <div style={{ fontSize: '0.8rem', color: '#1e40af', lineHeight: 1.5 }}>
                <strong>Direct Inbound:</strong> Accepted stock will be directly added to Available Inventory at the selected warehouse. Purchase Order status will be updated to Received. Vendor Bill & GST ITC can be booked separately under Billing/Invoices.
              </div>
            </div>

            {/* Destination Warehouse Location */}
            <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '0.85rem 1.25rem', marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>
                <MapPin size={16} color="#0284c7" />
                <span>Destination Warehouse / Storage Location</span>
              </div>
              <Select
                value={selectedLocation}
                onChange={(val) => setSelectedLocation(String(val))}
                options={locations.length > 0 ? locations : [{ value: 'loc_delhi_wh', label: 'Delhi Central Warehouse (WH-DEL-01)' }]}
                placeholder="Select target location..."
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {lines.map((line, idx) => (
                <div key={line.id || idx} style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '1.25rem',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.95rem' }}>
                      {line.variant_name || line.variant_id || `Item #${idx + 1}`}
                    </div>
                    <span style={{ fontSize: '0.75rem', backgroundColor: '#f1f5f9', color: '#475569', padding: '2px 8px', borderRadius: '6px', fontWeight: 600 }}>
                      Ordered: {line.ordered_qty} units
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.5fr 1fr 1fr 1fr', gap: '10px', alignItems: 'end' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#16a34a', marginBottom: '4px' }}>Accepted Qty *</label>
                      <input
                        type="number"
                        min="0"
                        required
                        value={line.accepted_qty}
                        onChange={(e) => updateLine(idx, 'accepted_qty', parseFloat(e.target.value) || 0)}
                        style={{ width: '100%', padding: '0.5rem 0.6rem', borderRadius: '6px', border: '1px solid #86efac', fontSize: '0.85rem', boxSizing: 'border-box', fontWeight: 700 }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#dc2626', marginBottom: '4px' }}>Damaged / Rej Qty</label>
                      <input
                        type="number"
                        min="0"
                        value={line.rejected_qty}
                        onChange={(e) => updateLine(idx, 'rejected_qty', parseFloat(e.target.value) || 0)}
                        style={{ width: '100%', padding: '0.5rem 0.6rem', borderRadius: '6px', border: '1px solid #fca5a5', fontSize: '0.85rem', boxSizing: 'border-box' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Batch Code (Carton) *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. BATCH-01"
                        value={line.batch_code}
                        onChange={(e) => updateLine(idx, 'batch_code', e.target.value)}
                        style={{ width: '100%', padding: '0.5rem 0.6rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem', boxSizing: 'border-box', fontFamily: 'monospace' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Mfg Date</label>
                      <input
                        type="date"
                        value={line.mfg_date}
                        onChange={(e) => updateLine(idx, 'mfg_date', e.target.value)}
                        style={{ width: '100%', padding: '0.5rem 0.6rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.8rem', boxSizing: 'border-box' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Expiry Date</label>
                      <input
                        type="date"
                        value={line.expiry_date}
                        onChange={(e) => updateLine(idx, 'expiry_date', e.target.value)}
                        style={{ width: '100%', padding: '0.5rem 0.6rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.8rem', boxSizing: 'border-box' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>MRP (₹)</label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={line.mrp || ''}
                        onChange={(e) => updateLine(idx, 'mrp', parseFloat(e.target.value) || 0)}
                        style={{ width: '100%', padding: '0.5rem 0.6rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem', boxSizing: 'border-box' }}
                      />
                    </div>
                  </div>

                  {line.rejected_qty > 0 && (
                    <div style={{ marginTop: '8px' }}>
                      <input
                        type="text"
                        placeholder="Rejection reason / damage notes (e.g. Broken seals, leakage)..."
                        value={line.rejection_reason || ''}
                        onChange={(e) => updateLine(idx, 'rejection_reason', e.target.value)}
                        style={{ width: '100%', padding: '0.45rem 0.65rem', borderRadius: '6px', border: '1px solid #fecaca', backgroundColor: '#fff5f5', fontSize: '0.8rem', boxSizing: 'border-box' }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div style={{
            padding: '1rem 1.75rem',
            borderTop: '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '10px',
            backgroundColor: '#f8fafc'
          }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '0.65rem 1.25rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#ffffff',
                color: '#475569',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: '0.65rem 1.5rem',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#16a34a',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: submitting ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 2px 4px rgba(22,163,74,0.25)'
              }}
            >
              <PackageCheck size={16} />
              {submitting ? 'Processing Receipt...' : 'Confirm & Post Goods Receipt'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DirectReceiveModal;
