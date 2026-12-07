import React, { useState, useEffect } from 'react';
import { Repeat, ArrowUpRight, Plus, AlertCircle, X, RefreshCw, Calendar } from 'lucide-react';
import { useOrganisations } from '../../../hooks/useOrganisations';
import './ProfileAgentCards.css';

export interface PartySubscriptionsCardProps {
  organisationId: string;
  organisationName?: string;
  onClose?: () => void;
}

export const PartySubscriptionsCard: React.FC<PartySubscriptionsCardProps> = ({
  organisationId,
  organisationName,
  onClose,
}) => {
  const { fetchSubscriptions } = useOrganisations();
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    if (!organisationId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchSubscriptions(organisationId);
      setSubscriptions(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error('Failed to load party subscriptions:', err);
      setError(err?.message || 'Could not fetch subscriptions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [organisationId]);

  return (
    <div className="profile-card-container" style={{ maxWidth: '100%', margin: '8px 0' }}>
      <div className="profile-card-header">
        <div className="profile-card-header-left">
          <div className="profile-card-icon-wrap" style={{ backgroundColor: '#FAF5FF', color: '#9333EA' }}>
            <Repeat size={18} />
          </div>
          <div>
            <h4 className="profile-card-title">Party Subscriptions</h4>
            <span className="profile-card-subtitle">
              {organisationName ? `${organisationName} • ` : ''}
              {subscriptions.length} Recurring {subscriptions.length === 1 ? 'Plan' : 'Plans'}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="profile-card-btn-action"
            title="Refresh Subscriptions"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          <a
            href={`/#/subscriptions/new?customerId=${organisationId}&customerName=${encodeURIComponent(organisationName || '')}`}
            className="profile-card-btn-action"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 4, textDecoration: 'none' }}
          >
            <Plus size={14} /> New
          </a>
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
      ) : subscriptions.length === 0 ? (
        <div style={{ padding: '24px 16px', textAlign: 'center', color: '#64748B', fontSize: 13 }}>
          <p style={{ margin: '0 0 10px 0' }}>No active subscriptions assigned to this organization.</p>
          <a
            href={`/#/subscriptions/new?customerId=${organisationId}&customerName=${encodeURIComponent(organisationName || '')}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 14px',
              borderRadius: 8,
              backgroundColor: '#9333EA',
              color: '#ffffff',
              fontSize: 12,
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            <Plus size={13} /> Create Subscription
          </a>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '340px', overflowY: 'auto' }}>
          {subscriptions.map((sub, idx) => {
            const planName = sub.subscription_name || sub.plan_name || sub.name || `Subscription Plan #${sub.id || idx + 1}`;
            const amount = Number(sub.unit_price ?? sub.renewal_price ?? sub.amount ?? sub.price ?? sub.recurring_amount ?? 0);
            const status = (sub.status || 'ACTIVE').toUpperCase();
            const renewal = sub.end_date || sub.renewal_date || sub.next_billing_date || '';
            const renewalStr = renewal ? new Date(renewal).toLocaleDateString('en-IN') : '';
            const licenseKey = sub.license_number || sub.licenseNumber || '';

            return (
              <div
                key={sub.id || idx}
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
                    <span style={{ fontWeight: 700, fontSize: 13, color: '#1E293B' }}>
                      {planName}
                    </span>
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 600,
                        padding: '1px 6px',
                        borderRadius: 8,
                        backgroundColor: status === 'ACTIVE' ? '#DCFCE7' : '#FEF3C7',
                        color: status === 'ACTIVE' ? '#15803D' : '#B45309',
                      }}
                    >
                      {status}
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: '#64748B', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Calendar size={11} />
                    <span>
                      {renewalStr ? `Valid till ${renewalStr}` : (sub.billing_frequency || 'Recurring')}
                      {licenseKey ? ` • ${licenseKey}` : ''}
                    </span>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: '#0F172A', fontFamily: 'monospace' }}>
                    ₹{amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </div>
                  <a
                    href={`/#/subscriptions/${sub.id}/edit`}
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
                    Manage <ArrowUpRight size={11} />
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
