import React from 'react';
import { Button, DataListMobile } from '@geeksman/core-ui';
import { Eye, Edit, Trash2, Plus, Upload, PackageCheck } from 'lucide-react';
import { DirectReceiveModal } from '../DirectReceiveModal';
import type { PurchaseOrder, PurchaseOrderListViewProps } from './PurchaseOrderList.types';

export const PurchaseOrderListMobile: React.FC<PurchaseOrderListViewProps> = ({
  data,
  loading,
  searchVal,
  setSearchVal,
  isMaxxEnabled,
  selectedPOForReceive,
  onCloseDirectReceive,
  onOpenDirectReceive,
  onNavigate,
  onRefreshData,
  onOpenCreateModal,
  onDeletePO,
}) => {

  return (
    <div style={{ padding: 0, margin: 0, backgroundColor: '#FFFFFF', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ padding: '8px 12px 4px 12px', display: 'flex', gap: '8px', backgroundColor: '#FFFFFF' }}>
        <Button
          onClick={onOpenCreateModal}
          variant="primary"
          style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
        >
          <Plus size={16} /> Create PO
        </Button>
        <button
          type="button"
          onClick={() => isMaxxEnabled && onNavigate('/purchase-orders/import')}
          disabled={!isMaxxEnabled}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.4rem',
            backgroundColor: !isMaxxEnabled ? '#f1f5f9' : '#ffffff',
            border: '1px solid #cbd5e1',
            color: !isMaxxEnabled ? '#94a3b8' : '#1e40af',
            padding: '0.5rem 0.85rem',
            borderRadius: '8px',
            fontSize: '0.85rem',
            fontWeight: 600,
            cursor: !isMaxxEnabled ? 'not-allowed' : 'pointer',
            opacity: !isMaxxEnabled ? 0.65 : 1,
            whiteSpace: 'nowrap',
          }}
          title={!isMaxxEnabled ? 'MaxxERP integration is not enabled' : 'Import Purchase Orders from MaxxERP'}
        >
          <Upload size={16} color={!isMaxxEnabled ? '#94a3b8' : '#2563eb'} />
          <span>Import Maxx PO</span>
        </button>
      </div>

      <DataListMobile<PurchaseOrder>
        items={data}
        loading={loading}
        searchValue={searchVal}
        onSearchChange={setSearchVal}
        searchPlaceholder="Search PO number, supplier, status..."
        keyExtractor={(item) => String(item.id)}
        cardProps={(item, index) => {
          const isApproved = item.status === 'APPROVED' || item.status === 'SENT';
          return {
            serialNumber: index + 1,
            title: item.purchase_order_number,
            subtitle: item.supplier_name || 'General Vendor',
            footerLeft: item.order_date ? new Date(item.order_date).toLocaleDateString('en-IN') : undefined,
            footerRight: `₹${Number(item.total_amount || item.grand_total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
            badge: {
              label: item.status,
              bg: isApproved ? '#dcfce7' : '#f1f5f9',
              color: isApproved ? '#15803d' : '#475569',
            },
          };
        }}
        detailConfig={(item) => {
          const canReceive =
            item.status === 'APPROVED' ||
            item.status === 'CONFIRMED' ||
            item.status === 'ISSUED' ||
            item.status === 'DRAFT';
          return {
            title: item.purchase_order_number,
            subtitle: item.supplier_name || 'General Vendor',
            sections: [
              {
                title: 'Purchase Order Details',
                properties: [
                  { label: 'Vendor', value: item.supplier_name || 'General Vendor', fullWidth: true },
                  { label: 'Date', value: item.order_date ? new Date(item.order_date).toLocaleDateString('en-IN') : '—' },
                  { label: 'Status', value: item.status },
                ],
              },
            ],
            summary: {
              title: 'Order Total',
              rows: [
                {
                  label: 'Grand Total',
                  value: `₹${Number(item.total_amount || item.grand_total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
                  isBold: true,
                  color: '#008069',
                },
              ],
            },
            actions: [
              ...(canReceive
                ? [
                    {
                      label: 'Receive',
                      icon: <PackageCheck size={14} />,
                      variant: 'primary' as const,
                      onClick: () => onOpenDirectReceive(item),
                    },
                  ]
                : []),
              {
                label: 'View',
                icon: <Eye size={14} />,
                variant: 'secondary',
                onClick: () => onNavigate(`/purchase-orders/${item.id}${window.location.search}`),
              },
              {
                label: 'Edit',
                icon: <Edit size={14} />,
                variant: 'secondary',
                onClick: () => onNavigate(`/purchase-orders/${item.id}/edit${window.location.search}`),
              },
              {
                label: 'Delete',
                icon: <Trash2 size={14} />,
                variant: 'danger' as const,
                onClick: () => onDeletePO(item.id),
              },
            ],
          };
        }}
      />

      {selectedPOForReceive && (
        <DirectReceiveModal
          isOpen={true}
          onClose={onCloseDirectReceive}
          poId={selectedPOForReceive.poId}
          poNumber={selectedPOForReceive.poNumber}
          supplierId={selectedPOForReceive.supplierId}
          supplierName={selectedPOForReceive.supplierName}
          items={selectedPOForReceive.items}
          onSuccess={() => {
            onCloseDirectReceive();
            onRefreshData?.();
          }}
        />
      )}
    </div>
  );
};
