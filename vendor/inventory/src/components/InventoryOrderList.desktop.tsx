import React from 'react';
import { Button, DataTable, Input, Select, ImageUpload } from '@geeksman/core-ui';

const QC_TYPE_PASS = 'pass' as const;

type InventoryOrderStatus = 'pending_approval' | 'approved' | 'cancelled';
type NullableString = string | { String: string; Valid: boolean } | null;
type NullableInt = number | { Int64: number; Valid: boolean } | null;
type NullableTime = string | { Time: string; Valid: boolean } | null;

interface InventoryOrderItem {
  id: number;
  inventory_order_id: number;
  variant_id: string;
  sku_code: string;
  batch_id: NullableInt;
  location_id: string;
  qc_type: 'pass' | 'fail';
  quantity: number;
}

interface InventoryOrder {
  id: number;
  order_number: string;
  customer_name: string;
  customer_phone: NullableString;
  customer_email: NullableString;
  customer_address: NullableString;
  status: InventoryOrderStatus;
  total_quantity: number;
  created_at?: NullableTime;
  created_by?: NullableString;
  items?: InventoryOrderItem[];
}

interface InventoryOrderListDesktopProps {
  performingAction: boolean;
  handleApproveOrder: (orderId: number) => void;
  handleCancelOrder: (orderId: number) => void;
  data: InventoryOrder[];
  total: number;
  loading: boolean;
  searchVal: string;
  setSearchVal: (val: string) => void;
  statusFilter: string;
  setStatusFilter: (val: string) => void;
  currentPage: number;
  setCurrentPage: (val: number) => void;
  pageSize: number;
  setPageSize: (val: number) => void;
  fetchData: () => void;
  openOrderDetail: (order: InventoryOrder) => void;
  onCreateOrder: () => void;
  showSidebar: boolean;
  closeSidebar: () => void;
  activeOrder: InventoryOrder | null;
  loadingDetail: boolean;
  resolveLocLabel: (val: string) => string;
  resolveBatchName: (variantId: string, batchId: NullableInt) => string;
  formatNullableString: (val: NullableString) => string;
  formatNullableTime: (val: NullableTime | undefined) => string;
  isDesktop: boolean;
  attachmentUrls: string[];
  handleAttachmentChange: (urls: string[]) => void | Promise<void>;
  syncingAttachments: boolean;
}

export const InventoryOrderListDesktop: React.FC<InventoryOrderListDesktopProps> = ({
  performingAction,
  handleApproveOrder,
  handleCancelOrder,
  data,
  total,
  loading,
  searchVal,
  setSearchVal,
  statusFilter,
  setStatusFilter,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  fetchData,
  openOrderDetail,
  onCreateOrder,
  showSidebar,
  closeSidebar,
  activeOrder,
  loadingDetail,
  resolveLocLabel,
  resolveBatchName,
  formatNullableString,
  formatNullableTime,
  isDesktop,
  attachmentUrls,
  handleAttachmentChange,
  syncingAttachments,
}) => {
  const statusLabel = (status: InventoryOrderStatus): string => {
    if (status === 'pending_approval') return 'Pending Approval';
    if (status === 'approved') return 'Approved';
    if (status === 'cancelled') return 'Cancelled';
    return status;
  };

  const statusBadgeStyle = (status: InventoryOrderStatus): React.CSSProperties => {
    if (status === 'approved') return { backgroundColor: '#dcfce7', color: '#16a34a' };
    if (status === 'cancelled') return { backgroundColor: '#fee2e2', color: '#dc2626' };
    if (status === 'pending_approval') return { backgroundColor: '#fef9c3', color: '#ca8a04' };
    return { backgroundColor: '#f1f5f9', color: '#475569' };
  };

  const columns = [
    {
      key: 'order_number',
      label: 'Order Number',
      sortable: true,
      render: (val: string, row: InventoryOrder) => (
        <button
          type="button"
          onClick={() => openOrderDetail(row)}
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            color: '#4f46e5',
            fontWeight: 600,
            cursor: 'pointer',
            textAlign: 'left'
          }}
        >
          {val || `Order #${row.id}`}
        </button>
      )
    },
    {
      key: 'customer_name',
      label: 'Customer Name',
      sortable: true,
    },
    {
      key: 'total_quantity',
      label: 'Total Qty',
      align: 'right' as const,
      render: (val: number) => <span style={{ fontWeight: 500 }}>{val}</span>
    },
    {
      key: 'status',
      label: 'Status',
      render: (val: InventoryOrderStatus) => (
        <span style={{
          padding: '2px 8px',
          borderRadius: '12px',
          fontWeight: 600,
          fontSize: '0.8rem',
          textTransform: 'uppercase',
          ...statusBadgeStyle(val)
        }}>{statusLabel(val)}</span>
      )
    },
    {
      key: 'created_at',
      label: 'Created At',
      render: (_: unknown, row: InventoryOrder) => (
        <span style={{ fontSize: '0.85rem', color: '#475569', whiteSpace: 'nowrap' }}>
          {formatNullableTime(row.created_at)}
        </span>
      )
    },
    {
      key: 'created_by',
      label: 'Created By',
      render: (_: unknown, row: InventoryOrder) => (
        <span style={{ fontSize: '0.85rem', color: '#475569' }}>
          {formatNullableString(row.created_by) || '—'}
        </span>
      )
    }
  ];

  const sidebarStyles: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    right: 0,
    width: isDesktop ? '620px' : '100%',
    height: '100vh',
    backgroundColor: '#ffffff',
    boxShadow: '-4px 0 15px rgba(0, 0, 0, 0.1)',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
    borderLeft: '1px solid #e5e7eb',
    animation: 'slideInRight 0.25s ease-out'
  };

  const backdropStyles: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    backdropFilter: 'blur(4px)',
    zIndex: 999
  };

  const phone = activeOrder ? formatNullableString(activeOrder.customer_phone) : '';
  const email = activeOrder ? formatNullableString(activeOrder.customer_email) : '';
  const address = activeOrder ? formatNullableString(activeOrder.customer_address) : '';

  return (
    <div style={{ padding: '2rem', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>Inventory Orders</h1>
          <p style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem' }}>
            Manage outbound inventory allocation requests for customer orders.
          </p>
        </div>
        <Button variant="primary" onClick={onCreateOrder}>+ Create Inventory Order</Button>
      </div>

      <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.25rem', maxWidth: '640px' }}>
          <div style={{ flex: 2 }}>
            <Input
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              placeholder="Search order / customer..."
            />
          </div>
          <div style={{ flex: 1 }}>
            <Select
              value={statusFilter}
              onChange={(val) => setStatusFilter(String(val))}
              options={[
                { value: '', label: 'All Statuses' },
                { value: 'pending_approval', label: 'Pending Approval' },
                { value: 'approved', label: 'Approved' },
                { value: 'cancelled', label: 'Cancelled' }
              ]}
            />
          </div>
        </div>

        <DataTable
          columns={columns}
          data={data}
          searchVal={searchVal}
          setSearchVal={setSearchVal}
          pageSize={pageSize}
          setPageSize={setPageSize}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalItems={total}
          loading={loading}
          onRefresh={fetchData}
          hideAutoActionColumn
          hideFilterRow
        />
      </div>

      {showSidebar && (
        <>
          <div style={backdropStyles} onClick={closeSidebar} />
          <div style={sidebarStyles}>
            {loadingDetail && !activeOrder ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, color: '#64748b' }}>
                Loading order details...
              </div>
            ) : activeOrder ? (
              <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
                <div style={{ padding: '1rem 1.5rem', backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700, color: '#1f2937' }}>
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
                        ...statusBadgeStyle(activeOrder.status)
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
                        backgroundColor: '#f3f4f6',
                        border: 'none',
                        cursor: 'pointer',
                        color: '#4b5563',
                        fontSize: '1rem',
                        fontWeight: 'bold'
                      }}
                    >
                      &times;
                    </button>
                  </div>

                  <div style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: '#4b5563', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <div><strong>Customer:</strong> {activeOrder.customer_name}</div>
                    {phone && <div><strong>Phone:</strong> {phone}</div>}
                    {email && <div><strong>Email:</strong> {email}</div>}
                    {address && <div><strong>Address:</strong> {address}</div>}
                    <div><strong>Total Qty:</strong> {activeOrder.total_quantity}</div>
                  </div>
                </div>

                <div style={{ padding: '1.5rem', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#334155', marginBottom: '0.75rem' }}>
                      Order Items ({activeOrder.items?.length || 0})
                    </div>
                    {activeOrder.items && activeOrder.items.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {activeOrder.items.map(item => (
                          <div
                            key={item.id}
                            style={{
                              padding: '1rem',
                              border: '1px solid #e2e8f0',
                              borderRadius: '8px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '0.35rem'
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontWeight: 600, fontSize: '0.875rem', color: '#1e293b' }}>
                                {item.sku_code || item.variant_id}
                              </span>
                              <span style={{
                                fontSize: '0.75rem',
                                padding: '1px 6px',
                                borderRadius: '4px',
                                backgroundColor: item.qc_type === QC_TYPE_PASS ? '#dcfce7' : '#fee2e2',
                                color: item.qc_type === QC_TYPE_PASS ? '#16a34a' : '#dc2626',
                                fontWeight: 500,
                                textTransform: 'uppercase'
                              }}>{item.qc_type}</span>
                            </div>
                            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                              <div><strong>Qty:</strong> {item.quantity} | <strong>Batch:</strong> {resolveBatchName(item.variant_id, item.batch_id)}</div>
                              <div><strong>Location:</strong> {resolveLocLabel(item.location_id)}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div style={{ padding: '1.5rem', border: '1px dashed #cbd5e1', borderRadius: '8px', color: '#94a3b8', fontSize: '0.85rem', textAlign: 'center' }}>
                        No items on this order.
                      </div>
                    )}
                  </div>

                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#334155', marginBottom: '0.75rem' }}>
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
                            style={{ fontSize: '0.85rem', color: '#2563eb', wordBreak: 'break-all' }}
                          >
                            {url.split('/').pop() || 'Attachment'}
                          </a>
                        ))}
                      </div>
                    ) : (
                      <div style={{ padding: '1.5rem', border: '1px dashed #cbd5e1', borderRadius: '8px', color: '#94a3b8', fontSize: '0.85rem', textAlign: 'center' }}>
                        No attachments uploaded.
                      </div>
                    )}
                    {syncingAttachments && (
                      <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#64748b' }}>
                        Saving attachments...
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', padding: '1.25rem 1.5rem', borderTop: '1px solid #e2e8f0' }}>
                  {activeOrder.status === 'pending_approval' && (
                    <>
                      <Button
                        variant="primary"
                        onClick={() => handleApproveOrder(activeOrder.id)}
                        disabled={performingAction}
                      >
                        {performingAction ? 'Approving...' : 'Approve'}
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => handleCancelOrder(activeOrder.id)}
                        disabled={performingAction}
                        style={{
                          backgroundColor: '#fee2e2',
                          color: '#dc2626',
                          border: '1px solid #fca5a5'
                        }}
                      >
                        {performingAction ? 'Cancelling...' : 'Cancel Order'}
                      </Button>
                    </>
                  )}
                  <Button variant="secondary" onClick={closeSidebar}>Close</Button>
                </div>
              </div>
            ) : null}
          </div>
        </>
      )}

      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </div>
  );
};
