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
              onClick={async (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (fetchOrders) {
                  await fetchOrders();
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
              <div style={{ padding: '4rem 0', textAlign: 'center', color: 'var(--text-muted)' }}>
                <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite', marginBottom: '1rem' }}>
                  <Clock size={32} />
                </div>
                <div>Loading orders...</div>
                <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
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
        <div style={styles.detailPanel}>
          {showDraftDetail ? (
            <>
              <div style={styles.detailHeader}>
                <div>
                  <h2 style={styles.detailTitle}>Active Order Cart</h2>
                  <div style={styles.detailSubtitle}>Review and configure quantities before placing order</div>
                </div>
                <span style={styles.draftCardBadge}>
                  DRAFT
                </span>
              </div>

              <div style={styles.detailBody}>
                {loadingDraft ? (
                  <div style={styles.emptyDetail}>
                    <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>
                      <Clock size={40} color="var(--primary)" />
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>Loading draft details...</div>
                  </div>
                ) : (
                  <div className="order-draft-col">
                    {/* Itemized List */}
                    <div className="order-draft-list">
                      {resolvedDraftLines.map((line) => {
                        const variantImg = resolveImageUrl(line.media_paths?.[0]);
                        return (
                          <div key={line.id} style={styles.draftItemCard}>
                            <div className="order-draft-info">
                              <CachedImage 
                                src={variantImg} 
                                alt={line.sku} 
                                style={styles.draftItemImg} 
                              />
                              <div>
                                <div style={styles.orderNumber}>{line.product_name}</div>
                                <div style={styles.orderDate}>SKU: {line.sku}</div>
                                <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--primary)', marginTop: '0.25rem' }}>₹{line.price.toFixed(2)}</div>
                              </div>
                            </div>
                            
                            <div className="order-draft-actions">
                              <div style={styles.qtyControl}>
                                <button 
                                  onClick={() => updateDraftQty(line.id, line.quantity - 1)}
                                  style={styles.qtyBtn}
                                >
                                  -
                                </button>
                                <input
                                  type="number"
                                  value={line.quantity}
                                  onChange={(e) => updateDraftQty(line.id, parseInt(e.target.value) || 1)}
                                  style={styles.qtyInput}
                                />
                                <button 
                                  onClick={() => updateDraftQty(line.id, line.quantity + 1)}
                                  style={styles.qtyBtn}
                                >
                                  +
                                </button>
                              </div>
                              
                              <button 
                                onClick={() => removeDraftItem(line.id)}
                                style={styles.removeBtn}
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Summary Card */}
                    <div style={styles.draftSummaryCard}>
                      <div className="order-summary-row">
                        <span style={styles.draftCardTitle}>Net Order Value</span>
                        <span style={{ fontWeight: 900, fontSize: '2rem', color: 'var(--primary)' }}>
                          ₹{resolvedDraftLines.reduce((sum, line) => sum + (line.quantity * line.price), 0).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <div style={{ textAlign: 'right', marginTop: '1rem' }}>
                      {!getSalesPortalPolicy().allow_place_order && (
                        <div style={{ padding: '0.6rem 0.75rem', borderRadius: '8px', backgroundColor: '#fef3c7', border: '1px solid #fcd34d', color: '#92400e', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.6rem', textAlign: 'left' }}>
                          {ORDERS_DISABLED_MESSAGE}
                        </div>
                      )}
                      <button 
                        onClick={() => submitDraftOrder()}
                        disabled={!getSalesPortalPolicy().allow_place_order}
                        className="order-place-btn"
                        style={!getSalesPortalPolicy().allow_place_order ? { opacity: 0.6, cursor: 'not-allowed' } : undefined}
                      >
                        {getSalesPortalPolicy().allow_place_order ? 'Place Order' : 'Orders Paused'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : selectedOrder ? (
            <>
              <div style={styles.detailHeader}>
                <div className="order-header-left">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <h2 style={styles.detailTitle}>Order #{selectedOrder.order_number}</h2>
                      <div style={styles.detailSubtitle}>{formatDate(selectedOrder.order_date)}</div>
                    </div>
                  </div>
                </div>
                <div className="order-header-right">
                  <button
                    onClick={() => {
                      window.location.hash = `#/tickets?ref_type=order&ref_id=${selectedOrder.id}`;
                    }}
                    style={styles.ticketBtn}
                  >
                    <MessageSquare size={16} /> Raise Ticket
                  </button>
                  <span style={{ 
                    fontSize: '0.85rem', 
                    fontWeight: 900, 
                    color: getStatusColor(selectedOrder.status), 
                    background: 'rgba(0,0,0,0.05)', 
                    padding: '0.4rem 1rem', 
                    borderRadius: '1.5rem' 
                  }}>
                    {selectedOrder.status}
                  </span>
                </div>
              </div>

              <div style={styles.detailBody}>
                {loadingDetail ? (
                  <div style={styles.emptyDetail}>
                    <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>
                      <Clock size={40} color="var(--primary)" />
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>Getting Order data...</div>
                  </div>
                ) : (
                  <div className="order-draft-col">
                    {/* Logistics Timeline Progress */}
                    <div className="order-stepper-box">
                      <div className="order-stepper-track">
                        {selectedOrder.status !== 'CANCELLED' && (
                          <div className="order-stepper-line-bg" />
                        )}

                        <div style={{
                          position: 'absolute',
                          top: '15px',
                          left: '50px',
                          width: selectedOrder.status === 'CANCELLED' ? 0 : `calc((100% - 100px) * ${getStatusProgress(selectedOrder.status) / 100})`,
                          height: '4px',
                          background: 'var(--primary)',
                          zIndex: 1,
                          borderRadius: '2px',
                          transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)'
                        }} />
                        <div className="order-stepper-steps">
                          {selectedOrder.status === 'CANCELLED' ? (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', width: '100%' }}>
                              <div style={{
                                width: '34px',
                                height: '34px',
                                borderRadius: '17px',
                                background: 'var(--danger)',
                                border: '5px solid var(--bg-card)',
                                boxShadow: '0 0 0 2px var(--danger)',
                              }} />
                              <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--danger)' }}>Order Cancelled</span>
                            </div>
                          ) : (
                            ORDER_STATUS_STEPS.map((step, idx) => {
                              const progress = getStatusProgress(selectedOrder.status);
                              const stepProgress = (idx / (ORDER_STATUS_STEPS.length - 1)) * 100;
                              const isPast = progress >= stepProgress;

                              return (
                                <div key={step.label} className="order-stepper-step">
                                  <div style={{
                                    width: '34px',
                                    height: '34px',
                                    borderRadius: '17px',
                                    background: isPast ? 'var(--primary)' : 'var(--bg-card)',
                                    border: `5px solid ${isPast ? 'var(--bg-card)' : 'var(--border)'}`,
                                    boxShadow: isPast ? '0 0 0 2px var(--primary)' : 'none',
                                    transition: 'all 0.3s'
                                  }} />
                                  <span style={{ fontSize: '0.85rem', fontWeight: 800, color: isPast ? 'var(--text-dark)' : 'var(--text-muted)', textAlign: 'center' }}>{step.label}</span>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Itemized Manifest Table */}
                    <div style={styles.manifestTable}>
                      {/* Header Row */}
                      <div style={styles.tableHeaderRow}>
                        <div style={styles.tableHeaderCell}>#</div>
                        <div style={styles.tableHeaderCell}>Product Details</div>
                        <div style={styles.tableHeaderCell}>Qty</div>
                        <div style={styles.tableHeaderCell}>Rate</div>
                        <div style={{ ...styles.tableHeaderCell, color: 'var(--primary)' }}>Net Amount</div>
                      </div>

                      {/* Data Rows */}
                      {orderLines.map((item, idx) => (
                        <React.Fragment key={item.id || idx}>
                          <div style={{ display: 'contents' }}>
                            <div style={styles.tableCellCenter}>{idx + 1}</div>
                            <div style={styles.tableCell}>
                              <div style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-dark)', marginBottom: '0.25rem' }}>{item.product_name_snapshot}</div>
                            </div>
                            <div style={styles.tableCellCenter}>
                              <span style={{ background: 'rgba(26, 86, 219, 0.05)', color: 'var(--primary)', padding: '0.4rem 0.85rem', borderRadius: '0.65rem', fontWeight: 900, fontSize: '0.9rem' }}>
                                {item.quantity}
                              </span>
                            </div>
                            <div style={styles.tableCellRight}>
                              <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-dark)' }}>₹{Number(item.unit_price).toFixed(2)}</div>
                            </div>
                            <div style={{ ...styles.tableCellRight, fontSize: '1.15rem', color: 'var(--primary)' }}>
                              ₹{Number(item.line_total).toFixed(2)}
                            </div>
                          </div>
                        </React.Fragment>
                      ))}
                    </div>

                    {/* Summary Card */}
                    <div style={styles.draftSummaryCard}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--text-dark)' }}>Net Payable Amount</span>
                        <span style={{ fontWeight: 900, fontSize: '2rem', color: 'var(--primary)' }}>
                          ₹{Number(selectedOrder.total_amount).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* Timeline Events */}
                    {timeline.length > 0 && (
                      <div style={styles.timelineCard}>
                        <div style={{ color: 'var(--text-muted)', marginBottom: '1.25rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.8rem' }}>Order Log & Remarks</div>
                        <div style={styles.timelineTrack}>
                          {timeline.map((event, idx) => (
                            <div key={event.id || idx} style={{ position: 'relative' }}>
                              <div style={styles.timelineDot} />
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                                <span style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-dark)' }}>{event.action}</span>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{formatDate(event.created_at)}</span>
                              </div>
                              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>By {event.actor_name}</p>
                              {event.remark && (
                                <p style={styles.timelineRemark}>
                                  "{event.remark}"
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div style={styles.emptyDetail}>
              <div className="order-empty-icon-wrap">
                <ShoppingBag size={48} style={{ opacity: 0.15 }} />
              </div>
              <div style={styles.orderNumber}>Select an order to view details</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
