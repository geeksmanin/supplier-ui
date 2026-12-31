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
  MessageSquare,
  X
} from 'lucide-react';
import { OrdersProps, Order } from './Orders';
import { OrderDetailSheetMobile } from './OrderDetailSheet.mobile';
import { styles } from './Orders.mobile.styles';
import { getSalesPortalPolicy, ORDERS_DISABLED_MESSAGE } from '../../utils/salesPortalPolicy';

export const OrdersMobile: React.FC<OrdersProps> = ({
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
        .mob-order-item { background: #fff; border-radius: 1.25rem; padding: 1rem; border: 1px solid var(--border); display: flex; flex-direction: column; gap: 1rem; }
        .mob-order-stepper-box { background: var(--bg-main); padding: 1.25rem; border-radius: 1.25rem; border: 1px solid var(--border); }
        .mob-order-line-item { display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 0; border-bottom: 1px solid var(--border); }
        .mob-qty-control { display: flex; alignItems: center; background-color: #ffffff; border: 1px solid var(--border); border-radius: 8px; overflow: hidden; }
        .mob-draft-card { background: #fff; padding: 1rem; border-radius: 1.25rem; border: 1px solid var(--border); display: flex; flex-direction: column; gap: 0.75rem; }
        .mob-summary-box { background: #fff; padding: 1rem 1.25rem; border-radius: 1.25rem; border: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; }
        .mob-submit-btn { background-color: var(--primary); color: #fff; border: none; padding: 0.85rem 2rem; border-radius: 0.75rem; font-weight: 700; cursor: pointer; width: 100%; box-shadow: 0 4px 12px rgba(26, 86, 219, 0.2); font-size: 1rem; }
        .mob-flex-col { display: flex; flex-direction: column; }
        .mob-flex-between { display: flex; justify-content: space-between; align-items: center; }
        .mob-qty-btn { border: none; background: transparent; width: 30px; height: 30px; cursor: pointer; color: var(--text-muted); }
        .mob-qty-input { width: 35px; height: 30px; border: none; border-left: 1px solid var(--border); border-right: 1px solid var(--border); text-align: center; font-weight: 700; }
        .mob-remove-btn { background: transparent; border: none; color: var(--danger); cursor: pointer; font-weight: 700; font-size: 0.85rem; }
        .mob-list-gap { display: flex; flex-direction: column; gap: 1rem; }
        .mob-group-gap { display: flex; flex-direction: column; gap: 0.75rem; }
        .mob-flex-row { display: flex; gap: 1rem; align-items: center; }
        .mob-flex-row-sm { display: flex; align-items: center; gap: 0.75rem; }
        .mob-flex-1 { flex: 1; }
        .mob-row-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.25rem; }
        .mob-timeline-remark { margin: 0.35rem 0 0 0; font-size: 0.8rem; color: var(--text-dark); font-style: italic; background: #fff; padding: 0.4rem 0.6rem; border-radius: 0.4rem; border: 1px solid var(--border); }
      `}</style>
      {/* Floating/Fixed Search Bar */}
      <div style={styles.stickySearchWrap}>
        <div style={styles.searchRow}>
          <div style={styles.searchContainer}>
            <Search style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
            <input
              type="text"
              placeholder="Search by Order ID or Status..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={styles.searchInput}
            />
          </div>
          <button
            onClick={fetchOrders}
            disabled={loading}
            style={styles.refreshBtn}
            title="Refresh"
          >
            <RefreshCw 
              size={18} 
              style={{ 
                animation: loading ? 'spin 1s linear infinite' : 'none' 
              }} 
            />
          </button>
        </div>
      </div>

      {/* Draft Order Cart Item */}
      {draftCart.length > 0 && (
        <div
          onClick={() => {
            setSelectedOrder(null);
            setShowDraftDetail(true);
          }}
          style={styles.draftCartCard}
        >
          <div style={styles.draftCartHeader}>
            <div style={styles.draftCartTitle}>Active Order Cart</div>
            <div style={styles.draftCartBadge}>
              DRAFT
            </div>
          </div>
          <div style={styles.orderDate}>
            {draftCart.length} items in cart
          </div>
        </div>
      )}

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '0.5rem 0' }}>
          {[1, 2, 3, 4].map((k) => (
            <div key={k} style={{ height: '80px', borderRadius: '1rem', backgroundColor: '#f1f5f9' }} />
          ))}
        </div>
      ) : filteredOrders.length === 0 && draftCart.length === 0 ? (
        <div style={styles.emptyCard}>
          <Package size={48} style={{ marginBottom: '1rem', color: 'var(--border)' }} />
          <h3 style={{ color: 'var(--text-muted)', fontSize: '1.1rem', margin: 0 }}>No orders found</h3>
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

        return (
          <div className="mob-list-gap">
            {groups.map(group => (
              <div key={group.label} className="mob-group-gap">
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
                      {group.items.map((order) => (
                        <motion.div
                          key={order.id}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => fetchOrderDetail(order)}
                          className="mob-order-item"
                        >
                          <div className="mob-flex-row">
                            <div style={{
                              width: '48px',
                              height: '48px',
                              borderRadius: '0.85rem',
                              background: 'rgba(26, 86, 219, 0.05)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'var(--primary)',
                              flexShrink: 0
                            }}>
                              <ShoppingBag size={24} />
                            </div>
                            <div className="mob-flex-1">
                              <div className="mob-row-head">
                                <div style={styles.orderNumber}>Order {order.order_number}</div>
                                <div style={{
                                  fontSize: '0.6rem',
                                  fontWeight: 950,
                                  color: getStatusColor(order.status),
                                  background: 'rgba(0,0,0,0.05)',
                                  padding: '0.15rem 0.4rem',
                                  borderRadius: '0.5rem'
                                }}>
                                  {order.status}
                                </div>
                              </div>
                              <div style={styles.orderCardFooter}>
                                <span style={styles.orderDate}>{formatDate(order.order_date)}</span>
                                <span style={styles.orderAmount}>₹{Number(order.total_amount).toFixed(2)}</span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        );
      })()}

      {/* Slide-Up Bottom Sheet Modal for Detail */}
      <OrderDetailSheetMobile
        showDraftDetail={showDraftDetail}
        setShowDraftDetail={setShowDraftDetail}
        loadingDraft={loadingDraft}
        resolvedDraftLines={resolvedDraftLines}
        updateDraftQty={updateDraftQty}
        removeDraftItem={removeDraftItem}
        submitDraftOrder={submitDraftOrder}
        selectedOrder={selectedOrder}
        setSelectedOrder={setSelectedOrder}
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
  );
};
