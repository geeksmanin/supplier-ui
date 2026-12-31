import React from 'react';
import { X, Package, Hash, Tag, Layers, CheckCircle2, FileText, Edit2, ExternalLink } from 'lucide-react';
import { Button, ImageThumbnailWithZoom } from '@geeksman/core-ui';
import { LineItemDetailsModalProps, computeLineItemSummary } from './LineItemDetailsModal.types';
import styles from './LineItemDetailsModal.module.css';

export const LineItemDetailsModalDesktop: React.FC<LineItemDetailsModalProps> = ({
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
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div className={styles.headerIcon}>
              <Package size={20} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
                  Line Item #{itemIndex !== undefined ? itemIndex + 1 : ''} Details
                </h3>
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    padding: '0.15rem 0.5rem',
                    borderRadius: '20px',
                    backgroundColor: badge.bg,
                    color: badge.text,
                    border: `1px solid ${badge.border}`,
                  }}
                >
                  {badge.label}
                </span>
              </div>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.15rem' }}>
                Full procurement specifications and quantities
              </div>
            </div>
          </div>
          <button type="button" onClick={onClose} className={styles.closeBtn}>
            <X size={20} />
          </button>
        </div>

        <div className={styles.body}>
          <div className={styles.identityCard}>
            <div onClick={openVariant} title={item.variant_id ? `View Variant #${item.variant_id}` : undefined}>
              <ImageThumbnailWithZoom src={item.image_url} alt={item.variant_name} size={56} zoomSize={260} rounded={10} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                onClick={openVariant}
                style={{
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  color: item.variant_id ? '#2563eb' : '#0f172a',
                  cursor: item.variant_id ? 'pointer' : 'default',
                  textDecoration: item.variant_id ? 'underline' : 'none',
                  lineHeight: 1.4,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                }}
              >
                <span>{item.variant_name || 'Unnamed Variant'}</span>
                {item.variant_id && <ExternalLink size={14} style={{ opacity: 0.75 }} />}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.4rem', flexWrap: 'wrap' }}>
                <span className={styles.skuPill}>
                  <Tag size={12} /> {item.sku_code || 'N/A'}
                </span>
                {item.variant_id && (
                  <span className={styles.idPill}>
                    <Hash size={12} /> Variant #{item.variant_id}
                  </span>
                )}
                {item.product_id && item.product_id !== item.variant_id && (
                  <span className={styles.idPill}>
                    <Hash size={12} /> Product #{item.product_id}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className={styles.metricsGrid}>
            <div className={styles.metricCardBlue}>
              <div style={{ fontSize: '0.7rem', color: '#1e40af', fontWeight: 600, textTransform: 'uppercase' }}>Ordered Qty</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#1d4ed8', marginTop: '0.2rem' }}>
                {packQty} <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>packs</span>
              </div>
              <div style={{ fontSize: '0.72rem', color: '#3b82f6', marginTop: '0.15rem' }}>
                = {totalUnits.toLocaleString()} base units
              </div>
            </div>

            <div className={styles.metricCardSlate}>
              <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>Unit Rate</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', marginTop: '0.2rem' }}>₹{unitCost.toFixed(2)}</div>
              <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.15rem' }}>per {packagingName}</div>
            </div>

            <div className={styles.metricCardGreen}>
              <div style={{ fontSize: '0.7rem', color: '#047857', fontWeight: 600, textTransform: 'uppercase' }}>Line Total</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#059669', marginTop: '0.2rem' }}>
                ₹{lineTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#10b981', marginTop: '0.15rem' }}>INR (taxable)</div>
            </div>
          </div>

          <div className={styles.sectionCard}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.825rem', fontWeight: 700, color: '#334155' }}>
              <Layers size={16} color="#6366f1" />
              <span>Packaging & Conversion Specifications</span>
            </div>
            <div className={styles.twoColGrid}>
              <div>
                <span style={{ color: '#64748b' }}>Packaging Type:</span>{' '}
                <strong style={{ color: '#0f172a' }}>{packagingName}</strong>
              </div>
              <div>
                <span style={{ color: '#64748b' }}>Units per Pack:</span>{' '}
                <strong style={{ color: '#0f172a' }}>{packagingSize}x</strong>
              </div>
              <div>
                <span style={{ color: '#64748b' }}>Total Quantity in Base Units:</span>{' '}
                <strong style={{ color: '#0f172a' }}>{totalUnits.toLocaleString()} units</strong>
              </div>
              <div>
                <span style={{ color: '#64748b' }}>Rate per Base Unit:</span>{' '}
                <strong style={{ color: '#0f172a' }}>₹{(packagingSize > 0 ? unitCost / packagingSize : unitCost).toFixed(2)}</strong>
              </div>
            </div>
          </div>

          <div className={styles.sectionCard}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.825rem', fontWeight: 700, color: '#334155' }}>
              <CheckCircle2 size={16} color="#059669" />
              <span>Warehouse Receiving & Quality Check (QC)</span>
            </div>
            <div className={styles.metricsGrid}>
              <div className={styles.qcPass}>
                <div style={{ fontSize: '0.7rem', color: '#166534', fontWeight: 600 }}>Pass Received</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#15803d', marginTop: '0.15rem' }}>
                  {passRecvd.toLocaleString()} <span style={{ fontSize: '0.75rem' }}>units</span>
                </div>
              </div>
              <div className={styles.qcFail}>
                <div style={{ fontSize: '0.7rem', color: '#991b1b', fontWeight: 600 }}>Fail / Rejected</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#dc2626', marginTop: '0.15rem' }}>
                  {failRecvd.toLocaleString()} <span style={{ fontSize: '0.75rem' }}>units</span>
                </div>
              </div>
              <div className={styles.qcPending}>
                <div style={{ fontSize: '0.7rem', color: '#475569', fontWeight: 600 }}>Pending Balance</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginTop: '0.15rem' }}>
                  {pendingUnits.toLocaleString()} <span style={{ fontSize: '0.75rem' }}>units</span>
                </div>
              </div>
            </div>
          </div>

          {item.remarks && (
            <div className={styles.remarksBox}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700, fontSize: '0.75rem', marginBottom: '0.2rem' }}>
                <FileText size={14} /> Item Remarks / Instructions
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
              <Edit2 size={15} /> Edit This Item
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
