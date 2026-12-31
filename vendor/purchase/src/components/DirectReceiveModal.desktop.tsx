import React from 'react';
import { Select } from '@geeksman/core-ui';
import { PackageCheck, ShieldCheck, MapPin, X } from 'lucide-react';
import type { DirectReceiveModalViewProps } from './DirectReceiveModal.types';
import styles from './DirectReceiveModal.module.css';

export const DirectReceiveModalDesktop: React.FC<DirectReceiveModalViewProps> = ({
  isOpen,
  onClose,
  poNumber,
  supplierId,
  supplierName,
  lines,
  locations,
  selectedLocation,
  setSelectedLocation,
  submitting,
  updateLine,
  handleReceiveSubmit,
}) => {
  if (!isOpen) return null;

  return (
    <div className={styles.backdrop}>
      <div className={styles.dialog}>
        <div className={styles.header}>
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
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: '4px' }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleReceiveSubmit} className={styles.form}>
          <div className={styles.body}>
            <div className={styles.infoBanner}>
              <ShieldCheck size={22} color="#1d4ed8" />
              <div style={{ fontSize: '0.8rem', color: '#1e40af', lineHeight: 1.5 }}>
                <strong>Direct Inbound:</strong> Accepted stock will be directly added to Available Inventory at the selected warehouse. Purchase Order status will be updated to Received. Vendor Bill & GST ITC can be booked separately under Billing/Invoices.
              </div>
            </div>

            <div className={styles.locationBox}>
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
                <div key={line.id || line.variant_id || idx} className={styles.lineCard}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.95rem' }}>
                      {line.variant_name || line.variant_id || `Item #${idx + 1}`}
                    </div>
                    <span style={{ fontSize: '0.75rem', backgroundColor: '#f1f5f9', color: '#475569', padding: '2px 8px', borderRadius: '6px', fontWeight: 600 }}>
                      Ordered: {line.ordered_qty} units
                    </span>
                  </div>

                  <div className={styles.desktopGrid}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#16a34a', marginBottom: '4px' }}>Accepted Qty *</label>
                      <input
                        type="number"
                        min="0"
                        required
                        value={line.accepted_qty}
                        onChange={(e) => updateLine(idx, 'accepted_qty', parseFloat(e.target.value) || 0)}
                        className={styles.inputBase}
                        style={{ borderColor: '#86efac', fontWeight: 700 }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#dc2626', marginBottom: '4px' }}>Damaged / Rej Qty</label>
                      <input
                        type="number"
                        min="0"
                        value={line.rejected_qty}
                        onChange={(e) => updateLine(idx, 'rejected_qty', parseFloat(e.target.value) || 0)}
                        className={styles.inputBase}
                        style={{ borderColor: '#fca5a5' }}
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
                        className={styles.inputBase}
                        style={{ fontFamily: 'monospace' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Mfg Date</label>
                      <input
                        type="date"
                        value={line.mfg_date}
                        onChange={(e) => updateLine(idx, 'mfg_date', e.target.value)}
                        className={styles.inputBase}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Expiry Date</label>
                      <input
                        type="date"
                        value={line.expiry_date}
                        onChange={(e) => updateLine(idx, 'expiry_date', e.target.value)}
                        className={styles.inputBase}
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
                        className={styles.inputBase}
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
                        className={styles.inputBase}
                        style={{ borderColor: '#fecaca', backgroundColor: '#fff5f5', fontSize: '0.8rem' }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className={styles.footer}>
            <button
              type="button"
              onClick={onClose}
              style={{ padding: '0.65rem 1.25rem', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', color: '#475569', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              style={{ padding: '0.65rem 1.5rem', borderRadius: '8px', border: 'none', backgroundColor: '#16a34a', color: '#ffffff', fontWeight: 700, fontSize: '0.85rem', cursor: submitting ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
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
