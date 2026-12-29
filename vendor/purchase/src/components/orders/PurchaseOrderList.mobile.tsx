import React, { useState } from 'react';
import { Button, DataListMobile } from '@geeksman/core-ui';
import { Eye, Edit, Trash2, Plus, PackageCheck } from 'lucide-react';
import { DirectReceiveModal, DirectReceiveItemLine } from '../DirectReceiveModal';
import type { PurchaseOrder, PurchaseOrderListMobileProps } from './PurchaseOrderList.types';

export const PurchaseOrderListMobile: React.FC<PurchaseOrderListMobileProps> = ({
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
  const [selectedPOForReceive, setSelectedPOForReceive] = useState<{
    poId: string | number;
    poNumber: string;
    supplierId?: string | number;
    supplierName?: string;
    items: DirectReceiveItemLine[];
  } | null>(null);

  const openReceiveModal = (item: PurchaseOrder) => {
    const rawItems = (item as any).items || (item as any).lines || [];
    const poItems: DirectReceiveItemLine[] = rawItems.map((it: any) => ({
      id: it.id,
      variant_id: it.variant_uuid || (it.variant_id ? String(it.variant_id) : it.item_id ? String(it.item_id) : 'VAR-01'),
      variant_name: it.variant_name || it.item_name || it.sku_code || 'PO Line Item',
      ordered_qty: Number(it.ordered_quantity ?? it.quantity ?? it.ordered_qty ?? 1),
      accepted_qty: Number(it.ordered_quantity ?? it.quantity ?? it.ordered_qty ?? 1),
      rejected_qty: 0,
      batch_code: it.metadata?.batch_code || it.batch_code || `BATCH-${item.purchase_order_number || item.id}`,
      mrp: Number(it.unit_cost ?? it.unit_price ?? 0),
    }));

    setSelectedPOForReceive({
      poId: item.id,
      poNumber: item.purchase_order_number || String(item.id),
      supplierId: item.supplier_id,
      supplierName: item.supplier_name,
      items:
        poItems.length > 0
          ? poItems
          : [
              {
                id: 1,
                variant_id: 'ITEM-01',
                variant_name: 'PO Inbound Stock',
                ordered_qty: 1,
                accepted_qty: 1,
                rejected_qty: 0,
                batch_code: `BATCH-${item.purchase_order_number || item.id}`,
              },
            ],
    });
  };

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
                      onClick: () => openReceiveModal(item),
                    },
                  ]
                : []),
              {
                label: 'View',
                icon: <Eye size={14} />,
                variant: 'secondary',
                onClick: () => {
                  window.location.hash = `#/purchase-orders/${item.id}${window.location.search}`;
                },
              },
              {
                label: 'Edit',
                icon: <Edit size={14} />,
                variant: 'secondary',
                onClick: () => {
                  window.location.hash = `#/purchase-orders/${item.id}/edit${window.location.search}`;
                },
              },
              ...(onDeletePO
                ? [
                    {
                      label: 'Delete',
                      icon: <Trash2 size={14} />,
                      variant: 'danger' as const,
                      onClick: () => onDeletePO(item.id),
                    },
                  ]
                : []),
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
