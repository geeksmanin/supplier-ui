import React, { useState } from 'react';
import {
  X,
  Package,
  CheckCircle2,
  Plus,
  Minus,
  Camera,
  MessageSquare,
  MapPin,
  Clock,
  CreditCard,
  Truck,
  Users
} from 'lucide-react';
import { WhatsAppOrderInfoProps } from './WhatsAppOrderInfo.types';

export const WhatsAppOrderInfoDesktop: React.FC<WhatsAppOrderInfoProps> = ({
  isOpen,
  onClose,
  orderId,
  orderCode,
  customerName,
  status,
  totalAmount,
  currency = '₹',
  orderDate,
  expectedDeliveryDate,
  shippingAddress,
  billingAddress,
  paymentStatus,
  fulfillmentStatus,
  items = [],
  participants = [],
  currentUserId,
  onUpdatePackedQty,
  onMarkPacked,
  onAttachPhoto,
  onSelectParticipant
}) => {
  if (!isOpen) return null;

  const totalItems = items.length;
  const completedItems = items.filter((it) => it.packedQty >= it.orderedQty).length;
  const progressPercent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
  const isFullyPacked = totalItems > 0 && completedItems === totalItems;

  const getStatusBadge = () => {
    const s = String(status || '').toLowerCase();
    if (s.includes('pack')) return { label: 'Packed & Verified', bg: '#DCFCE7', text: '#15803D' };
    if (s.includes('pick') || s.includes('prog')) return { label: 'Picking in Progress', bg: '#FEF3C7', text: '#B45309' };
    if (s.includes('dispatch') || s.includes('deliver')) return { label: 'Dispatched', bg: '#E0F2FE', text: '#0369A1' };
    return { label: s.toUpperCase() || 'NEW ORDER', bg: '#F1F5F9', text: '#475569' };
  };

  const statusBadge = getStatusBadge();

  return (
    <div style={styles.container}>
      {/* 1. Desktop Header */}
      <div style={styles.header}>
        <div style={styles.headerTitleRow}>
          <button style={styles.closeBtn} onClick={onClose} type="button" aria-label="Close">
            <X size={20} color="#54656F" />
          </button>
          <span style={styles.headerTitle}>Order details</span>
        </div>
      </div>

      {/* 2. Scrollable Body */}
      <div style={styles.scrollBody}>
        {/* Profile Card */}
        <div style={styles.profileSection}>
          <div style={styles.avatarLarge}>
            <span style={{ fontSize: '3rem' }}>📦</span>
          </div>

          <h3 style={styles.orderCodeText}>{orderCode || orderId}</h3>
          <div style={styles.customerNameText}>{customerName || 'Direct Customer'}</div>

          <div style={{ ...styles.statusPill, backgroundColor: statusBadge.bg, color: statusBadge.text }}>
            {statusBadge.label}
          </div>

          {totalAmount !== undefined && (
            <div style={styles.amountText}>
              {currency}{typeof totalAmount === 'number' ? totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : totalAmount}
            </div>
          )}

          <div style={styles.metaRow}>
            {orderDate && (
              <span style={styles.metaItem}>
                <Clock size={13} color="#667781" />
                <span>Date: {orderDate}</span>
              </span>
            )}
            {paymentStatus && (
              <span style={styles.metaItem}>
                <CreditCard size={13} color="#667781" />
                <span>{paymentStatus}</span>
              </span>
            )}
          </div>
        </div>

        {/* Picking & Packing Line Items Card */}
        <div style={styles.sectionCard}>
          <div style={styles.sectionHeaderRow}>
            <div style={styles.sectionTitle}>
              Picking Checklist ({items.length} {items.length === 1 ? 'item' : 'items'})
            </div>
            <span style={styles.progressPercentText}>{progressPercent}% packed</span>
          </div>

          {/* Progress Bar */}
          <div style={styles.progressBarTrack}>
            <div
              style={{
                ...styles.progressBarFill,
                width: `${progressPercent}%`,
                backgroundColor: isFullyPacked ? '#16A34A' : '#008069'
              }}
            />
          </div>

          {/* Line Items List */}
          {items.length === 0 ? (
            <div style={styles.emptyItemsText}>No product lines found for this order.</div>
          ) : (
            <div style={styles.itemList}>
              {items.map((item) => {
                const isItemComplete = item.packedQty >= item.orderedQty;
                return (
                  <div key={item.id} style={styles.itemRow}>
                    <div style={styles.itemInfo}>
                      <div style={styles.itemTopLine}>
                        <span style={styles.productName}>{item.productName}</span>
                        {isItemComplete && (
                          <CheckCircle2 size={16} color="#16A34A" style={{ flexShrink: 0 }} />
                        )}
                      </div>
                      <div style={styles.itemSkuLine}>
                        {item.sku ? `SKU: ${item.sku} • ` : ''}Ordered: {item.orderedQty} {item.uom || 'units'}
                      </div>
                    </div>

                    {/* Stepper Controls */}
                    {onUpdatePackedQty ? (
                      <div style={styles.stepperContainer}>
                        <button
                          type="button"
                          style={styles.stepBtn}
                          onClick={() => onUpdatePackedQty(item.id, Math.max(0, item.packedQty - 1))}
                          disabled={item.packedQty <= 0}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={13} color="#334155" />
                        </button>
                        <span style={styles.qtyDisplay}>
                          {item.packedQty}/{item.orderedQty}
                        </span>
                        <button
                          type="button"
                          style={styles.stepBtn}
                          onClick={() => onUpdatePackedQty(item.id, item.packedQty + 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus size={13} color="#334155" />
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.85rem', fontWeight: 700, color: isItemComplete ? '#16A34A' : '#111B21' }}>
                        {item.packedQty} / {item.orderedQty} {item.uom || 'units'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Quick Actions Footer */}
          <div style={styles.actionButtonsRow}>
            {onAttachPhoto && (
              <button style={styles.attachPhotoBtn} onClick={onAttachPhoto} type="button">
                <Camera size={16} color="#008069" />
                <span>Inspection Photo</span>
              </button>
            )}
            {onMarkPacked && (
              <button
                style={{
                  ...styles.markPackedBtn,
                  backgroundColor: isFullyPacked ? '#16A34A' : '#008069'
                }}
                onClick={onMarkPacked}
                type="button"
              >
                <CheckCircle2 size={16} color="#ffffff" />
                <span>Mark Order Packed</span>
              </button>
            )}
          </div>
        </div>

        {/* Assigned Operational Team & Participants Section */}
        <div style={styles.sectionCard}>
          <div style={styles.sectionHeaderRow}>
            <div style={styles.sectionTitle}>
              Assigned Team & Contacts ({participants.length})
            </div>
            <Users size={18} color="#54656F" />
          </div>

          {participants.length === 0 ? (
            <div style={styles.emptyItemsText}>No team members assigned yet.</div>
          ) : (
            <div style={styles.memberList}>
              {participants.map((member) => {
                const isCurrentUser = member.isSelf || (currentUserId && member.id === currentUserId);
                return (
                  <div
                    key={member.id}
                    style={styles.memberItem}
                    onClick={() => onSelectParticipant && onSelectParticipant(member)}
                    title={`Message ${member.name}`}
                  >
                    <div style={{ ...styles.memberAvatar, backgroundColor: member.avatarBg || '#DCFCE7' }}>
                      <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#334155' }}>
                        {member.avatarText || member.name.slice(0, 2).toUpperCase()}
                      </span>
                    </div>

                    <div style={styles.memberInfo}>
                      <div style={styles.memberNameRow}>
                        <span style={styles.memberName}>
                          {isCurrentUser ? `${member.name} (You)` : member.name}
                        </span>
                        {member.isAdmin && (
                          <span style={styles.adminBadge}>Lead</span>
                        )}
                      </div>
                      <div style={styles.memberRoleSubtitle}>
                        {member.role || 'Warehouse Operations'}
                        {member.branch ? ` • ${member.branch}` : ''}
                      </div>
                    </div>

                    {onSelectParticipant && (
                      <button style={styles.messageBtn} type="button" aria-label={`Message ${member.name}`}>
                        <MessageSquare size={16} color="#008069" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Delivery & Shipping Information Card */}
        {(shippingAddress || billingAddress || expectedDeliveryDate) && (
          <div style={styles.sectionCard}>
            <div style={styles.sectionTitle}>Delivery & Shipping</div>

            {shippingAddress && (
              <div style={styles.addressBlock}>
                <div style={styles.addressLabel}>
                  <MapPin size={14} color="#008069" />
                  <span>Shipping Address</span>
                </div>
                <div style={styles.addressText}>{shippingAddress}</div>
              </div>
            )}

            {expectedDeliveryDate && (
              <div style={styles.addressBlock}>
                <div style={styles.addressLabel}>
                  <Truck size={14} color="#008069" />
                  <span>Expected Delivery</span>
                </div>
                <div style={styles.addressText}>{expectedDeliveryDate}</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: '420px',
    backgroundColor: '#F0F2F5',
    borderLeft: '1px solid #D1D7DB',
    display: 'flex',
    flexDirection: 'column',
    zIndex: 100,
    boxShadow: '-4px 0 16px rgba(0,0,0,0.08)',
    fontFamily: '"Inter", "Segoe UI", sans-serif'
  },
  header: {
    height: '59px',
    backgroundColor: '#F0F2F5',
    borderBottom: '1px solid #D1D7DB',
    display: 'flex',
    alignItems: 'center',
    padding: '0 1rem',
    boxSizing: 'border-box'
  },
  headerTitleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.25rem'
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    padding: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%'
  },
  headerTitle: {
    fontSize: '1rem',
    fontWeight: 600,
    color: '#111B21'
  },
  scrollBody: {
    flex: 1,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.65rem',
    paddingBottom: '2rem'
  },
  profileSection: {
    backgroundColor: '#ffffff',
    padding: '1.75rem 1.25rem 1.25rem 1.25rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
  },
  avatarLarge: {
    width: '120px',
    height: '120px',
    borderRadius: '50%',
    backgroundColor: '#E0F2FE',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '0.85rem',
    boxShadow: '0 2px 10px rgba(0,0,0,0.08)'
  },
  orderCodeText: {
    fontSize: '1.35rem',
    fontWeight: 800,
    color: '#111B21',
    margin: '0 0 0.2rem 0',
    textAlign: 'center'
  },
  customerNameText: {
    fontSize: '0.95rem',
    color: '#54656F',
    fontWeight: 600,
    textAlign: 'center',
    marginBottom: '0.6rem'
  },
  statusPill: {
    fontSize: '0.78rem',
    fontWeight: 700,
    padding: '3px 12px',
    borderRadius: '12px',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    marginBottom: '0.5rem'
  },
  amountText: {
    fontSize: '1.3rem',
    fontWeight: 800,
    color: '#008069',
    marginTop: '0.2rem'
  },
  metaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    marginTop: '0.6rem'
  },
  metaItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '0.78rem',
    color: '#667781'
  },
  sectionCard: {
    backgroundColor: '#ffffff',
    padding: '1rem 1.25rem',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
    display: 'flex',
    flexDirection: 'column'
  },
  sectionHeaderRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '0.6rem'
  },
  sectionTitle: {
    fontSize: '0.825rem',
    fontWeight: 700,
    color: '#008069',
    textTransform: 'uppercase',
    letterSpacing: '0.04em'
  },
  progressPercentText: {
    fontSize: '0.8rem',
    fontWeight: 700,
    color: '#16A34A'
  },
  progressBarTrack: {
    height: '6px',
    backgroundColor: '#E2E8F0',
    borderRadius: '4px',
    overflow: 'hidden',
    marginBottom: '0.85rem'
  },
  progressBarFill: {
    height: '100%',
    transition: 'width 0.3s ease'
  },
  emptyItemsText: {
    fontSize: '0.85rem',
    color: '#94A3B8',
    padding: '0.5rem 0'
  },
  itemList: {
    display: 'flex',
    flexDirection: 'column'
  },
  itemRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0.7rem 0',
    borderBottom: '1px solid #F1F5F9'
  },
  itemInfo: {
    flex: 1,
    minWidth: 0,
    paddingRight: '0.75rem'
  },
  itemTopLine: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    marginBottom: '2px'
  },
  productName: {
    fontSize: '0.9rem',
    fontWeight: 650,
    color: '#111B21'
  },
  itemSkuLine: {
    fontSize: '0.75rem',
    color: '#667781'
  },
  stepperContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: '#F1F5F9',
    borderRadius: '6px',
    padding: '2px 4px'
  },
  stepBtn: {
    background: '#ffffff',
    border: '1px solid #E2E8F0',
    borderRadius: '4px',
    width: '24px',
    height: '24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer'
  },
  qtyDisplay: {
    fontSize: '0.8rem',
    fontWeight: 700,
    color: '#111B21',
    minWidth: '32px',
    textAlign: 'center'
  },
  actionButtonsRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginTop: '1rem',
    paddingTop: '0.5rem',
    borderTop: '1px solid #F1F5F9'
  },
  attachPhotoBtn: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    padding: '0.65rem 0.75rem',
    backgroundColor: '#F0FDF4',
    border: '1px solid #DCFCE7',
    borderRadius: '8px',
    color: '#008069',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer'
  },
  markPackedBtn: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    padding: '0.65rem 0.75rem',
    border: 'none',
    borderRadius: '8px',
    color: '#ffffff',
    fontSize: '0.85rem',
    fontWeight: 700,
    cursor: 'pointer'
  },
  memberList: {
    display: 'flex',
    flexDirection: 'column'
  },
  memberItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '0.65rem 0',
    cursor: 'pointer',
    borderBottom: '1px solid #F1F5F9'
  },
  memberAvatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: '0.85rem',
    flexShrink: 0
  },
  memberInfo: {
    flex: 1,
    minWidth: 0
  },
  memberNameRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '2px'
  },
  memberName: {
    fontSize: '0.925rem',
    fontWeight: 650,
    color: '#111B21'
  },
  adminBadge: {
    fontSize: '0.68rem',
    fontWeight: 700,
    color: '#008069',
    border: '1px solid #008069',
    borderRadius: '4px',
    padding: '1px 5px',
    marginLeft: '6px'
  },
  memberRoleSubtitle: {
    fontSize: '0.78rem',
    color: '#667781'
  },
  messageBtn: {
    background: 'none',
    border: 'none',
    padding: '6px',
    cursor: 'pointer',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  addressBlock: {
    marginTop: '0.75rem',
    borderBottom: '1px solid #F1F5F9',
    paddingBottom: '0.65rem'
  },
  addressLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '0.78rem',
    fontWeight: 700,
    color: '#008069',
    marginBottom: '4px'
  },
  addressText: {
    fontSize: '0.85rem',
    color: '#334155',
    lineHeight: 1.4
  }
};
