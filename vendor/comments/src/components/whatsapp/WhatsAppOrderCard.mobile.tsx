import React from 'react';
import { Package, CheckCircle2, Plus, Minus, Camera, Sparkles } from 'lucide-react';
import { WhatsAppOrderCardProps } from './WhatsAppOrderCard.types';

export const WhatsAppOrderCardMobile: React.FC<WhatsAppOrderCardProps> = ({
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

  const getStatusBadge = () => {
    switch (status) {
      case 'packed':
        return { label: 'Packed & Verified', bg: '#DCFCE7', text: '#15803D' };
      case 'picking':
        return { label: 'In Progress', bg: '#FEF3C7', text: '#B45309' };
      case 'dispatched':
        return { label: 'Dispatched', bg: '#E0F2FE', text: '#0369A1' };
      default:
        return { label: 'Ready for Packing', bg: '#F1F5F9', text: '#475569' };
    }
  };

  const statusBadge = getStatusBadge();

  return (
    <div style={styles.card}>
      {/* 1. Header with Order ID & Status */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.iconCircle}>
            <Package size={20} color="#008069" />
          </div>
          <div>
            <div style={styles.orderTitle}>{orderId}</div>
            <div style={styles.customerName}>{customerName}</div>
          </div>
        </div>

        <div style={{ ...styles.statusPill, backgroundColor: statusBadge.bg, color: statusBadge.text }}>
          {statusBadge.label}
        </div>
      </div>

      {/* 2. Progress Bar */}
      <div style={styles.progressContainer}>
        <div style={styles.progressLabels}>
          <span style={styles.progressText}>
            Packing Progress: {completedItems}/{totalItems} items
          </span>
          <span style={styles.progressPercent}>{progressPercent}%</span>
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

      {/* 3. Stacked 2-Column Mobile Order Table Items (Zero Rate/Amount) */}
      <div style={styles.itemsList}>
        {items.map((item, index) => {
          const isItemDone = item.packedQty >= item.orderedQty;

          return (
            <div
              key={item.id || index}
              style={{
                ...styles.itemRow,
                backgroundColor: isItemDone ? '#F0FDF4' : '#FFFFFF',
                borderColor: isItemDone ? '#BBF7D0' : '#E2E8F0'
              }}
            >
              {/* Top line: Product Name in prominent font */}
              <div style={styles.itemTopLine}>
                <div style={styles.productNameBlock}>
                  <span style={styles.itemIndex}>#{index + 1}</span>
                  <span style={styles.productName}>{item.productName}</span>
                </div>
                {isItemDone && (
                  <CheckCircle2 size={18} color="#10B981" style={{ flexShrink: 0 }} />
                )}
              </div>

              {/* Stacked 2-Column Attributes: Ordered vs Packed */}
              <div style={styles.attributesGrid}>
                {/* Column 1: Ordered Qty */}
                <div style={styles.orderedCol}>
                  <span style={styles.attrLabel}>Ordered Qty</span>
                  <span style={styles.orderedBadge}>
                    {item.orderedQty} {item.uom || 'Units'}
                  </span>
                </div>

                {/* Column 2: Packed Qty Stepper */}
                <div style={styles.packedCol}>
                  <span style={styles.attrLabel}>Packed Qty</span>
                  <div style={styles.stepperContainer}>
                    <button
                      type="button"
                      style={styles.stepperBtn}
                      disabled={item.packedQty <= 0}
                      onClick={() => onUpdatePackedQty && onUpdatePackedQty(item.id, Math.max(0, item.packedQty - 1))}
                    >
                      <Minus size={13} color="#008069" />
                    </button>

                    <span style={styles.stepperValue}>
                      {item.packedQty}
                    </span>

                    <button
                      type="button"
                      style={styles.stepperBtn}
                      disabled={item.packedQty >= item.orderedQty}
                      onClick={() => onUpdatePackedQty && onUpdatePackedQty(item.id, Math.min(item.orderedQty, item.packedQty + 1))}
                    >
                      <Plus size={13} color="#008069" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. Action Buttons */}
      <div style={styles.actionRow}>
        <button
          type="button"
          style={styles.photoBtn}
          onClick={onAttachPhoto}
        >
          <Camera size={16} color="#008069" />
          <span>Carton Photo</span>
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
          <span>{isFullyPacked ? 'Mark Order Packed ✓' : 'Complete Packing'}</span>
        </button>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    border: '1px solid #E2E8F0',
    padding: '14px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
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
    gap: '10px'
  },
  iconCircle: {
    width: '38px',
    height: '38px',
    borderRadius: '10px',
    backgroundColor: '#DCFCE7',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },
  orderTitle: {
    fontSize: '0.95rem',
    fontWeight: 800,
    color: '#0F172A'
  },
  customerName: {
    fontSize: '0.78rem',
    color: '#64748B'
  },
  statusPill: {
    fontSize: '0.72rem',
    fontWeight: 700,
    padding: '3px 8px',
    borderRadius: '12px'
  },
  progressContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  progressLabels: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.75rem',
    color: '#64748B',
    fontWeight: 600
  },
  progressText: {},
  progressPercent: {
    color: '#008069',
    fontWeight: 700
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
  itemsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  itemRow: {
    padding: '10px 12px',
    borderRadius: '12px',
    border: '1px solid #E2E8F0',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    transition: 'all 0.15s ease'
  },
  itemTopLine: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  productNameBlock: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  },
  itemIndex: {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: '#64748B'
  },
  productName: {
    fontSize: '0.88rem',
    fontWeight: 700,
    color: '#0F172A'
  },
  attributesGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '8px'
  },
  orderedCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '3px'
  },
  packedCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '3px'
  },
  attrLabel: {
    fontSize: '0.68rem',
    fontWeight: 600,
    color: '#64748B',
    textTransform: 'uppercase'
  },
  orderedBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '4px 8px',
    borderRadius: '6px',
    backgroundColor: '#EFF6FF',
    border: '1px solid #BFDBFE',
    color: '#1D4ED8',
    fontSize: '0.8rem',
    fontWeight: 700
  },
  stepperContainer: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ECFDF5',
    border: '1px solid #A7F3D0',
    borderRadius: '6px',
    padding: '2px 4px'
  },
  stepperBtn: {
    background: '#FFFFFF',
    border: '1px solid #A7F3D0',
    borderRadius: '4px',
    width: '24px',
    height: '24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer'
  },
  stepperValue: {
    fontSize: '0.85rem',
    fontWeight: 800,
    color: '#065F46',
    padding: '0 6px'
  },
  actionRow: {
    display: 'flex',
    gap: '8px',
    marginTop: '4px'
  },
  photoBtn: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    padding: '9px',
    borderRadius: '10px',
    backgroundColor: '#FFFFFF',
    border: '1.5px solid #008069',
    color: '#008069',
    fontWeight: 700,
    fontSize: '0.825rem',
    cursor: 'pointer'
  },
  completeBtn: {
    flex: 1.5,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    padding: '9px',
    borderRadius: '10px',
    border: 'none',
    color: '#FFFFFF',
    fontWeight: 700,
    fontSize: '0.825rem',
    cursor: 'pointer',
    boxShadow: '0 2px 6px rgba(0, 128, 105, 0.3)'
  }
};
