import React from 'react';
import { Package, CheckCircle2, Plus, Minus, Camera, Sparkles } from 'lucide-react';
import { WhatsAppOrderCardProps } from './WhatsAppOrderCard.types';
import { orderCardMobileStyles as styles } from './WhatsAppOrderCard.styles';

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
