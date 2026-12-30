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
        <div style={styles.loadingBox}>
          <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>
            <Clock size={40} color="var(--primary)" />
          </div>
          <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Loading orders...</span>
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
      <AnimatePresence>
        {(selectedOrder || showDraftDetail) && (
          <div style={styles.sheetOverlay}>
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              style={styles.sheetModal}
            >
              {/* Header */}
              <div style={styles.sheetHeader}>
                <div className="mob-flex-row-sm">
                  <button
                    onClick={() => {
                      setSelectedOrder(null);
                      setShowDraftDetail(false);
                    }}
                    style={styles.sheetCloseBtn}
                  >
                    <X size={18} />
                  </button>
                  <div className="mob-flex-col">
                    <span style={styles.orderNumber}>
                      {showDraftDetail ? 'Active Order Cart' : `Order #${selectedOrder?.order_number}`}
                    </span>
                    <span style={styles.orderDate}>
                      {showDraftDetail ? 'Review and configure quantities' : formatDate(selectedOrder?.order_date || '')}
                    </span>
                  </div>
                </div>
                <div className="mob-flex-row-sm">
                  {!showDraftDetail && selectedOrder && (
                    <button
                      onClick={() => {
                        setSelectedOrder(null);
                        window.location.hash = `#/tickets?ref_type=order&ref_id=${selectedOrder.id}`;
                      }}
                      style={styles.ticketBtn}
                    >
                      <MessageSquare size={14} /> Support
                    </button>
                  )}
                  <span style={styles.draftCartBadge}>
                    {showDraftDetail ? 'DRAFT' : selectedOrder?.status}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div style={styles.sheetBody}>
                {showDraftDetail ? (
                  loadingDraft ? (
                    <div style={styles.loadingBox}>
                      <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>
                        <Clock size={32} color="var(--primary)" />
                      </div>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Loading draft details...</span>
                    </div>
                  ) : (
                    <div className="mob-group-gap">
                      <div className="mob-group-gap">
                        <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 900, color: 'var(--text-dark)' }}>Order Items ({resolvedDraftLines.length})</h3>
                        {resolvedDraftLines.map((line, idx) => {
                          const variantImg = resolveImageUrl(line.media_paths?.[0]);
                          return (
                            <div key={line.id || idx} className="mob-draft-card">
                              <div className="mob-flex-row-sm">
                                <CachedImage
                                  src={variantImg}
                                  alt={line.sku}
                                  style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--bg-card)', flexShrink: 0 }}
                                />
                                <div className="mob-flex-1">
                                  <div style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-dark)', marginBottom: '0.25rem' }}>{line.product_name}</div>
                                  <div style={styles.orderDate}>SKU: {line.sku}</div>
                                  <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.5rem' }}>₹{line.price.toFixed(2)}</div>

                                  <div style={styles.orderCardFooter}>
                                    <div className="mob-qty-control">
                                      <button
                                        onClick={() => updateDraftQty(line.id, line.quantity - 1)}
                                        className="mob-qty-btn"
                                      >
                                        -
                                      </button>
                                      <input
                                        type="number"
                                        value={line.quantity}
                                        onChange={(e) => updateDraftQty(line.id, parseInt(e.target.value) || 1)}
                                        className="mob-qty-input"
                                      />
                                      <button
                                        onClick={() => updateDraftQty(line.id, line.quantity + 1)}
                                        className="mob-qty-btn"
                                      >
                                        +
                                      </button>
                                    </div>

                                    <button
                                      onClick={() => removeDraftItem(line.id)}
                                      className="mob-remove-btn"
                                    >
                                      Remove
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Summary Card */}
                      <div className="mob-summary-box">
                        <span style={styles.orderDate}>Net Order Value</span>
                        <span style={{ fontSize: '1.3rem', fontWeight: 950, color: 'var(--primary)' }}>
                          ₹{resolvedDraftLines.reduce((sum, line) => sum + (line.quantity * line.price), 0).toFixed(2)}
                        </span>
                      </div>

                      {/* Submit Button */}
                      {!getSalesPortalPolicy().allow_place_order && (
                        <div style={{ padding: '0.6rem 0.75rem', borderRadius: '8px', backgroundColor: '#fef3c7', border: '1px solid #fcd34d', color: '#92400e', fontSize: '0.78rem', fontWeight: 600, marginTop: '0.75rem' }}>
                          {ORDERS_DISABLED_MESSAGE}
                        </div>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'stretch', marginTop: '1rem' }}>
                        <button
                          onClick={() => submitDraftOrder()}
                          disabled={!getSalesPortalPolicy().allow_place_order}
                          className="mob-submit-btn"
                          style={!getSalesPortalPolicy().allow_place_order ? { opacity: 0.6, cursor: 'not-allowed' } : undefined}
                        >
                          {getSalesPortalPolicy().allow_place_order ? 'Place Order' : 'Orders Paused'}
                        </button>
                      </div>
                    </div>
                  )
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {loadingDetail ? (
                      <div style={styles.loadingBox}>
                        <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>
                          <Clock size={32} color="var(--primary)" />
                        </div>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>Loading order details...</span>
                      </div>
                    ) : (
                      <>
                        {/* Stepper Progress */}
                        {selectedOrder && (
                          <div className="mob-order-stepper-box">
                            <div style={{ position: 'relative' }}>
                              {selectedOrder.status !== 'CANCELLED' && (
                                <div style={{ position: 'absolute', top: '12px', left: '20px', right: '20px', height: '3px', background: 'var(--border)', zIndex: 1 }} />
                              )}
                              <div style={{
                                position: 'absolute',
                                top: '12px',
                                left: '20px',
                                width: selectedOrder.status === 'CANCELLED' ? 0 : `calc((100% - 40px) * ${getStatusProgress(selectedOrder.status) / 100})`,
                                height: '3px',
                                background: 'var(--primary)',
                                zIndex: 1,
                                transition: 'width 0.8s ease'
                              }} />
                              <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', zIndex: 2 }}>
                                {selectedOrder.status === 'CANCELLED' ? (
                                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', gap: '0.4rem' }}>
                                    <div style={{ width: '24px', height: '24px', borderRadius: '12px', background: 'var(--danger)', border: '3px solid var(--bg-card)' }} />
                                    <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--danger)' }}>Cancelled</span>
                                  </div>
                                ) : (
                                  ORDER_STATUS_STEPS.map((step, idx) => {
                                    const progress = getStatusProgress(selectedOrder.status);
                                    const stepProgress = (idx / (ORDER_STATUS_STEPS.length - 1)) * 100;
                                    const isPast = progress >= stepProgress;
                                    return (
                                      <div key={step.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '50px', gap: '0.4rem' }}>
                                        <div style={{
                                          width: '24px',
                                          height: '24px',
                                          borderRadius: '12px',
                                          background: isPast ? 'var(--primary)' : 'var(--bg-card)',
                                          border: `3px solid ${isPast ? 'var(--bg-card)' : 'var(--border)'}`,
                                          boxShadow: isPast ? '0 0 0 2px var(--primary)' : 'none'
                                        }} />
                                        <span style={{ fontSize: '0.65rem', fontWeight: 700, color: isPast ? 'var(--text-dark)' : 'var(--text-muted)', textAlign: 'center' }}>
                                          {step.label}
                                        </span>
                                      </div>
                                    );
                                  })
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Items Section */}
                        <div style={styles.orderCard}>
                          <span style={styles.orderNumber}>Items in Order ({orderLines.length})</span>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            {orderLines.map((item, idx) => (
                              <div key={item.id || idx} className="mob-order-line-item">
                                <div style={{ flex: 1, minWidth: 0, paddingRight: '0.75rem' }}>
                                  <div style={styles.orderNumber}>{item.product_name_snapshot}</div>
                                  <div style={styles.orderDate}>Qty: {item.quantity} × ₹{Number(item.unit_price).toFixed(2)}</div>
                                </div>
                                <span style={styles.orderAmount}>₹{Number(item.line_total).toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Summary Section */}
                        {selectedOrder && (
                          <div style={styles.summaryCard}>
                            <span style={styles.orderNumber}>Total Order Value</span>
                            <span style={{ fontSize: '1.2rem', fontWeight: 950, color: 'var(--primary)' }}>
                              ₹{Number(selectedOrder.total_amount).toFixed(2)}
                            </span>
                          </div>
                        )}

                        {/* Timeline Events */}
                        {timeline.length > 0 && (
                          <div style={styles.timelineCard}>
                            <span style={styles.orderNumber}>Order Timeline</span>
                            <div style={styles.timelineTrack}>
                              {timeline.map((event, idx) => (
                                <div key={event.id || idx} style={{ position: 'relative' }}>
                                  <div style={styles.timelineDot} />
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-dark)' }}>{event.action}</span>
                                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{formatDate(event.created_at)}</span>
                                  </div>
                                  <span style={styles.orderDate}>By {event.actor_name}</span>
                                  {event.remark && (
                                    <div style={{ margin: '0.35rem 0 0 0', fontSize: '0.8rem', color: 'var(--text-dark)', fontStyle: 'italic', background: 'var(--bg-card)', padding: '0.4rem 0.6rem', borderRadius: '0.4rem', border: '1px solid var(--border)' }}>
                                      "{event.remark}"
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
