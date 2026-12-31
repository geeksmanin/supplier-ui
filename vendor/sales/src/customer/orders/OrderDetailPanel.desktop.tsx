import React from 'react';
import { CachedImage } from '@geeksman/core-ui';
import { ShoppingBag, MessageSquare, Clock } from 'lucide-react';
import { Order, OrderLine, TimelineEvent } from './Orders';
import { styles } from './Orders.desktop.styles';
import { getSalesPortalPolicy, ORDERS_DISABLED_MESSAGE } from '../../utils/salesPortalPolicy';

export interface OrderDetailPanelDesktopProps {
  showDraftDetail: boolean;
  loadingDraft: boolean;
  resolvedDraftLines: any[];
  updateDraftQty: (productId: string, qty: number) => void;
  removeDraftItem: (productId: string) => void;
  submitDraftOrder: (remarks?: string) => Promise<void>;
  selectedOrder: Order | null;
  orderLines: OrderLine[];
  timeline: TimelineEvent[];
  loadingDetail: boolean;
  resolveImageUrl: (path?: string) => string;
  formatDate: (dateStr: string) => string;
  getStatusColor: (status: string) => string;
  getStatusProgress: (status: Order['status']) => number;
  ORDER_STATUS_STEPS: { label: string }[];
}

export const OrderDetailPanelDesktop: React.FC<OrderDetailPanelDesktopProps> = ({
  showDraftDetail,
  loadingDraft,
  resolvedDraftLines,
  updateDraftQty,
  removeDraftItem,
  submitDraftOrder,
  selectedOrder,
  orderLines,
  timeline,
  loadingDetail,
  resolveImageUrl,
  formatDate,
  getStatusColor,
  getStatusProgress,
  ORDER_STATUS_STEPS,
}) => (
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
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", padding: "1rem" }}>{[1, 2, 3].map((k) => (<div key={k} style={{ height: "64px", borderRadius: "0.75rem", backgroundColor: "#f1f5f9" }} />))}</div>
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

);
