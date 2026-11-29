import React, { useState, useEffect } from 'react';
import { Package, Loader2, ArrowUpRight, AlertCircle, X, RefreshCw } from 'lucide-react';
import { useOrganisations } from '../../../hooks/useOrganisations';
import './ProfileAgentCards.css';

export interface PartyOrdersCardProps {
  organisationId: string;
  organisationName?: string;
  onClose?: () => void;
}

export const PartyOrdersCard: React.FC<PartyOrdersCardProps> = ({
  organisationId,
  organisationName,
  onClose,
}) => {
  const { fetchSalesOrders } = useOrganisations();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    if (!organisationId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchSalesOrders(organisationId, { limit: 50 });
      setOrders(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error('Failed to load party orders:', err);
      setError(err?.message || 'Could not fetch orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [organisationId]);

  const totalOrderValue = orders.reduce((acc, o) => acc + (Number(o.total_amount || o.grand_total || 0) || 0), 0);

  return (
    <div className="profile-card-container" style={{ maxWidth: '100%', margin: '8px 0' }}>
      <div className="profile-card-header">
        <div className="profile-card-header-left">
          <div className="profile-card-icon-wrap" style={{ backgroundColor: '#F0FDF4', color: '#16A34A' }}>
            <Package size={18} />
          </div>
          <div>
            <h4 className="profile-card-title">Party Orders</h4>
            <span className="profile-card-subtitle">
              {organisationName ? `${organisationName} • ` : ''}
              {orders.length} {orders.length === 1 ? 'Order' : 'Orders'}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="profile-card-btn-action"
            title="Refresh Orders"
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

      {/* KPI Stats */}
      <div className="profile-card-grid-2" style={{ marginBottom: 12 }}>
        <div className="profile-card-stat-box">
          <span className="profile-card-stat-label">Total Booking Value</span>
          <span className="profile-card-stat-val profile-card-stat-mono" style={{ color: '#0F172A', fontSize: 13 }}>
            ₹{totalOrderValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </span>
        </div>
        <div className="profile-card-stat-box">
          <span className="profile-card-stat-label">Total Bookings</span>
          <span className="profile-card-stat-val profile-card-stat-mono" style={{ color: '#2563EB', fontSize: 13 }}>
            {orders.length}
          </span>
        </div>
      </div>

      {/* Orders List */}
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
      ) : orders.length === 0 ? (
        <div style={{ padding: '24px 16px', textAlign: 'center', color: '#64748B', fontSize: 13 }}>
          No orders recorded for this business.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '340px', overflowY: 'auto' }}>
          {orders.map((order, idx) => {
            const num = order.order_number || order.document_number || `Order #${idx + 1}`;
            const date = order.order_date || order.document_date || order.created_at || '';
            const formattedDate = date ? new Date(date).toLocaleDateString('en-IN') : '';
            const amount = Number(order.total_amount || order.grand_total || 0);
            const status = (order.commercial_status || order.status || 'CONFIRMED').toUpperCase();

            return (
              <div
                key={order.id || idx}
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
                        backgroundColor: '#EFF6FF',
                        color: '#1D4ED8',
                      }}
                    >
                      {status}
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
                    {formattedDate ? `Dated ${formattedDate}` : ''}
                    {order.delivery_date ? ` • Due: ${new Date(order.delivery_date).toLocaleDateString('en-IN')}` : ''}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: '#0F172A', fontFamily: 'monospace' }}>
                    ₹{amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </div>
                  <a
                    href={`/#/sales-orders/${order.id}`}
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
