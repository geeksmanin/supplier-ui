import React from 'react';
import { CachedImage } from '@geeksman/core-ui';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X } from 'lucide-react';
import { Order, OrderLine, TimelineEvent } from './Orders';
import { styles } from './Orders.mobile.styles';
import { getSalesPortalPolicy, ORDERS_DISABLED_MESSAGE } from '../../utils/salesPortalPolicy';

export interface OrderDetailSheetMobileProps {
  showDraftDetail: boolean;
  setShowDraftDetail: (val: boolean) => void;
  loadingDraft: boolean;
  resolvedDraftLines: any[];
  updateDraftQty: (productId: string, qty: number) => void;
  removeDraftItem: (productId: string) => void;
  submitDraftOrder: (remarks?: string) => Promise<void>;
  selectedOrder: Order | null;
  setSelectedOrder: (order: Order | null) => void;
  orderLines: OrderLine[];
  timeline: TimelineEvent[];
  loadingDetail: boolean;
  resolveImageUrl: (path?: string) => string;
  formatDate: (dateStr: string) => string;
  getStatusColor: (status: string) => string;
  getStatusProgress: (status: Order['status']) => number;
  ORDER_STATUS_STEPS: { label: string }[];
}

export const OrderDetailSheetMobile: React.FC<OrderDetailSheetMobileProps> = ({
  showDraftDetail,
  setShowDraftDetail,
  loadingDraft,
  resolvedDraftLines,
  updateDraftQty,
  removeDraftItem,
  submitDraftOrder,
  selectedOrder,
  setSelectedOrder,
  orderLines,
  timeline,
  loadingDetail,
  resolveImageUrl,
  formatDate,
  getStatusColor,
  getStatusProgress,
  ORDER_STATUS_STEPS,
}) => (
  <>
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
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", padding: "0.5rem 0" }}>{[1, 2, 3].map((k) => (<div key={k} style={{ height: "64px", borderRadius: "1rem", backgroundColor: "#f1f5f9" }} />))}</div>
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
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", padding: "0.5rem 0" }}>{[1, 2, 3].map((k) => (<div key={k} style={{ height: "64px", borderRadius: "1rem", backgroundColor: "#f1f5f9" }} />))}</div>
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

  </>
);
