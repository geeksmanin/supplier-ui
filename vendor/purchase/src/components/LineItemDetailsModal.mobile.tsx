import React from 'react';
import { X, Package, Tag, Layers, CheckCircle2, FileText, Edit2, ExternalLink } from 'lucide-react';
import { Button, ImageThumbnailWithZoom } from '@geeksman/core-ui';
import { LineItemDetailsModalProps, computeLineItemSummary } from './LineItemDetailsModal.types';
import styles from './LineItemDetailsModal.module.css';

export const LineItemDetailsModalMobile: React.FC<LineItemDetailsModalProps> = ({
  isOpen,
  onClose,
  item,
  itemIndex,
  isLocked,
  onEdit,
  onOpenVariant,
}) => {
  if (!isOpen || !item) return null;

  const {
    packQty,
    packagingSize,
    packagingName,
    totalUnits,
    unitCost,
    lineTotal,
    passRecvd,
    failRecvd,
    pendingUnits,
    badge,
  } = computeLineItemSummary(item);

  const openVariant = onOpenVariant || (() => {});

  return (
    <div className={styles.mobileBackdrop} onClick={onClose}>
      <div className={styles.sheet} onClick={(e) => e.stopPropagation()}>
        <div className={styles.dragHandle} />
        <div className={styles.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div className={styles.headerIcon}>
              <Package size={18} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>
                  Item #{itemIndex !== undefined ? itemIndex + 1 : ''}
                </h3>
                <span
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    padding: '0.12rem 0.45rem',
                    borderRadius: '20px',
                    backgroundColor: badge.bg,
                    color: badge.text,
                    border: `1px solid ${badge.border}`,
                  }}
                >
                  {badge.label}
                </span>
              </div>
            </div>
          </div>
          <button type="button" onClick={onClose} className={styles.closeBtn}>
            <X size={20} />
          </button>
        </div>

        <div className={styles.mobileBody}>
          <div className={styles.identityCard}>
            <div onClick={openVariant}>
              <ImageThumbnailWithZoom src={item.image_url} alt={item.variant_name} size={48} zoomSize={220} rounded={8} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                onClick={openVariant}
                style={{
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  color: item.variant_id ? '#2563eb' : '#0f172a',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                }}
              >
                <span>{item.variant_name || 'Unnamed Variant'}</span>
                {item.variant_id && <ExternalLink size={13} />}
              </div>
              <div style={{ marginTop: '0.3rem' }}>
                <span className={styles.skuPill}>
                  <Tag size={11} /> {item.sku_code || 'N/A'}
                </span>
              </div>
            </div>
          </div>

          <div className={styles.metricsGrid}>
            <div className={styles.metricCardBlue}>
              <div style={{ fontSize: '0.65rem', color: '#1e40af', fontWeight: 600 }}>ORDERED</div>
              <div style={{ fontSize: '1rem', fontWeight: 800, color: '#1d4ed8' }}>{packQty} pks</div>
              <div style={{ fontSize: '0.68rem', color: '#3b82f6' }}>{totalUnits} units</div>
            </div>
            <div className={styles.metricCardSlate}>
              <div style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: 600 }}>RATE</div>
              <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>₹{unitCost.toFixed(2)}</div>
              <div style={{ fontSize: '0.68rem', color: '#64748b' }}>/{packagingName}</div>
            </div>
            <div className={styles.metricCardGreen}>
              <div style={{ fontSize: '0.65rem', color: '#047857', fontWeight: 600 }}>TOTAL</div>
              <div style={{ fontSize: '1rem', fontWeight: 800, color: '#059669' }}>₹{lineTotal.toLocaleString('en-IN')}</div>
            </div>
          </div>

          <div className={styles.sectionCard}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>
              <Layers size={15} color="#6366f1" />
              <span>Packaging</span>
            </div>
            <div className={styles.twoColGrid}>
              <div>Pack: <strong>{packagingName} ({packagingSize}x)</strong></div>
              <div>Base Rate: <strong>₹{(packagingSize > 0 ? unitCost / packagingSize : unitCost).toFixed(2)}</strong></div>
            </div>
          </div>

          <div className={styles.sectionCard}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>
              <CheckCircle2 size={15} color="#059669" />
              <span>QC Status</span>
            </div>
            <div className={styles.metricsGrid}>
              <div className={styles.qcPass}>
                <div style={{ fontSize: '0.65rem', color: '#166534', fontWeight: 600 }}>Pass</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#15803d' }}>{passRecvd}</div>
              </div>
              <div className={styles.qcFail}>
                <div style={{ fontSize: '0.65rem', color: '#991b1b', fontWeight: 600 }}>Fail</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#dc2626' }}>{failRecvd}</div>
              </div>
              <div className={styles.qcPending}>
                <div style={{ fontSize: '0.65rem', color: '#475569', fontWeight: 600 }}>Pending</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>{pendingUnits}</div>
              </div>
            </div>
          </div>

          {item.remarks && (
            <div className={styles.remarksBox}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700, fontSize: '0.75rem', marginBottom: '0.2rem' }}>
                <FileText size={14} /> Remarks
              </div>
              {item.remarks}
            </div>
          )}
        </div>

        <div className={styles.footer}>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          {!isLocked && onEdit && (
            <Button
              variant="primary"
              onClick={() => {
                onClose();
                onEdit(item, itemIndex);
              }}
              style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <Edit2 size={15} /> Edit Item
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
