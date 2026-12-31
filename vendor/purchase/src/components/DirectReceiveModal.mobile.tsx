import React from 'react';
import { Select } from '@geeksman/core-ui';
import { PackageCheck, ShieldCheck, MapPin, X } from 'lucide-react';
import type { DirectReceiveModalViewProps } from './DirectReceiveModal.types';
import styles from './DirectReceiveModal.module.css';

export const DirectReceiveModalMobile: React.FC<DirectReceiveModalViewProps> = ({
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
    <div className={styles.mobileBackdrop} onClick={onClose}>
      <div className={styles.sheet} onClick={(e) => e.stopPropagation()}>
        <div className={styles.dragHandle} />
        <div className={styles.mobileHeader}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <PackageCheck size={16} color="#2563eb" />
              <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#2563eb', textTransform: 'uppercase' }}>
                Direct Goods Receipt
              </span>
            </div>
            <h3 style={{ margin: '2px 0 0', fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>
              PO #{poNumber}
            </h3>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
              {supplierName || supplierId || 'Vendor'}
            </div>
          </div>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', color: '#64748b', padding: '4px' }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleReceiveSubmit} className={styles.form}>
          <div className={styles.mobileBody}>
            <div className={styles.infoBanner}>
              <ShieldCheck size={18} color="#1d4ed8" />
              <div style={{ fontSize: '0.75rem', color: '#1e40af', lineHeight: 1.4 }}>
                Accepted stock is added directly to Available Inventory at the selected location.
              </div>
            </div>

            <div className={styles.locationBox}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: 600, color: '#334155' }}>
                <MapPin size={14} color="#0284c7" />
                <span>Destination Location</span>
              </div>
              <Select
                value={selectedLocation}
                onChange={(val) => setSelectedLocation(String(val))}
                options={locations.length > 0 ? locations : [{ value: 'loc_delhi_wh', label: 'Delhi Central Warehouse (WH-DEL-01)' }]}
                placeholder="Select target location..."
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {lines.map((line, idx) => (
                <div key={line.id || line.variant_id || idx} className={styles.lineCard}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.88rem' }}>
                      {line.variant_name || line.variant_id || `Item #${idx + 1}`}
                    </div>
                    <span style={{ fontSize: '0.7rem', backgroundColor: '#f1f5f9', color: '#475569', padding: '2px 6px', borderRadius: '6px', fontWeight: 600 }}>
                      Ord: {line.ordered_qty}
                    </span>
                  </div>

                  <div className={styles.mobileGrid}>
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
                      <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#dc2626', marginBottom: '4px' }}>Damaged Qty</label>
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
                      <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Batch Code *</label>
                      <input
                        type="text"
                        required
                        value={line.batch_code}
                        onChange={(e) => updateLine(idx, 'batch_code', e.target.value)}
                        className={styles.inputBase}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>MRP (₹)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={line.mrp || ''}
                        onChange={(e) => updateLine(idx, 'mrp', parseFloat(e.target.value) || 0)}
                        className={styles.inputBase}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.footer}>
            <button
              type="button"
              onClick={onClose}
              style={{ padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', color: '#475569', fontWeight: 600, fontSize: '0.82rem' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              style={{ flex: 1, padding: '0.6rem 1rem', borderRadius: '8px', border: 'none', backgroundColor: '#16a34a', color: '#ffffff', fontWeight: 700, fontSize: '0.82rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
            >
              <PackageCheck size={16} />
              {submitting ? 'Processing...' : 'Confirm Receipt'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
