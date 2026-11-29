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

export const ConvertSalesOrderDialogDesktop: React.FC<ConvertModalViewProps> = ({
  onClose,
  salesOrders,
  selectedOrderId,
  setSelectedOrderId,
  onSubmit,
}) => (
  <div
    style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}
    onClick={onClose}
  >
    <div style={{ backgroundColor: '#ffffff', borderRadius: '14px', padding: '1.75rem', width: '100%', maxWidth: '480px', border: '1px solid #e2e8f0' }} onClick={(e) => e.stopPropagation()}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
        <Receipt size={20} color="#2563eb" />
        <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>Convert Sales Order to Invoice</h3>
      </div>
      <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <label className="si-m-label">Select Sales Order</label>
          <Select
            options={[
              { label: '-- Select Sales Order --', value: '' },
              ...salesOrders.map((so: any) => ({
                label: `${so.order_number || `Order #${so.id}`}${so.customer_name_snapshot ? ` • ${so.customer_name_snapshot}` : ''}`,
                value: String(so.id),
              })),
            ]}
            value={selectedOrderId}
            onChange={(val) => setSelectedOrderId(String(val))}
            placeholder="Choose order to convert..."
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={!selectedOrderId}>Convert to Invoice</Button>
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

export const SalesInvoicePostingsDrawerDesktop: React.FC<PostingsDrawerViewProps> = ({
  invoice,
  postings,
  loading,
  onClose,
  onEditInvoice,
}) => (
  <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.35)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'flex-end', zIndex: 1000 }} onClick={onClose}>
    <div style={{ backgroundColor: '#ffffff', padding: '2rem', width: '100%', maxWidth: '680px', height: '100vh', overflowY: 'auto', borderLeft: '1px solid #e2e8f0', boxSizing: 'border-box' }} onClick={(e) => e.stopPropagation()}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BookOpen size={18} color="#2563eb" />
            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>Double-Entry Accounting Ledger</h3>
          </div>
          <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem', color: '#64748b' }}>
            Invoice #{invoice.invoice_number} • Total: ₹{Number(invoice.total_amount || 0).toFixed(2)}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Button variant="secondary" onClick={() => onEditInvoice(invoice.id)}>Edit Invoice</Button>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#94a3b8' }}>&times;</button>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div className="si-skeleton-box" style={{ width: '60%' }} />
          <div className="si-skeleton-box" style={{ width: '100%', height: '80px' }} />
        </div>
      ) : postings.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {postings.map((v) => (
            <div key={v.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div className="si-m-subcard">
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                  <span>Voucher ({v.voucher_type}):</span>
                  <strong style={{ fontFamily: 'monospace' }}>{v.voucher_number}</strong>
                </div>
                <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{v.narration || 'Sales invoice voucher posting'}</div>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', border: '1px solid #e2e8f0' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f1f5f9', textAlign: 'left' }}>
                    <th style={{ padding: '0.6rem 0.8rem' }}>Account / Subledger</th>
                    <th style={{ padding: '0.6rem 0.8rem', textAlign: 'right' }}>Debit (₹)</th>
                    <th style={{ padding: '0.6rem 0.8rem', textAlign: 'right' }}>Credit (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {(v.lines || []).map((l) => (
                    <tr key={l.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.6rem 0.8rem', fontWeight: 600 }}>
                        {l.account_name || l.account_id}
                        {l.subledger_type ? ` (${l.subledger_type}:${l.subledger_id})` : ''}
                      </td>
                      <td style={{ padding: '0.6rem 0.8rem', textAlign: 'right', color: l.side === 'DEBIT' ? '#15803d' : '#94a3b8' }}>
                        {l.side === 'DEBIT' ? `₹${Number(l.amount || 0).toFixed(2)}` : '-'}
                      </td>
                      <td style={{ padding: '0.6rem 0.8rem', textAlign: 'right', color: l.side === 'CREDIT' ? '#2563eb' : '#94a3b8' }}>
                        {l.side === 'CREDIT' ? `₹${Number(l.amount || 0).toFixed(2)}` : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
          <Receipt size={36} color="#cbd5e1" style={{ marginBottom: '0.5rem' }} />
          <p>No journal voucher records found for this invoice reference.</p>
        </div>
      )}
    </div>
  </div>
);
