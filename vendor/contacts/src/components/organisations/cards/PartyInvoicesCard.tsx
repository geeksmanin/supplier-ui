import React, { useState, useEffect } from 'react';
import { FileText, Loader2, ArrowUpRight, CheckCircle2, Clock, AlertCircle, X, RefreshCw } from 'lucide-react';
import { useOrganisations } from '../../../hooks/useOrganisations';
import './ProfileAgentCards.css';

export interface PartyInvoicesCardProps {
  organisationId: string;
  organisationName?: string;
  onClose?: () => void;
}

export const PartyInvoicesCard: React.FC<PartyInvoicesCardProps> = ({
  organisationId,
  organisationName,
  onClose,
}) => {
  const { fetchSalesInvoices } = useOrganisations();
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    if (!organisationId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchSalesInvoices(organisationId, { limit: 50 });
      setInvoices(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error('Failed to load party invoices:', err);
      setError(err?.message || 'Could not fetch invoices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [organisationId]);

  const totalInvoiced = invoices.reduce((acc, inv) => acc + (Number(inv.total_amount || inv.grand_total || 0) || 0), 0);
  const totalBalance = invoices.reduce((acc, inv) => acc + (Number(inv.balance_amount || inv.due_amount || 0) || 0), 0);

  return (
    <div className="profile-card-container" style={{ maxWidth: '100%', margin: '8px 0' }}>
      <div className="profile-card-header">
        <div className="profile-card-header-left">
          <div className="profile-card-icon-wrap" style={{ backgroundColor: '#EFF6FF', color: '#1D4ED8' }}>
            <FileText size={18} />
          </div>
          <div>
            <h4 className="profile-card-title">Party Invoices</h4>
            <span className="profile-card-subtitle">
              {organisationName ? `${organisationName} • ` : ''}
              {invoices.length} {invoices.length === 1 ? 'Invoice' : 'Invoices'}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="profile-card-btn-action"
            title="Refresh Invoices"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="profile-card-btn-action profile-card-btn-dismiss"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="profile-card-grid-2" style={{ marginBottom: 12 }}>
        <div className="profile-card-stat-box">
          <span className="profile-card-stat-label">Total Invoiced</span>
          <span className="profile-card-stat-val profile-card-stat-mono" style={{ color: '#0F172A', fontSize: 13 }}>
            ₹{totalInvoiced.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </span>
        </div>
        <div className="profile-card-stat-box">
          <span className="profile-card-stat-label">Outstanding Balance</span>
          <span
            className="profile-card-stat-val profile-card-stat-mono"
            style={{ color: totalBalance > 0 ? '#DC2626' : '#15803D', fontSize: 13 }}
          >
            ₹{totalBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      {/* List Feed */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '8px 0' }}>
          {[1, 2, 3].map((row) => (
            <div key={row} className="animate-pulse" style={{ height: 48, borderRadius: 10, backgroundColor: '#F1F5F9' }} />
          ))}
        </div>
      ) : error ? (
        <div style={{ padding: '16px', color: '#DC2626', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
          <AlertCircle size={14} /> {error}
        </div>
      ) : invoices.length === 0 ? (
        <div style={{ padding: '24px 16px', textAlign: 'center', color: '#64748B', fontSize: 13 }}>
          No invoices recorded for this business.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '340px', overflowY: 'auto' }}>
          {invoices.map((inv, idx) => {
            const num = inv.invoice_number || inv.document_number || `Invoice #${idx + 1}`;
            const date = inv.invoice_date || inv.document_date || inv.created_at || '';
            const formattedDate = date ? new Date(date).toLocaleDateString('en-IN') : '';
            const amount = Number(inv.total_amount || inv.grand_total || 0);
            const status = (inv.commercial_status || inv.status || 'ACTIVE').toUpperCase();
            const isPaid = status === 'PAID' || (inv.balance_amount === 0 && amount > 0);

            return (
              <div
                key={inv.id || idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: 10,
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontWeight: 700, fontSize: 13, color: '#1E293B', fontFamily: 'monospace' }}>
                      {num}
                    </span>
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 600,
                        padding: '1px 6px',
                        borderRadius: 8,
                        backgroundColor: isPaid ? '#DCFCE7' : '#FEF3C7',
                        color: isPaid ? '#15803D' : '#B45309',
                      }}
                    >
                      {isPaid ? 'PAID' : status}
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
                    {formattedDate ? `Dated ${formattedDate}` : ''}
                    {inv.payment_terms ? ` • Terms: ${inv.payment_terms}` : ''}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: '#0F172A', fontFamily: 'monospace' }}>
                    ₹{amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </div>
                  <a
                    href={`/#/sales-invoices/${inv.id}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 2,
                      fontSize: 11,
                      color: '#007AFF',
                      textDecoration: 'none',
                      marginTop: 2,
                    }}
                  >
                    View <ArrowUpRight size={11} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
