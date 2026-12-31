import React, { useState } from 'react';
import { CachedImage } from '@geeksman/core-ui';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  Package,
  Search,
  Clock,
  RefreshCw,
  ShoppingBag,
  MessageSquare
} from 'lucide-react';
import { OrdersProps, Order } from './Orders';
import { OrderDetailPanelDesktop } from './OrderDetailPanel.desktop';
import { styles } from './Orders.desktop.styles';
import { getSalesPortalPolicy, ORDERS_DISABLED_MESSAGE } from '../../utils/salesPortalPolicy';

export const OrdersDesktop: React.FC<OrdersProps> = ({
  orders,
  loading,
  search,
  setSearch,
  selectedOrder,
  setSelectedOrder,
  draftCart,
  resolvedDraftLines,
  loadingDraft,
  showDraftDetail,
  setShowDraftDetail,
  updateDraftQty,
  removeDraftItem,
  submitDraftOrder,
  orderLines,
  timeline,
  loadingDetail,
  fetchOrderDetail,
  fetchOrders
}) => {
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (label: string) => {
    setCollapsedGroups(prev => ({ ...prev, [label]: !prev[label] }));
  };

  const getStatusColor = (status: Order['status']) => {
    const s = status?.toLowerCase() || '';
    if (s.includes('fulfill') || s.includes('approve') || s.includes('confirm') || s.includes('closed')) return 'var(--success)';
    if (s.includes('pending') || s.includes('draft') || s.includes('partial')) return 'var(--warning)';
    if (s.includes('cancel')) return 'var(--danger)';
    return 'var(--info)';
  };

  const getStatusProgress = (status: Order['status']) => {
    switch (status) {
      case 'DRAFT': return 20;
      case 'PENDING_APPROVAL': return 40;
      case 'APPROVED': return 60;
      case 'CONFIRMED': return 80;
      case 'FULFILLED': return 100;
      case 'CLOSED': return 100;
      default: return 0;
    }
  };

  const ORDER_STATUS_STEPS = [
    { label: 'Draft' },
    { label: 'Pending Approval' },
    { label: 'Approved' },
    { label: 'Confirmed' },
    { label: 'Fulfilled' }
  ];

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const filteredOrders = orders.filter(order => {
    const query = search.trim().toLowerCase();
    if (!query) return true;

    const orderNo = order.order_number.toLowerCase();
    const status = order.status.toLowerCase();
    const formattedDate = formatDate(order.order_date).toLowerCase();
    const amountStr = order.total_amount.toString();
    const formattedAmount = `₹${order.total_amount.toFixed(2)}`;

    const orderStr = `order ${orderNo}`;
    const orderHashStr = `order #${orderNo}`;
    const hashStr = `#${orderNo}`;

    return orderNo.includes(query) ||
           status.includes(query) ||
           formattedDate.includes(query) ||
           amountStr.includes(query) ||
           formattedAmount.includes(query) ||
           orderStr.includes(query) ||
           orderHashStr.includes(query) ||
           hashStr.includes(query);
  });

  const resolveImageUrl = (path?: string) => {
    if (!path) return "/assets/pharmaceutical-placeholder-premium.png";
    if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
      return path;
    }
    return `/api/v1/media/default-tenant/product-images/${path}`;
  };

  return (
    <div style={styles.container}>
      <style>{`
        .orders-refresh-btn {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 1rem;
          width: 38px;
          height: 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #4b5563;
          box-shadow: 0 2px 4px rgba(0,0,0,0.02);
          flex-shrink: 0;
          transition: all 0.2s ease;
          outline: none;
        }
        .orders-refresh-btn:hover {
          background: #f1f5f9;
          color: #1f2937;
          border-color: #cbd5e1;
          transform: scale(1.05);
        }
        .orders-refresh-btn:active {
          background: #e2e8f0;
          transform: scale(0.95);
        }
        .order-stepper-box { background: var(--bg-main); padding: 1.75rem; border-radius: 1.5rem; border: 1px solid var(--border); }
        .order-stepper-track { position: relative; padding: 0 0; }
        .order-stepper-line-bg { position: absolute; top: 15px; left: 50px; right: 50px; height: 4px; background: var(--border); z-index: 1; border-radius: 2px; }
        .order-stepper-steps { display: flex; justify-content: space-between; position: relative; z-index: 2; }
        .order-stepper-step { display: flex; flex-direction: column; align-items: center; gap: 0.75rem; width: 100px; }
        .order-stepper-dot { width: 34px; height: 34px; border-radius: 17px; transition: all 0.3s; }
        .order-draft-col { display: flex; flex-direction: column; gap: 2rem; }
        .order-draft-list { display: flex; flex-direction: column; gap: 1rem; }
        .order-draft-info { display: flex; align-items: center; gap: 1rem; }
        .order-draft-actions { display: flex; align-items: center; gap: 1.5rem; }
        .order-summary-row { display: flex; justify-content: space-between; align-items: center; }
        .order-header-left { display: flex; align-items: center; gap: 2.5rem; }
        .order-header-right { display: flex; align-items: center; gap: 1rem; }
        .order-empty-prompt { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; gap: 1.5rem; color: var(--text-muted); }
        .order-empty-icon-wrap { width: 100px; height: 100px; border-radius: 2.5rem; background: var(--bg-main); display: flex; align-items: center; justify-content: center; border: 1px solid var(--border); }
        .order-place-btn { background-color: var(--primary); color: #fff; border: none; padding: 0.75rem 2rem; border-radius: 0.75rem; font-weight: 700; cursor: pointer; box-shadow: 0 10px 15px -3px rgba(26, 86, 219, 0.3); }
      `}</style>
      {/* Page Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>Procurement History</h1>
          <p style={styles.headerSubtitle}>Track and manage your orders in real-time</p>
        </div>
      </div>

      <div style={styles.splitLayout}>
        {/* Master List Column */}
        <div style={styles.ordersListColumn}>
          {/* List Search & Controls */}
          <div style={styles.searchRow}>
            <div style={styles.searchContainer}>
              <Search style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={16} />
              <input
                type="text"
                placeholder="Search ID or Status..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={styles.searchInput}
              />
            </div>
            <button
              type="button"
              className="orders-refresh-btn"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (fetchOrders) {
                  void fetchOrders();
                }
              }}
              title="Refresh Orders"
            >
              <RefreshCw 
                size={16} 
                style={{ 
                  animation: loading ? 'spin 1s linear infinite' : 'none' 
                }} 
              />
            </button>
          </div>

          {/* List Content */}
          <div style={styles.listScroll}>
            {/* Draft Order Cart Item */}
            {draftCart.length > 0 && (
              <div 
                onClick={() => {
                  setSelectedOrder(null);
                  setShowDraftDetail(true);
                }}
                style={{
                  ...styles.draftCard,
                  background: showDraftDetail ? 'rgba(26, 86, 219, 0.04)' : 'var(--bg-card)',
                  border: `2px solid ${showDraftDetail ? 'var(--primary)' : 'var(--border)'}`,
                  boxShadow: showDraftDetail ? '0 10px 15px -3px rgba(26, 86, 219, 0.05)' : '0 2px 4px rgba(0,0,0,0.02)'
                }}
              >
                <div style={styles.draftCardHeader}>
                  <div style={styles.draftCardTitle}>Active Order Cart</div>
                  <div style={styles.draftCardBadge}>
                    DRAFT
                  </div>
                </div>
                <div style={styles.orderDate}>
                  {draftCart.length} items in cart
                </div>
              </div>
            )}

            {loading && orders.length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '1rem' }}>
                {[1, 2, 3, 4].map((k) => (
                  <div key={k} style={{ height: '72px', borderRadius: '0.75rem', backgroundColor: '#f1f5f9' }} />
                ))}
              </div>
            ) : filteredOrders.length === 0 && draftCart.length === 0 ? (
              <div style={styles.emptyListCard}>
                <Package size={42} style={{ marginBottom: '1rem', color: 'var(--border)' }} />
                <div style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.9rem' }}>No orders found</div>
              </div>
            ) : (() => {
              const currentYear = new Date().getFullYear();
              const monthNames = [
                "January", "February", "March", "April", "May", "June",
                "July", "August", "September", "October", "November", "December"
              ];

              const sorted = [...filteredOrders].sort((a, b) => {
                const dateA = a.order_date ? new Date(a.order_date).getTime() : 0;
                const dateB = b.order_date ? new Date(b.order_date).getTime() : 0;
                return dateB - dateA;
              });

              const groups: { label: string; items: typeof filteredOrders }[] = [];
              sorted.forEach(order => {
                const date = order.order_date ? new Date(order.order_date) : new Date();
                const year = isNaN(date.getTime()) ? new Date().getFullYear() : date.getFullYear();
                let label = "";
                if (year === currentYear) {
                  const monthIndex = isNaN(date.getTime()) ? new Date().getMonth() : date.getMonth();
                  label = monthNames[monthIndex];
                } else {
                  label = String(year);
                }

                let existing = groups.find(g => g.label === label);
                if (!existing) {
                  existing = { label, items: [] };
                  groups.push(existing);
                }
                existing.items.push(order);
              });

              return groups.map(group => (
                <div key={group.label} style={styles.groupContainer}>
                  {/* Sticky Pill Header */}
                  <div 
                    onClick={() => toggleGroup(group.label)}
                    style={styles.groupStickyHeader}
                  >
                    <span style={styles.groupPill}>
                      {group.label} ({group.items.length})
                      {collapsedGroups[group.label] ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                    </span>
                    <div style={styles.groupLine} />
                  </div>
                  <AnimatePresence initial={false}>
                    {!collapsedGroups[group.label] && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflow: 'hidden' }}
                      >
                        {group.items.map(order => (
                          <motion.div
                            key={order.id}
                            onClick={() => fetchOrderDetail(order)}
                            whileHover={{ y: -2 }}
                            style={{
                              ...styles.orderCard,
                              background: selectedOrder?.id === order.id ? 'rgba(26, 86, 219, 0.04)' : 'var(--bg-card)',
                              border: `2px solid ${selectedOrder?.id === order.id ? 'var(--primary)' : 'var(--border)'}`,
                              boxShadow: selectedOrder?.id === order.id ? '0 10px 15px -3px rgba(26, 86, 219, 0.05)' : '0 2px 4px rgba(0,0,0,0.02)'
                            }}
                          >
                            <div style={styles.orderCardHeader}>
                              <div style={styles.orderNumber}>Order {order.order_number}</div>
                              <div style={{ 
                                fontSize: '0.75rem', 
                                fontWeight: 900, 
                                color: getStatusColor(order.status), 
                                background: 'rgba(0,0,0,0.05)', 
                                padding: '0.2rem 0.6rem', 
                                borderRadius: '1rem' 
                              }}>
                                {order.status}
                              </div>
                            </div>
                            <div style={styles.orderCardFooter}>
                              <div style={styles.orderDate}>
                                {formatDate(order.order_date)}
                              </div>
                              <div style={styles.orderAmount}>
                                ₹{Number(order.total_amount).toFixed(2)}
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ));
            })()}
          </div>
        </div>

        {/* Detail View Column */}
        <OrderDetailPanelDesktop
          showDraftDetail={showDraftDetail}
          loadingDraft={loadingDraft}
          resolvedDraftLines={resolvedDraftLines}
          updateDraftQty={updateDraftQty}
          removeDraftItem={removeDraftItem}
          submitDraftOrder={submitDraftOrder}
          selectedOrder={selectedOrder}
          orderLines={orderLines}
          timeline={timeline}
          loadingDetail={loadingDetail}
          resolveImageUrl={resolveImageUrl}
          formatDate={formatDate}
          getStatusColor={getStatusColor}
          getStatusProgress={getStatusProgress}
          ORDER_STATUS_STEPS={ORDER_STATUS_STEPS}
        />
      </div>
    </div>
  );
};
