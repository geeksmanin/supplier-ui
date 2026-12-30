import React from 'react';
import { createPortal } from 'react-dom';
import { Button, ImageUpload } from '@geeksman/core-ui';
import { InventoryOrder, NullableInt, QC_TYPE_PASS } from './InventoryOrderList.types';
import { getSidebarStyles, orderMobileStyles, statusBadgeStyle, statusLabel } from './InventoryOrderList.styles';

interface InventoryOrderDetailSidebarProps {
  showSidebar: boolean;
  closeSidebar: () => void;
  activeOrder: InventoryOrder | null;
  loadingDetail: boolean;
  performingAction: boolean;
  handleApproveOrder: (orderId: number) => void;
  handleCancelOrder: (orderId: number) => void;
  resolveLocLabel: (val: string) => string;
  resolveBatchName: (variantId: string, batchId: NullableInt) => string;
  phone: string;
  email: string;
  address: string;
  isDesktop: boolean;
  attachmentUrls: string[];
  handleAttachmentChange: (urls: string[]) => void | Promise<void>;
  syncingAttachments: boolean;
}

export const InventoryOrderDetailSidebar: React.FC<InventoryOrderDetailSidebarProps> = ({
  showSidebar,
  closeSidebar,
  activeOrder,
  loadingDetail,
  performingAction,
  handleApproveOrder,
  handleCancelOrder,
  resolveLocLabel,
  resolveBatchName,
  phone,
  email,
  address,
  isDesktop,
  attachmentUrls,
  handleAttachmentChange,
  syncingAttachments,
}) => {
  if (!showSidebar) return null;

  return createPortal(
    <>
      <div style={orderMobileStyles.sidebarBackdrop} onClick={closeSidebar} />
      <div style={getSidebarStyles(isDesktop)}>
        {loadingDetail && !activeOrder ? (
          <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1 }}>
            <div style={orderMobileStyles.skeletonCard} />
            <div style={orderMobileStyles.skeletonCard} />
          </div>
        ) : activeOrder ? (
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
            <div style={{ padding: '1rem 1.5rem', backgroundColor: 'var(--color-bg-subtle, #f8fafc)', borderBottom: '1px solid var(--color-border, #e2e8f0)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700, color: 'var(--color-text-primary, #1f2937)' }}>
                    {activeOrder.order_number || `Order #${activeOrder.id}`}
                  </h3>
                  <span style={{
                    display: 'inline-block',
                    marginTop: '0.5rem',
                    padding: '2px 10px',
                    borderRadius: '999px',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    ...statusBadgeStyle(activeOrder.status),
                  }}>
                    {statusLabel(activeOrder.status)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={closeSidebar}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-bg-subtle, #f3f4f6)',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--color-text-secondary, #4b5563)',
                    fontSize: '1rem',
                    fontWeight: 'bold',
                  }}
                >
                  &times;
                </button>
              </div>

              <div style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: 'var(--color-text-secondary, #4b5563)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <div><strong>Customer:</strong> {activeOrder.customer_name}</div>
                {phone && <div><strong>Phone:</strong> {phone}</div>}
                {email && <div><strong>Email:</strong> {email}</div>}
                {address && <div><strong>Address:</strong> {address}</div>}
                <div><strong>Total Qty:</strong> {activeOrder.total_quantity}</div>
              </div>
            </div>

            <div style={{ padding: '1.5rem', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-text-secondary, #334155)', marginBottom: '0.75rem' }}>
                  Order Items ({activeOrder.items?.length || 0})
                </div>
                {activeOrder.items && activeOrder.items.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {activeOrder.items.map(item => (
                      <div
                        key={item.id}
                        style={{
                          padding: '1rem',
                          border: '1px solid var(--color-border, #e2e8f0)',
                          borderRadius: '8px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.35rem',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--color-text-primary, #1e293b)' }}>
                            {item.sku_code || item.variant_id}
                          </span>
                          <span style={{
                            fontSize: '0.75rem',
                            padding: '1px 6px',
                            borderRadius: '4px',
                            backgroundColor: item.qc_type === QC_TYPE_PASS ? 'var(--color-success-bg, #dcfce7)' : 'var(--color-danger-bg, #fee2e2)',
                            color: item.qc_type === QC_TYPE_PASS ? 'var(--color-success, #16a34a)' : 'var(--color-danger, #dc2626)',
                            fontWeight: 500,
                            textTransform: 'uppercase',
                          }}>{item.qc_type}</span>
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted, #64748b)' }}>
                          <div><strong>Qty:</strong> {item.quantity} | <strong>Batch:</strong> {resolveBatchName(item.variant_id, item.batch_id)}</div>
                          <div><strong>Location:</strong> {resolveLocLabel(item.location_id)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ padding: '1.5rem', border: '1px dashed var(--color-border, #cbd5e1)', borderRadius: '8px', color: 'var(--color-text-muted, #94a3b8)', fontSize: '0.85rem', textAlign: 'center' }}>
                    No items on this order.
                  </div>
                )}
              </div>

              <div>
                <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-text-secondary, #334155)', marginBottom: '0.75rem' }}>
                  Attachments
                </div>
                {activeOrder.status === 'pending_approval' ? (
                  <ImageUpload
                    folder="inventory-orders"
                    label="Upload supporting files (optional)"
                    value={attachmentUrls}
                    onChange={(urls) => { void handleAttachmentChange(urls); }}
                    multiple
                    maxFiles={5}
                  />
                ) : attachmentUrls.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {attachmentUrls.map((url) => (
                      <a
                        key={url}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        style={{ fontSize: '0.8rem', color: 'var(--color-primary, #2563eb)', wordBreak: 'break-all' }}
                      >
                        {url.split('/').pop() || 'Attachment'}
                      </a>
                    ))}
                  </div>
                ) : (
                  <div style={{ padding: '1rem', border: '1px dashed var(--color-border, #cbd5e1)', borderRadius: '8px', color: 'var(--color-text-muted, #94a3b8)', fontSize: '0.85rem', textAlign: 'center' }}>
                    No attachments uploaded.
                  </div>
                )}
                {syncingAttachments && (
                  <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--color-text-muted, #64748b)' }}>
                    Saving attachments...
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', padding: '1.25rem 1.5rem', borderTop: '1px solid var(--color-border, #e2e8f0)' }}>
              {activeOrder.status === 'pending_approval' && (
                <>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Button
                      variant="primary"
                      onClick={() => handleApproveOrder(activeOrder.id)}
                      disabled={performingAction}
                      style={{ flex: 1 }}
                    >
                      {performingAction ? 'Approving...' : 'Approve'}
                    </Button>
                  </div>
                  <Button
                    variant="secondary"
                    onClick={() => handleCancelOrder(activeOrder.id)}
                    disabled={performingAction}
                    style={{
                      width: '100%',
                      backgroundColor: 'var(--color-danger-bg, #fee2e2)',
                      color: 'var(--color-danger, #dc2626)',
                      border: '1px solid var(--color-danger-border, #fca5a5)',
                    }}
                  >
                    {performingAction ? 'Cancelling...' : 'Cancel Order'}
                  </Button>
                </>
              )}
              <Button variant="secondary" onClick={closeSidebar} style={{ width: '100%' }}>Close</Button>
            </div>
          </div>
        ) : null}
      </div>
    </>,
    document.body
  );
};
