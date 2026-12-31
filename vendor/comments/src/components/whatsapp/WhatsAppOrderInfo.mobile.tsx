import React, { useState } from 'react';
import {
  ArrowLeft,
  MoreVertical,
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
import { GroupMemberItem } from './WhatsAppGroupInfo.types';
import { orderInfoMobileStyles as styles } from './WhatsAppOrderInfo.styles';

export const WhatsAppOrderInfoMobile: React.FC<WhatsAppOrderInfoProps> = ({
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
  const [selectedStaffModal, setSelectedStaffModal] = useState<GroupMemberItem | null>(null);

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
      {/* 1. Emerald Top App Bar */}
      <header style={styles.header}>
        <div style={styles.headerLeft}>
          <button style={styles.iconBtn} onClick={onClose} type="button" aria-label="Back">
            <ArrowLeft size={22} color="#ffffff" />
          </button>
          <span style={styles.headerTitle}>Order details</span>
        </div>
        <button style={styles.iconBtn} type="button" aria-label="More">
          <MoreVertical size={20} color="#ffffff" />
        </button>
      </header>

      {/* 2. Scrollable Body */}
      <div style={styles.scrollBody}>
        {/* Order Profile Header Card */}
        <div style={styles.profileCard}>
          <div style={styles.avatarLarge}>
            <span style={{ fontSize: '2.5rem' }}>📦</span>
          </div>

          <h2 style={styles.orderCodeText}>{orderCode || orderId}</h2>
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
        <div style={styles.card}>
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
        <div style={styles.card}>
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
                    onClick={() => {
                      if (onSelectParticipant) {
                        onSelectParticipant(member);
                      } else {
                        setSelectedStaffModal(member);
                      }
                    }}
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

                    <button
                      type="button"
                      style={styles.messageBtn}
                      aria-label={`Message ${member.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onSelectParticipant) onSelectParticipant(member);
                      }}
                    >
                      <MessageSquare size={16} color="#008069" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Delivery & Shipping Information Card */}
        {(shippingAddress || billingAddress || expectedDeliveryDate) && (
          <div style={styles.card}>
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

      {/* Staff Direct Message Modal */}
      {selectedStaffModal && (
        <div style={styles.modalBackdrop} onClick={() => setSelectedStaffModal(null)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div style={styles.modalName}>{selectedStaffModal.name}</div>
              <div style={styles.modalRole}>
                {selectedStaffModal.role} • {selectedStaffModal.branch || 'Warehouse'}
              </div>
            </div>

            <button
              style={styles.modalActionBtn}
              type="button"
              onClick={() => {
                const target = selectedStaffModal;
                setSelectedStaffModal(null);
                onClose();
                if (onSelectParticipant) onSelectParticipant(target);
              }}
            >
              <MessageSquare size={18} color="#008069" />
              <span>Message {selectedStaffModal.name}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
