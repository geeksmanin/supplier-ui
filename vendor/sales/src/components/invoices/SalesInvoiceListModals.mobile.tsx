import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import { Receipt, BookOpen } from 'lucide-react';
import { SalesInvoice } from '../SalesInvoiceList';
import { UnifiedVoucherPosting } from '../../hooks/useSalesInvoices';

interface ConvertModalViewProps {
  onClose: () => void;
  salesOrders: any[];
  selectedOrderId: string;
  setSelectedOrderId: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const ConvertSalesOrderSheetMobile: React.FC<ConvertModalViewProps> = ({
  onClose,
  salesOrders,
  selectedOrderId,
  setSelectedOrderId,
  onSubmit,
}) => (
  <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.45)', display: 'flex', alignItems: 'flex-end', zIndex: 1000 }} onClick={onClose}>
    <div style={{ backgroundColor: '#ffffff', borderRadius: '16px 16px 0 0', padding: '1.25rem', width: '100%' }} onClick={(e) => e.stopPropagation()}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
        <Receipt size={18} color="#2563eb" />
        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>Convert Sales Order</h3>
      </div>
      <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <Select
          options={[
            { label: '-- Select Sales Order --', value: '' },
            ...salesOrders.map((so: any) => ({
              label: `${so.order_number || `Order #${so.id}`}`,
              value: String(so.id),
            })),
          ]}
          value={selectedOrderId}
          onChange={(val) => setSelectedOrderId(String(val))}
          placeholder="Choose order..."
        />
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={!selectedOrderId}>Convert</Button>
        </div>
      </form>
    </div>
  </div>
);

interface PostingsDrawerViewProps {
  invoice: SalesInvoice;
  postings: UnifiedVoucherPosting[];
  loading: boolean;
  onClose: () => void;
  onEditInvoice: (invoiceId: number) => void;
}

export const SalesInvoicePostingsSheetMobile: React.FC<PostingsDrawerViewProps> = ({
  invoice,
  postings,
  loading,
  onClose,
  onEditInvoice,
}) => (
  <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.35)', display: 'flex', alignItems: 'flex-end', zIndex: 1000 }} onClick={onClose}>
    <div style={{ backgroundColor: '#ffffff', borderRadius: '16px 16px 0 0', padding: '1.25rem', width: '100%', maxHeight: '85vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BookOpen size={16} color="#2563eb" />
          <strong style={{ fontSize: '0.95rem' }}>#{invoice.invoice_number} Postings</strong>
        </div>
        <Button variant="secondary" onClick={() => onEditInvoice(invoice.id)}>Edit</Button>
      </div>

      {loading ? (
        <div className="si-skeleton-box" style={{ height: '64px' }} />
      ) : postings.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {postings.map((v) => (
            <div key={v.id} className="si-m-subcard">
              <strong style={{ fontSize: '0.8rem', fontFamily: 'monospace' }}>{v.voucher_number} ({v.voucher_type})</strong>
              {(v.lines || []).map((l) => (
                <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                  <span>{l.account_name || l.account_id}</span>
                  <strong>{l.side === 'DEBIT' ? 'Dr' : 'Cr'} ₹{Number(l.amount || 0).toFixed(2)}</strong>
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div style={{ padding: '1.5rem', textAlign: 'center', color: '#64748b', fontSize: '0.82rem' }}>
          No voucher postings found.
        </div>
      )}
    </div>
  </div>
);
