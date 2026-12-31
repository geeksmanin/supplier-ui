import React from 'react';
import { Package, CheckCircle2, Plus, Minus, Camera } from 'lucide-react';
import { WhatsAppOrderCardProps } from './WhatsAppOrderCard.types';
import { orderCardDesktopStyles as styles } from './WhatsAppOrderCard.styles';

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
