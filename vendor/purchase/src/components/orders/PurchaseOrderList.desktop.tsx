import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient, DataTable, Button, Input, fetchAndCacheWarehouseSettings } from '@geeksman/core-ui';
import { Eye, Edit, Trash2, Plus, Search, Upload, ExternalLink, PackageCheck, Truck } from 'lucide-react';
import { MaxxPOImportButton } from '../MaxxPOImportButton';
import { DirectReceiveModal, DirectReceiveItemLine } from '../DirectReceiveModal';

interface PurchaseOrder {
  id: string | number;
  purchase_order_number: string;
  company_id?: number;
  branch_id?: number;
  supplier_id?: number | string;
  supplier_name?: string;
  order_date?: string;
  total_amount?: number;
  grand_total?: number;
  status: string;
}

interface PurchaseOrderListDesktopProps {
  data: PurchaseOrder[];
  total: number;
  loading: boolean;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  pageSize: number;
  setPageSize: (size: number) => void;
  searchVal: string;
  setSearchVal: (val: string) => void;
  columnFilters?: Record<string, string>;
  setColumnFilters?: (filters: Record<string, string>) => void;
  onRefreshData?: () => void;
  onOpenCreateModal: () => void;
  onDeletePO?: (id: string | number) => void;
}

export const PurchaseOrderListDesktop: React.FC<PurchaseOrderListDesktopProps> = ({
  data,
  total,
  loading,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  searchVal,
  setSearchVal,
  columnFilters,
  setColumnFilters,
  onRefreshData,
  onOpenCreateModal,
  onDeletePO
}) => {
  const navigate = useNavigate();
  const [isMaxxEnabled, setIsMaxxEnabled] = useState(false);
  const [warehouseSettings, setWarehouseSettings] = useState<any>({ inbound_workflow_mode: 'SIMPLE' });
  const [selectedPOForReceive, setSelectedPOForReceive] = useState<{
    poId: string | number;
    poNumber: string;
    supplierId?: string | number;
    supplierName?: string;
    items: DirectReceiveItemLine[];
  } | null>(null);

  useEffect(() => {
    let isMounted = true;
    const checkMaxxStatus = async () => {
      try {
        const res = await apiClient.get('/integrations/sync/maxxerp/status');
        if (isMounted && res.data?.data?.enabled) {
          setIsMaxxEnabled(true);
        }
      } catch {
        try {
          const res = await apiClient.get('/sync/maxxerp/status');
          if (isMounted && res.data?.data?.enabled) {
            setIsMaxxEnabled(true);
          }
        } catch {}
      }
    };
    checkMaxxStatus();

    // Fetch and sync Warehouse Settings on boot with IndexedDB cache
    fetchAndCacheWarehouseSettings().then((st) => {
      if (isMounted && st) {
        setWarehouseSettings(st);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const getStatusBadge = (val: string) => {
    let bg = '#f1f5f9';
    let fg = '#475569';
    if (val === 'APPROVED') { bg = '#dcfce7'; fg = '#15803d'; }
    else if (val === 'REACHED') { bg = '#dbeafe'; fg = '#1e40af'; }
    else if (val === 'RECEIVED') { bg = '#ede9fe'; fg = '#6d28d9'; }
    else if (val === 'CLOSED') { bg = '#e2e8f0'; fg = '#334155'; }
    else if (val === 'DRAFT') { bg = '#fef3c7'; fg = '#b45309'; }

    return (
      <span style={{
        fontSize: '0.75rem',
        padding: '0.2rem 0.55rem',
        backgroundColor: bg,
        color: fg,
        borderRadius: '6px',
        fontWeight: 700,
        letterSpacing: '0.02em',
        display: 'inline-block'
      }}>
        {val}
      </span>
    );
  };

  const columns = [
    {
      key: 'sno',
      label: 'S.No.',
      width: '60px',
      render: (_val: any, _row: any, idx: number) => (currentPage - 1) * pageSize + idx + 1
    },
    {
      key: 'purchase_order_number',
      label: 'PO Number',
      sortable: true,
      filterType: 'text' as const,
      filterPlaceholder: 'Filter PO #',
      render: (val: string, row: PurchaseOrder) => (
        <span
          onClick={() => navigate(`/purchase-orders/${row.id}${window.location.search}`)}
          style={{
            fontWeight: 700,
            color: '#1d4ed8',
            fontFamily: 'monospace',
            fontSize: '0.875rem',
            cursor: 'pointer'
          }}
        >
          {val}
        </span>
      )
    },
    {
      key: 'supplier_name',
      label: 'Supplier / Vendor',
      filterType: 'text' as const,
      filterPlaceholder: 'Filter Vendor',
      render: (_val: any, row: PurchaseOrder) => {
        const name = row.supplier_name || (row.supplier_id ? `Supplier #${row.supplier_id}` : 'General Vendor');
        if (row.supplier_id) {
          return (
            <span
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/contacts-organisations/${row.supplier_id}/360`);
              }}
              style={{
                fontWeight: 600,
                color: '#2563eb',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
              title={`View ${name} Organisation Profile`}
              onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
              onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
            >
              <span>{name}</span>
              <ExternalLink size={13} style={{ opacity: 0.7 }} />
            </span>
          );
        }
        return (
          <span style={{ fontWeight: 600, color: '#1e293b' }}>
            {name}
          </span>
        );
      }
    },
    {
      key: 'order_date',
      label: 'Order Date',
      sortable: true,
      render: (_val: any, row: PurchaseOrder) => (
        <span style={{ fontSize: '0.825rem', color: '#64748b' }}>
          {row.order_date ? new Date(row.order_date).toLocaleDateString('en-IN') : '-'}
        </span>
      )
    },
    {
      key: 'total_amount',
      label: 'Total Value (₹)',
      sortable: true,
      render: (_val: any, row: PurchaseOrder) => (
        <span style={{ fontWeight: 700, color: '#0f172a' }}>
          ₹{Number(row.total_amount || row.grand_total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </span>
      )
    },
    {
      key: 'status',
      label: 'Status',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'DRAFT', value: 'DRAFT' },
        { label: 'APPROVED', value: 'APPROVED' },
        { label: 'REACHED', value: 'REACHED' },
        { label: 'RECEIVED', value: 'RECEIVED' },
        { label: 'CLOSED', value: 'CLOSED' }
      ],
      render: (val: string) => getStatusBadge(val)
    },
    {
      key: 'actions',
      label: 'Actions',
      width: '120px',
      render: (_val: any, row: PurchaseOrder) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <button
            type="button"
            title="View Details"
            onClick={() => navigate(`/purchase-orders/${row.id}${window.location.search}`)}
            style={{
              border: 'none',
              backgroundColor: '#eff6ff',
              color: '#2563eb',
              padding: '0.4rem',
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background-color 0.15s ease'
            }}
          >
            <Eye size={15} />
          </button>
          {(row.status === 'APPROVED' || row.status === 'CONFIRMED' || row.status === 'ISSUED' || row.status === 'DRAFT') && (
            <button
              type="button"
              title="Mark as Arrived / Direct Receive"
              onClick={async () => {
                  try {
                    const res = await apiClient.get(`/purchaseorder/purchaseorders/${row.id}`);
                    const poData = res.data?.data || row;
                    const rawItems = poData.items || poData.lines || (row as any).items || [];
                    const poItems = rawItems.map((it: any) => ({
                      id: it.id,
                      variant_id: it.variant_uuid || (it.variant_id ? String(it.variant_id) : (it.item_id ? String(it.item_id) : 'VAR-01')),
                      variant_name: it.variant_name || it.item_name || it.sku_code || 'PO Line Item',
                      ordered_qty: Number(it.ordered_quantity ?? it.quantity ?? it.ordered_qty ?? 1),
                      accepted_qty: Number(it.ordered_quantity ?? it.quantity ?? it.ordered_qty ?? 1),
                      rejected_qty: 0,
                      batch_code: it.metadata?.batch_code || it.batch_code || `BATCH-${row.purchase_order_number || row.id}`,
                      mrp: Number(it.unit_cost ?? it.unit_price ?? 0)
                    }));
                    setSelectedPOForReceive({
                      poId: row.id,
                      poNumber: row.purchase_order_number || String(row.id),
                      supplierId: row.supplier_id,
                      supplierName: row.supplier_name,
                      items: poItems.length > 0 ? poItems : [{
                        id: 1,
                        variant_id: 'ITEM-01',
                        variant_name: 'PO Inbound Stock',
                        ordered_qty: 1,
                        accepted_qty: 1,
                        rejected_qty: 0,
                        batch_code: `BATCH-${row.purchase_order_number || row.id}`
                      }]
                    });
                  } catch (err) {
                    console.error('Failed to load purchase order lines for receipt:', err);
                    const rawItems = (row as any).items || [];
                    const poItems = rawItems.map((it: any) => ({
                      id: it.id,
                      variant_id: it.variant_uuid || (it.variant_id ? String(it.variant_id) : (it.item_id ? String(it.item_id) : 'VAR-01')),
                      variant_name: it.variant_name || it.item_name || it.sku_code || 'PO Line Item',
                      ordered_qty: Number(it.ordered_quantity ?? it.quantity ?? it.ordered_qty ?? 1),
                      accepted_qty: Number(it.ordered_quantity ?? it.quantity ?? it.ordered_qty ?? 1),
                      rejected_qty: 0,
                      batch_code: it.metadata?.batch_code || it.batch_code || `BATCH-${row.purchase_order_number || row.id}`,
                      mrp: Number(it.unit_cost ?? it.unit_price ?? 0)
                    }));
                    if (poItems.length > 0) {
                      setSelectedPOForReceive({
                        poId: row.id,
                        poNumber: row.purchase_order_number || String(row.id),
                        supplierId: row.supplier_id,
                        supplierName: row.supplier_name,
                        items: poItems
                      });
                    }
                  }
                }}
                style={{
                  border: 'none',
                  backgroundColor: '#ecfdf5',
                  color: '#047857',
                  padding: '0.4rem',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderStyle: 'solid',
                  borderWidth: '1px',
                  borderColor: '#a7f3d0',
                  transition: 'background-color 0.15s ease'
                }}
              >
                <PackageCheck size={15} />
              </button>
          )}
          <button
            type="button"
            title="Edit Purchase Order"
            onClick={() => navigate(`/purchase-orders/${row.id}/edit${window.location.search}`)}
            style={{
              border: 'none',
              backgroundColor: '#f8fafc',
              color: '#475569',
              padding: '0.4rem',
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderStyle: 'solid',
              borderWidth: '1px',
              borderColor: '#cbd5e1',
              transition: 'background-color 0.15s ease'
            }}
          >
            <Edit size={15} />
          </button>
          <button
            type="button"
            title="Delete Purchase Order"
            onClick={() => onDeletePO?.(row.id)}
            style={{
              border: 'none',
              backgroundColor: '#fef2f2',
              color: '#ef4444',
              padding: '0.4rem',
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background-color 0.15s ease'
            }}
          >
            <Trash2 size={15} />
          </button>
        </div>
      )
    }
  ];

  return (
    <div style={{ padding: '1rem 1.5rem', fontFamily: 'Inter, sans-serif', width: '100%', boxSizing: 'border-box' }}>
      <DataTable
        columns={columns}
        data={data}
        searchVal={searchVal}
        setSearchVal={setSearchVal}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        searchPlaceholder="Search PO number, supplier, status..."
        pageSize={pageSize}
        setPageSize={setPageSize}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalItems={total}
        loading={loading}
        onRefresh={onRefreshData}
        onRowClick={(row) => navigate(`/purchase-orders/${row.id}${window.location.search}`)}
        actionButton={
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <button
              type="button"
              onClick={() => isMaxxEnabled && navigate('/purchase-orders/import')}
              disabled={!isMaxxEnabled}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                backgroundColor: !isMaxxEnabled ? '#f1f5f9' : '#ffffff',
                border: '1px solid #cbd5e1',
                color: !isMaxxEnabled ? '#94a3b8' : '#1e40af',
                padding: '0.5rem 0.95rem',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: !isMaxxEnabled ? 'not-allowed' : 'pointer',
                opacity: !isMaxxEnabled ? 0.65 : 1,
                whiteSpace: 'nowrap',
                transition: 'all 0.2s',
                boxShadow: !isMaxxEnabled ? 'none' : '0 1px 2px rgba(0,0,0,0.05)',
              }}
              title={!isMaxxEnabled ? 'MaxxERP integration is not enabled' : 'Import Purchase Orders from MaxxERP'}
            >
              <Upload size={16} color={!isMaxxEnabled ? '#94a3b8' : '#2563eb'} />
              <span>Import Maxx Purchase Order</span>
            </button>
            <Button onClick={onOpenCreateModal} variant="primary" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', whiteSpace: 'nowrap' }}>
              <Plus size={16} /> Create Purchase Order
            </Button>
          </div>
        }
      />

      {selectedPOForReceive && (
        <DirectReceiveModal
          isOpen={true}
          onClose={() => setSelectedPOForReceive(null)}
          poId={selectedPOForReceive.poId}
          poNumber={selectedPOForReceive.poNumber}
          supplierId={selectedPOForReceive.supplierId}
          supplierName={selectedPOForReceive.supplierName}
          items={selectedPOForReceive.items}
          onSuccess={() => {
            setSelectedPOForReceive(null);
            onRefreshData?.();
          }}
        />
      )}
    </div>
  );
};

