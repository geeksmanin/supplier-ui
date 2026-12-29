import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient, Button, Input, fetchAndCacheWarehouseSettings } from '@geeksman/core-ui';
import { Eye, Edit, Trash2, Plus, Upload, ExternalLink, PackageCheck, Truck } from 'lucide-react';
import { DirectReceiveModal, DirectReceiveItemLine } from '../DirectReceiveModal';
import { MaxxPOImportButton } from '../MaxxPOImportButton';

interface PurchaseOrder {
  id: string | number;
  purchase_order_number: string;
  supplier_name?: string;
  supplier_id?: number | string;
  order_date?: string;
  total_amount?: number;
  grand_total?: number;
  status: string;
}

interface PurchaseOrderListMobileProps {
  data: PurchaseOrder[];
  loading: boolean;
  searchVal: string;
  setSearchVal: (val: string) => void;
  onRefreshData?: () => void;
  onOpenCreateModal: () => void;
  onDeletePO?: (id: string | number) => void;
}

export const PurchaseOrderListMobile: React.FC<PurchaseOrderListMobileProps> = ({
  data,
  loading,
  searchVal,
  setSearchVal,
  onRefreshData,
  onOpenCreateModal,
  onDeletePO
}) => {
  const navigate = useNavigate();
  const [isMaxxEnabled, setIsMaxxEnabled] = useState(false);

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

  const [warehouseSettings, setWarehouseSettings] = useState<any>({ inbound_workflow_mode: 'SIMPLE' });
  const [selectedPOForReceive, setSelectedPOForReceive] = useState<{
    poId: string | number;
    poNumber: string;
    supplierId?: string | number;
    supplierName?: string;
    items: DirectReceiveItemLine[];
  } | null>(null);

  return (
    <div style={{ padding: '1rem', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button onClick={onOpenCreateModal} variant="primary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
            <Plus size={16} /> Create PO
          </Button>
          <button
            type="button"
            onClick={() => isMaxxEnabled && navigate('/purchase-orders/import')}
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
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <Input
          placeholder="Search PO number, supplier, status..."
          value={searchVal}
          onChange={(e) => setSearchVal(e.target.value)}
        />
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Loading...</div>
      ) : data.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
          No purchase orders found.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {data.map((item) => (
            <div
              key={item.id}
              id={`row-${item.id}`}
              onClick={() => navigate(`/purchase-orders/${item.id}${window.location.search}`)}
              style={{
                backgroundColor: '#fff',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                padding: '1rem',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, color: '#1d4ed8', fontFamily: 'monospace', fontSize: '0.95rem' }}>
                  {item.purchase_order_number}
                </span>
                <span style={{
                  fontSize: '0.75rem',
                  padding: '0.2rem 0.5rem',
                  backgroundColor: item.status === 'APPROVED' || item.status === 'SENT' ? '#dcfce7' : '#f1f5f9',
                  color: item.status === 'APPROVED' || item.status === 'SENT' ? '#15803d' : '#475569',
                  borderRadius: '6px',
                  fontWeight: 700
                }}>
                  {item.status}
                </span>
              </div>

              <div style={{ fontSize: '0.85rem', color: '#475569', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <div>
                  <strong>Vendor:</strong>{' '}
                  {item.supplier_id ? (
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/contacts-organisations/${item.supplier_id}/360`);
                      }}
                      style={{
                        fontWeight: 600,
                        color: '#2563eb',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        textDecoration: 'underline',
                      }}
                    >
                      <span>{item.supplier_name || `Supplier #${item.supplier_id}`}</span>
                      <ExternalLink size={12} style={{ opacity: 0.7 }} />
                    </span>
                  ) : (
                    <span>{item.supplier_name || 'General Vendor'}</span>
                  )}
                </div>
                {item.order_date && (
                  <div>
                    <strong>Date:</strong>{' '}
                    <span>{new Date(item.order_date).toLocaleDateString('en-IN')}</span>
                  </div>
                )}
                <div><strong>Total:</strong> <span style={{ fontWeight: 700, color: '#0f172a' }}>₹{Number(item.total_amount || item.grand_total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span></div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', borderTop: '1px solid #f1f5f9', paddingTop: '0.6rem' }}>
                {(item.status === 'APPROVED' || item.status === 'CONFIRMED' || item.status === 'ISSUED' || item.status === 'DRAFT') && (
                  <button
                    type="button"
                    title="Direct Receive"
                    onClick={async (e) => {
                        e.stopPropagation();
                        try {
                          const res = await apiClient.get(`/purchaseorder/purchaseorders/${item.id}`);
                          const poData = res.data?.data || item;
                          const rawItems = poData.items || poData.lines || (item as any).items || [];
                          const poItems = rawItems.map((it: any) => ({
                            id: it.id,
                            variant_id: it.variant_uuid || (it.variant_id ? String(it.variant_id) : (it.item_id ? String(it.item_id) : 'VAR-01')),
                            variant_name: it.variant_name || it.item_name || it.sku_code || 'PO Line Item',
                            ordered_qty: Number(it.ordered_quantity ?? it.quantity ?? it.ordered_qty ?? 1),
                            accepted_qty: Number(it.ordered_quantity ?? it.quantity ?? it.ordered_qty ?? 1),
                            rejected_qty: 0,
                            batch_code: it.metadata?.batch_code || it.batch_code || `BATCH-${item.purchase_order_number || item.id}`,
                            mrp: Number(it.unit_cost ?? it.unit_price ?? 0)
                          }));
                          setSelectedPOForReceive({
                            poId: item.id,
                            poNumber: item.purchase_order_number || String(item.id),
                            supplierId: item.supplier_id,
                            supplierName: item.supplier_name,
                            items: poItems.length > 0 ? poItems : [{
                              id: 1,
                              variant_id: 'ITEM-01',
                              variant_name: 'PO Inbound Stock',
                              ordered_qty: 1,
                              accepted_qty: 1,
                              rejected_qty: 0,
                              batch_code: `BATCH-${item.purchase_order_number || item.id}`
                            }]
                          });
                        } catch (err) {
                          console.error('Failed to load purchase order lines for receipt:', err);
                          const rawItems = (item as any).items || [];
                          const poItems = rawItems.map((it: any) => ({
                            id: it.id,
                            variant_id: it.variant_uuid || (it.variant_id ? String(it.variant_id) : (it.item_id ? String(it.item_id) : 'VAR-01')),
                            variant_name: it.variant_name || it.item_name || it.sku_code || 'PO Line Item',
                            ordered_qty: Number(it.ordered_quantity ?? it.quantity ?? it.ordered_qty ?? 1),
                            accepted_qty: Number(it.ordered_quantity ?? it.quantity ?? it.ordered_qty ?? 1),
                            rejected_qty: 0,
                            batch_code: it.metadata?.batch_code || it.batch_code || `BATCH-${item.purchase_order_number || item.id}`,
                            mrp: Number(it.unit_cost ?? it.unit_price ?? 0)
                          }));
                          if (poItems.length > 0) {
                            setSelectedPOForReceive({
                              poId: item.id,
                              poNumber: item.purchase_order_number || String(item.id),
                              supplierId: item.supplier_id,
                              supplierName: item.supplier_name,
                              items: poItems
                            });
                          }
                        }
                      }}
                      style={{ border: 'none', backgroundColor: '#ecfdf5', color: '#047857', borderStyle: 'solid', borderWidth: '1px', borderColor: '#a7f3d0', padding: '0.4rem 0.6rem', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem', fontWeight: 600 }}
                    >
                      <PackageCheck size={14} /> Receive
                    </button>
                )}
                <button
                  type="button"
                  title="View Details"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/purchase-orders/${item.id}${window.location.search}`);
                  }}
                  style={{ border: 'none', backgroundColor: '#eff6ff', color: '#2563eb', padding: '0.4rem 0.6rem', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem', fontWeight: 600 }}
                >
                  <Eye size={14} /> View
                </button>
                <button
                  type="button"
                  title="Edit PO"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/purchase-orders/${item.id}/edit${window.location.search}`);
                  }}
                  style={{ border: 'none', backgroundColor: '#f8fafc', color: '#475569', borderStyle: 'solid', borderWidth: '1px', borderColor: '#cbd5e1', padding: '0.4rem 0.6rem', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem', fontWeight: 600 }}
                >
                  <Edit size={14} /> Edit
                </button>
                <button
                  type="button"
                  title="Delete PO"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeletePO?.(item.id);
                  }}
                  style={{ border: 'none', backgroundColor: '#fef2f2', color: '#ef4444', padding: '0.4rem 0.6rem', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem', fontWeight: 600 }}
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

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

