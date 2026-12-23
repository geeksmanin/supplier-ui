import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Contacts3DIcon } from '@geeksman/core-ui';
import {
  ArrowLeft,
  Award,
  Calendar,
  Building2,
  Users,
  User,
  UserCheck,
  Copy,
  Check,
  Edit3,
  RefreshCw,
  Ban,
  Trash2,
  Layers,
  ArrowRight,
  ExternalLink
} from 'lucide-react';
import { Subscription } from './Subscriptions';
import { formatSubscriptionProductName } from '../utils/subscriptionPlan';

export interface SubscriptionViewPageDesktopProps {
  subscription: Subscription;
  organisations: any[];
  teams: any[];
  staffList: any[];
  onEdit: () => void;
  onRenew: () => void;
  onAssign: () => void;
  onCancel: () => void;
  onDelete: () => void;
  onBack: () => void;
}

export const SubscriptionViewPageDesktop: React.FC<SubscriptionViewPageDesktopProps> = ({
  subscription,
  organisations,
  teams,
  staffList,
  onEdit,
  onRenew,
  onAssign,
  onCancel,
  onDelete,
  onBack,
}) => {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  // Matched customer organisation
  const matchedOrg = useMemo(() => {
    if (!subscription?.customer_id) return null;
    return (organisations || []).find((o: any) =>
      String(o.id) === String(subscription.customer_id) ||
      String(o.customer_id) === String(subscription.customer_id) ||
      String(o.uuid) === String(subscription.customer_id)
    );
  }, [organisations, subscription?.customer_id]);

  // Matched competitor organisation
  const matchedCompetitor = useMemo(() => {
    if (!subscription?.competitor_id) return null;
    return (organisations || []).find((o: any) =>
      String(o.id) === String(subscription.competitor_id) ||
      String(o.uuid) === String(subscription.competitor_id) ||
      (subscription.competitor_id && o.name && String(o.name).toLowerCase() === String(subscription.competitor_id).toLowerCase())
    );
  }, [organisations, subscription?.competitor_id]);

  // Matched team
  const matchedTeam = useMemo(() => {
    if (!subscription?.assigned_team_id) return null;
    return (teams || []).find((t: any) => String(t.id) === String(subscription.assigned_team_id));
  }, [teams, subscription?.assigned_team_id]);

  // Matched staff (teammate)
  const matchedStaff = useMemo(() => {
    if (!subscription?.assigned_staff_id) return null;
    return (staffList || []).find((s: any) =>
      String(s.id) === String(subscription.assigned_staff_id) ||
      String(s.contact_id) === String(subscription.assigned_staff_id)
    );
  }, [staffList, subscription?.assigned_staff_id]);

  const handleCopyLicense = () => {
    if (subscription.license_number) {
      navigator.clipboard.writeText(subscription.license_number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getDaysRemaining = () => {
    if (!subscription.end_date) return null;
    const end = new Date(subscription.end_date);
    const today = new Date();
    end.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    return Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  const daysRemaining = getDaysRemaining();

  const getValidityProgress = () => {
    if (!subscription.start_date || !subscription.end_date) return 100;
    const start = new Date(subscription.start_date).getTime();
    const end = new Date(subscription.end_date).getTime();
    const now = Date.now();
    if (now <= start) return 0;
    if (now >= end) return 100;
    const total = end - start;
    const elapsed = now - start;
    return Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));
  };

  const progressPercent = getValidityProgress();

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return { backgroundColor: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0' };
      case 'EXPIRING':
        return { backgroundColor: '#fffbeb', color: '#d97706', border: '1px solid #fde68a' };
      case 'EXPIRED':
        return { backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' };
      case 'CANCELLED':
        return { backgroundColor: '#f1f5f9', color: '#64748b', border: '1px solid #cbd5e1' };
      default:
        return { backgroundColor: '#f8fafc', color: '#64748b', border: '1px solid #e2e8f0' };
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const displayName = formatSubscriptionProductName(subscription.subscription_name, subscription);
  const customerName = subscription.customer_name || matchedOrg?.name || matchedOrg?.display_name || 'Unassigned Customer';
  const competitorName = subscription.competitor_name || matchedCompetitor?.name || matchedCompetitor?.display_name || '-';
  const teamName = subscription.assigned_team_name || matchedTeam?.name || matchedTeam?.team_name || 'Unassigned Team';
  const staffName = subscription.assigned_staff_name || matchedStaff?.display_name || (matchedStaff ? `${matchedStaff.first_name || ''} ${matchedStaff.last_name || ''}`.trim() : 'Unassigned Teammate');
  const salesPersonName = subscription.sales_person_name || '-';
  const branchCode = (subscription as any).business_code || 'HQ';
  const competitorTargetId = matchedCompetitor?.id || matchedCompetitor?.uuid || (subscription.competitor_id && !subscription.competitor_id.includes('-') ? subscription.competitor_id : undefined);

  return (
    <div style={{ padding: '1rem 1.75rem', width: '100%', boxSizing: 'border-box', backgroundColor: '#f8fafc', minHeight: '100vh', fontFamily: '"Outfit", "Inter", sans-serif' }}>
      
      {/* Sticky Top Header Navigation */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.25rem',
          paddingBottom: '0.85rem',
          borderBottom: '1px solid #e2e8f0',
          position: 'sticky',
          top: 0,
          backgroundColor: '#f8fafc',
          zIndex: 20
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <button
            type="button"
            onClick={onBack}
            style={{
              background: '#ffffff',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              padding: '0.45rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              color: '#475569',
              transition: 'background-color 0.15s',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}
            title="Back to Subscriptions List (Esc)"
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f1f5f9')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#ffffff')}
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                {displayName}
              </h1>
              <span
                style={{
                  padding: '2px 8px',
                  borderRadius: '9999px',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  ...getStatusBadgeStyle(subscription.status)
                }}
              >
                {subscription.status}
              </span>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '6px',
                  backgroundColor: '#e0e7ff',
                  color: '#3730a3',
                  border: '1px solid #c7d2fe',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <Building2 size={12} />
                {branchCode}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '3px' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>License Credentials:</span>
              <span
                style={{
                  fontFamily: 'monospace',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  color: '#1e293b',
                  backgroundColor: '#ffffff',
                  padding: '1px 6px',
                  borderRadius: '4px',
                  border: '1px solid #cbd5e1'
                }}
              >
                {subscription.license_number}
              </span>
              <button
                type="button"
                onClick={handleCopyLicense}
                style={{
                  border: 'none',
                  background: 'none',
                  color: copied ? '#059669' : '#64748b',
                  cursor: 'pointer',
                  padding: '2px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '3px',
                  fontSize: '0.72rem',
                  fontWeight: 600
                }}
                title="Copy License Key"
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>

        {/* Action Buttons Bar */}
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {subscription.status !== 'CANCELLED' && (
            <Button
              onClick={onRenew}
              variant="secondary"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                fontWeight: 700,
                backgroundColor: '#eff6ff',
                borderColor: '#93c5fd',
                color: '#2563eb',
                padding: '0.45rem 0.95rem',
                fontSize: '0.82rem'
              }}
            >
              <RefreshCw size={14} />
              Renew License
            </Button>
          )}

          {subscription.status !== 'CANCELLED' && (
            <Button
              onClick={onAssign}
              variant="secondary"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                fontWeight: 700,
                backgroundColor: '#ffffff',
                padding: '0.45rem 0.95rem',
                fontSize: '0.82rem'
              }}
            >
              <UserCheck size={14} />
              Assign Support
            </Button>
          )}

          <Button
            onClick={onEdit}
            variant="primary"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontWeight: 800,
              padding: '0.45rem 1.1rem',
              fontSize: '0.82rem'
            }}
          >
            <Edit3 size={15} />
            Edit Subscription
          </Button>

          {subscription.status !== 'CANCELLED' && (
            <Button
              onClick={onCancel}
              variant="danger"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                fontWeight: 700,
                padding: '0.45rem 0.95rem',
                fontSize: '0.82rem'
              }}
            >
              <Ban size={14} />
              Cancel License
            </Button>
          )}

          <Button
            onClick={onDelete}
            variant="danger"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              fontWeight: 700,
              padding: '0.45rem 0.95rem',
              fontSize: '0.82rem'
            }}
          >
            <Trash2 size={14} />
            Delete
          </Button>
        </div>
      </div>

      {/* Main Stacked Section Cards Container (Full Screen Width) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%', boxSizing: 'border-box' }}>
        
        {/* Card 1: Validity Timeline & Countdown */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '1.25rem 1.5rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', fontWeight: 800, color: '#1e293b' }}>
              <Calendar size={18} style={{ color: '#2563eb' }} />
              <span>Subscription Validity & Timeline</span>
            </div>
            <div>
              {daysRemaining !== null && (
                <span
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 800,
                    padding: '3px 10px',
                    borderRadius: '9999px',
                    backgroundColor: daysRemaining > 30 ? '#ecfdf5' : daysRemaining > 0 ? '#fffbeb' : '#fef2f2',
                    color: daysRemaining > 30 ? '#059669' : daysRemaining > 0 ? '#d97706' : '#dc2626',
                    border: '1px solid currentColor'
                  }}
                >
                  {daysRemaining > 0
                    ? `${daysRemaining} days remaining`
                    : daysRemaining === 0
                    ? 'Expires today'
                    : `Expired ${Math.abs(daysRemaining)} days ago`}
                </span>
              )}
            </div>
          </div>

          {/* Validity Progress Bar */}
          <div style={{ width: '100%', height: '8px', backgroundColor: '#e2e8f0', borderRadius: '9999px', overflow: 'hidden', marginBottom: '14px' }}>
            <div
              style={{
                height: '100%',
                width: `${progressPercent}%`,
                backgroundColor: daysRemaining !== null && daysRemaining <= 0 ? '#ef4444' : daysRemaining !== null && daysRemaining <= 30 ? '#f59e0b' : '#3b82f6',
                borderRadius: '9999px',
                transition: 'width 0.3s ease'
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem' }}>
            <div>
              <span style={{ display: 'block', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>Start Date</span>
              <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>{formatDate(subscription.start_date)}</span>
            </div>
            <div>
              <span style={{ display: 'block', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>End / Expiry Date</span>
              <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>{formatDate(subscription.end_date)}</span>
            </div>
            <div>
              <span style={{ display: 'block', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>Licensed Quantity</span>
              <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>{subscription.quantity || 1} Seat{subscription.quantity && subscription.quantity > 1 ? 's' : ''}</span>
            </div>
            <div>
              <span style={{ display: 'block', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>Branch / Location</span>
              <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>{branchCode}</span>
            </div>
          </div>
        </div>

        {/* Card 2: Customer / Organisation Profile */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '1.25rem 1.5rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Customer Details & Billing Entity
            </div>
            {subscription.customer_id && (
              <Button
                onClick={() => navigate(`/contacts-organisations/${subscription.customer_id}/360`)}
                variant="secondary"
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  padding: '0.35rem 0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
              >
                <span>Customer 360</span>
                <ExternalLink size={13} />
              </Button>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <Contacts3DIcon size={38} style={{ flexShrink: 0 }} />
            <div>
              <div
                onClick={() => {
                  if (subscription.customer_id) {
                    navigate(`/contacts-organisations/${subscription.customer_id}/360`);
                  }
                }}
                style={{
                  fontSize: '1.05rem',
                  fontWeight: 800,
                  color: '#2563eb',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
                title="Open Customer 360 Profile"
              >
                <span>{customerName}</span>
                <ArrowRight size={15} />
              </div>
              <div style={{ display: 'flex', gap: '1.5rem', marginTop: '4px', fontSize: '0.8rem', color: '#64748b' }}>
                {matchedOrg?.gstin && (
                  <div>
                    GSTIN: <strong style={{ color: '#0f172a', fontFamily: 'monospace' }}>{matchedOrg.gstin}</strong>
                  </div>
                )}
                {matchedOrg?.phone && (
                  <div>
                    Phone: <strong style={{ color: '#0f172a' }}>{matchedOrg.phone}</strong>
                  </div>
                )}
                {matchedOrg?.email && (
                  <div>
                    Email: <strong style={{ color: '#0f172a' }}>{matchedOrg.email}</strong>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Support Team & Sales Attribution */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '1.25rem 1.5rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
          }}
        >
          <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '12px' }}>
            Support Assignment & Market Information
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem' }}>
            <div>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
                <Users size={13} /> Assigned Team
              </span>
              <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0f172a', marginTop: '2px', display: 'block' }}>
                {teamName}
              </span>
            </div>

            <div>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
                <UserCheck size={13} /> Assigned Teammate
              </span>
              <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0f172a', marginTop: '2px', display: 'block' }}>
                {staffName}
              </span>
            </div>

            <div>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
                <User size={13} /> Sales Person
              </span>
              <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0f172a', marginTop: '2px', display: 'block' }}>
                {salesPersonName}
              </span>
            </div>

            <div>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
                <Building2 size={13} /> Competitor
              </span>
              {competitorTargetId ? (
                <div
                  onClick={() => navigate(`/contacts-organisations/${competitorTargetId}/360`)}
                  style={{
                    fontSize: '0.9rem',
                    fontWeight: 800,
                    color: '#2563eb',
                    cursor: 'pointer',
                    marginTop: '2px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                  title="View Competitor Organisation"
                >
                  <Contacts3DIcon size={16} />
                  <span>{competitorName}</span>
                </div>
              ) : (
                <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#475569', marginTop: '2px', display: 'block' }}>
                  {competitorName}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Card 4: Seat Quota Allocations & Marg Headroom */}
        {subscription.resources && subscription.resources.length > 0 && (
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              padding: '1.25rem 1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', fontWeight: 800, color: '#1e293b', marginBottom: '12px' }}>
              <Layers size={18} style={{ color: '#2563eb' }} />
              <span>Seat Quota Allocations & License Headroom</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {subscription.resources.map((res: any, idx: number) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#f8fafc',
                    padding: '0.75rem 1.15rem',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0'
                  }}
                >
                  <div>
                    <span style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.875rem' }}>
                      {res.display_name || res.resource_code || 'Resource Quota'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.82rem' }}>
                    <div>
                      <span style={{ color: '#64748b' }}>Included: </span>
                      <strong style={{ color: '#0f172a' }}>{res.included_qty ?? 0}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#64748b' }}>Purchased Headroom: </span>
                      <strong style={{ color: '#0f172a' }}>{res.purchased_headroom ?? 0}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#64748b' }}>Active Quantity: </span>
                      <strong style={{ color: '#2563eb' }}>{res.active_qty ?? 0}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
