import React from 'react';
import { Button, CardDataList, Input } from '@geeksman/core-ui';
import { Eye, Edit, Trash2, Plus, Upload, PackageCheck, ExternalLink } from 'lucide-react';
import { DirectReceiveModal } from '../DirectReceiveModal';
import type { PurchaseOrderListViewProps } from './PurchaseOrderList.types';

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
    <div style={{ padding: '1rem', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button onClick={onOpenCreateModal} variant="primary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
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
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <Input
          placeholder="Search PO number, supplier, status..."
          value={searchVal}
          onChange={(e) => setSearchVal(e.target.value)}
        />
      </div>

      {loading ? (
        <CardDataList data={[]} renderCard={() => null} loading={true} />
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
              onClick={() => onNavigate(`/purchase-orders/${item.id}${window.location.search}`)}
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
                        onNavigate(`/contacts-organisations/${item.supplier_id}/360`);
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
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenDirectReceive(item);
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
                    onNavigate(`/purchase-orders/${item.id}${window.location.search}`);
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
                    onNavigate(`/purchase-orders/${item.id}/edit${window.location.search}`);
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

