import React from 'react';
import { Package, CheckCircle2, Plus, Minus, Camera } from 'lucide-react';
import { WhatsAppOrderCardProps } from './WhatsAppOrderCard.types';

export const WhatsAppOrderCardDesktop: React.FC<WhatsAppOrderCardProps> = ({
  orderId,
  customerName,
  orderDate = 'Today',
  status,
  items,
  onUpdatePackedQty,
  onMarkPacked,
  onAttachPhoto
}) => {
  const totalItems = items.length;
  const completedItems = items.filter((it) => it.packedQty >= it.orderedQty).length;
  const progressPercent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
  const isFullyPacked = totalItems > 0 && completedItems === totalItems;

  return (
    <div style={styles.card}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.iconCircle}>
            <Package size={22} color="#008069" />
          </div>
          <div>
            <div style={styles.orderTitle}>{orderId} • {customerName}</div>
            <div style={styles.subtitle}>Order Picking &amp; Packing Checklist • {orderDate}</div>
          </div>
        </div>

        <div style={styles.headerRight}>
          <button type="button" style={styles.photoBtn} onClick={onAttachPhoto}>
            <Camera size={16} color="#008069" />
            <span>Attach Carton Photo</span>
          </button>
          <button
            type="button"
            style={{
              ...styles.completeBtn,
              backgroundColor: isFullyPacked ? '#10B981' : '#008069'
            }}
            onClick={onMarkPacked}
          >
            <CheckCircle2 size={16} color="#ffffff" />
            <span>{isFullyPacked ? 'Order Packed ✓' : 'Complete Packing'}</span>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div style={styles.progressContainer}>
        <div style={styles.progressLabels}>
          <span>Packing Progress ({completedItems}/{totalItems} items complete)</span>
          <span style={{ fontWeight: 700, color: '#008069' }}>{progressPercent}%</span>
        </div>
        <div style={styles.progressBarTrack}>
          <div
            style={{
              ...styles.progressBarFill,
              width: `${progressPercent}%`,
              backgroundColor: isFullyPacked ? '#10B981' : '#008069'
            }}
          />
        </div>
      </div>

      {/* Desktop Items Table */}
      <table style={styles.table}>
        <thead>
          <tr style={styles.thRow}>
            <th style={styles.th}>#</th>
            <th style={styles.th}>Product Description</th>
            <th style={styles.th}>Ordered Qty</th>
            <th style={styles.th}>Packed Qty</th>
            <th style={styles.th}>Status</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => {
            const isDone = item.packedQty >= item.orderedQty;
            return (
              <tr key={item.id || index} style={{ ...styles.tr, backgroundColor: isDone ? '#F0FDF4' : '#FFFFFF' }}>
                <td style={styles.td}>{index + 1}</td>
                <td style={styles.td}>
                  <div style={{ fontWeight: 700, color: '#0F172A' }}>{item.productName}</div>
                  {item.sku && <div style={{ fontSize: '0.75rem', color: '#64748B' }}>SKU: {item.sku}</div>}
                </td>
                <td style={styles.td}>
                  <span style={styles.orderedBadge}>{item.orderedQty} {item.uom || 'Units'}</span>
                </td>
                <td style={styles.td}>
                  <div style={styles.stepperContainer}>
                    <button
                      type="button"
                      style={styles.stepperBtn}
                      disabled={item.packedQty <= 0}
                      onClick={() => onUpdatePackedQty && onUpdatePackedQty(item.id, Math.max(0, item.packedQty - 1))}
                    >
                      <Minus size={12} color="#008069" />
                    </button>
                    <span style={styles.stepperValue}>{item.packedQty}</span>
                    <button
                      type="button"
                      style={styles.stepperBtn}
                      disabled={item.packedQty >= item.orderedQty}
                      onClick={() => onUpdatePackedQty && onUpdatePackedQty(item.id, Math.min(item.orderedQty, item.packedQty + 1))}
                    >
                      <Plus size={12} color="#008069" />
                    </button>
                  </div>
                </td>
                <td style={styles.td}>
                  {isDone ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#10B981', fontWeight: 700, fontSize: '0.8rem' }}>
                      <CheckCircle2 size={16} /> Verified
                    </span>
                  ) : (
                    <span style={{ color: '#F59E0B', fontWeight: 600, fontSize: '0.8rem' }}>Pending</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    border: '1px solid #E2E8F0',
    padding: '18px 20px',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    fontFamily: '"Inter", sans-serif'
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  iconCircle: {
    width: '42px',
    height: '42px',
    borderRadius: '10px',
    backgroundColor: '#DCFCE7',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },
  orderTitle: {
    fontSize: '1.05rem',
    fontWeight: 800,
    color: '#0F172A'
  },
  subtitle: {
    fontSize: '0.8rem',
    color: '#64748B'
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  photoBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 14px',
    borderRadius: '8px',
    backgroundColor: '#FFFFFF',
    border: '1.5px solid #008069',
    color: '#008069',
    fontWeight: 700,
    fontSize: '0.825rem',
    cursor: 'pointer'
  },
  completeBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 16px',
    borderRadius: '8px',
    border: 'none',
    color: '#FFFFFF',
    fontWeight: 700,
    fontSize: '0.825rem',
    cursor: 'pointer'
  },
  progressContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  progressLabels: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.78rem',
    color: '#64748B',
    fontWeight: 600
  },
  progressBarTrack: {
    height: '6px',
    backgroundColor: '#F1F5F9',
    borderRadius: '3px',
    overflow: 'hidden'
  },
  progressBarFill: {
    height: '100%',
    transition: 'width 0.25s ease'
  },
  table: {
    width: '100%',
    borderCollapse: 'separate',
    borderSpacing: 0,
    border: '1px solid #E2E8F0',
    borderRadius: '10px',
    overflow: 'hidden'
  },
  thRow: {
    backgroundColor: '#F8FAFC',
    borderBottom: '1px solid #E2E8F0'
  },
  th: {
    padding: '10px 14px',
    textAlign: 'left',
    fontSize: '0.78rem',
    fontWeight: 700,
    color: '#475569',
    textTransform: 'uppercase'
  },
  tr: {
    borderBottom: '1px solid #E2E8F0',
    transition: 'background-color 0.15s ease'
  },
  td: {
    padding: '10px 14px',
    fontSize: '0.875rem',
    borderBottom: '1px solid #F1F5F9'
  },
  orderedBadge: {
    display: 'inline-flex',
    padding: '3px 8px',
    borderRadius: '6px',
    backgroundColor: '#EFF6FF',
    border: '1px solid #BFDBFE',
    color: '#1D4ED8',
    fontWeight: 700,
    fontSize: '0.8rem'
  },
  stepperContainer: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: '#ECFDF5',
    border: '1px solid #A7F3D0',
    borderRadius: '6px',
    padding: '2px 6px'
  },
  stepperBtn: {
    background: '#FFFFFF',
    border: '1px solid #A7F3D0',
    borderRadius: '4px',
    width: '22px',
    height: '22px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer'
  },
  stepperValue: {
    fontSize: '0.85rem',
    fontWeight: 800,
    color: '#065F46',
    padding: '0 4px'
  }
};
