import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Button, Input, Select, FilterIcon, PlusIcon } from '@geeksman/core-ui';
import { InventoryOrderListViewProps } from './InventoryOrderList.types';
import { orderMobileStyles, statusBadgeStyle, statusLabel } from './InventoryOrderList.styles';
import { InventoryOrderDetailSidebar } from './InventoryOrderDetailSidebar';

export const InventoryOrderListMobile: React.FC<InventoryOrderListViewProps> = ({
  performingAction,
  handleApproveOrder,
  handleCancelOrder,
  data,
  loading,
  searchVal,
  setSearchVal,
  statusFilter,
  setStatusFilter,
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
  const [filtersOpen, setFiltersOpen] = useState(false);

  const phone = activeOrder ? formatNullableString(activeOrder.customer_phone) : '';
  const email = activeOrder ? formatNullableString(activeOrder.customer_email) : '';
  const address = activeOrder ? formatNullableString(activeOrder.customer_address) : '';

  return (
    <div style={orderMobileStyles.container}>
      <div style={orderMobileStyles.headerRow}>
        <div>
          <h1 style={orderMobileStyles.title}>Inventory Orders</h1>
          <span style={orderMobileStyles.subtitle}>WMS Outbound</span>
        </div>
        <button onClick={() => setFiltersOpen(true)} style={orderMobileStyles.filterBtn}>
          <FilterIcon size={14} />
          Filters {searchVal || statusFilter ? '(Active)' : ''}
        </button>
      </div>

      {loading ? (
        <div style={orderMobileStyles.listCol}>
          <div style={orderMobileStyles.skeletonCard} />
          <div style={orderMobileStyles.skeletonCard} />
          <div style={orderMobileStyles.skeletonCard} />
        </div>
      ) : data.length === 0 ? (
        <div style={orderMobileStyles.emptyState}>No orders found.</div>
      ) : (
        <div style={orderMobileStyles.listCol}>
          {data.map((order) => (
            <div key={order.id} id={`row-${order.id}`} style={orderMobileStyles.card}>
              <div style={orderMobileStyles.cardHeader}>
                <button type="button" onClick={() => openOrderDetail(order)} style={orderMobileStyles.orderLinkBtn}>
                  {order.order_number || `Order #${order.id}`}
                </button>
                <span style={{ ...orderMobileStyles.badgeBase, ...statusBadgeStyle(order.status) }}>
                  {statusLabel(order.status)}
                </span>
              </div>

              <div style={orderMobileStyles.cardMeta}>
                <div><strong>Customer:</strong> {order.customer_name}</div>
                <div><strong>Total Quantity:</strong> {order.total_quantity}</div>
                <div style={orderMobileStyles.cardTime}>
                  <span><strong>Created:</strong> {formatNullableTime(order.created_at)}</span>
                  {formatNullableString(order.created_by) && (
                    <span> · <strong>By:</strong> {formatNullableString(order.created_by)}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {createPortal(
        <button onClick={onCreateOrder} style={orderMobileStyles.fab} aria-label="Create inventory order">
          <PlusIcon size={20} strokeWidth={2.5} />
        </button>,
        document.body
      )}

      {filtersOpen && createPortal(
        <>
          <div onClick={() => setFiltersOpen(false)} style={orderMobileStyles.backdrop} />
          <div style={orderMobileStyles.sheet}>
            <div style={orderMobileStyles.sheetHeader}>
              <span style={orderMobileStyles.sheetTitle}>Filters</span>
              <button onClick={() => setFiltersOpen(false)} style={orderMobileStyles.closeIconBtn}>
                &times;
              </button>
            </div>

            <div style={orderMobileStyles.listCol}>
              <div>
                <label style={orderMobileStyles.fieldLabel}>Search Order / Customer</label>
                <Input
                  value={searchVal}
                  onChange={(e) => setSearchVal(e.target.value)}
                  placeholder="Order No. or Customer Name..."
                />
              </div>

              <div>
                <label style={orderMobileStyles.fieldLabel}>Status</label>
                <Select
                  value={statusFilter}
                  onChange={(val) => setStatusFilter(String(val))}
                  options={[
                    { value: '', label: 'All Statuses' },
                    { value: 'pending_approval', label: 'Pending Approval' },
                    { value: 'approved', label: 'Approved' },
                    { value: 'cancelled', label: 'Cancelled' },
                  ]}
                />
              </div>

              <Button variant="primary" onClick={() => setFiltersOpen(false)} style={{ width: '100%' }}>
                Apply Filters
              </Button>
            </div>
          </div>
        </>,
        document.body
      )}

      <InventoryOrderDetailSidebar
        showSidebar={showSidebar}
        closeSidebar={closeSidebar}
        activeOrder={activeOrder}
        loadingDetail={loadingDetail}
        performingAction={performingAction}
        handleApproveOrder={handleApproveOrder}
        handleCancelOrder={handleCancelOrder}
        resolveLocLabel={resolveLocLabel}
        resolveBatchName={resolveBatchName}
        phone={phone}
        email={email}
        address={address}
        isDesktop={isDesktop}
        attachmentUrls={attachmentUrls}
        handleAttachmentChange={handleAttachmentChange}
        syncingAttachments={syncingAttachments}
      />

      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};
