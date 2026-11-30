import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Contacts3DIcon } from '@geeksman/core-ui';
import {
  ArrowLeft,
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
  MoreVertical
} from 'lucide-react';
import { Subscription } from './Subscriptions';
import { formatSubscriptionProductName } from '../utils/subscriptionPlan';

export interface SubscriptionViewPageMobileProps {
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

export const SubscriptionViewPageMobile: React.FC<SubscriptionViewPageMobileProps> = ({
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
  const [showMoreActions, setShowMoreActions] = useState(false);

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
    <div style={{ padding: '1rem', paddingBottom: '6rem', backgroundColor: '#f8fafc', minHeight: '100vh', boxSizing: 'border-box', fontFamily: '"Outfit", "Inter", sans-serif' }}>
      
      {/* Mobile Top Header Navigation */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1rem',
          paddingBottom: '0.75rem',
          borderBottom: '1px solid #e2e8f0',
          position: 'sticky',
          top: 0,
          backgroundColor: '#f8fafc',
          zIndex: 20
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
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
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}
            title="Back to Subscriptions List"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', margin: 0, lineHeight: 1.2 }}>
              {displayName}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px' }}>
              <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: '#475569', backgroundColor: '#f1f5f9', padding: '1px 6px', borderRadius: '4px' }}>
                {subscription.license_number || 'No License'}
              </span>
              {subscription.license_number && (
                <button
                  type="button"
                  onClick={handleCopyLicense}
                  style={{
                    border: 'none',
                    background: 'none',
                    color: copied ? '#059669' : '#64748b',
                    cursor: 'pointer',
                    padding: '2px 4px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '2px',
                    fontSize: '0.7rem',
                    fontWeight: 600
                  }}
                >
                  {copied ? <Check size={11} /> : <Copy size={11} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Status Badge */}
        <span
          style={{
            padding: '3px 8px',
            borderRadius: '9999px',
            fontSize: '0.72rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            flexShrink: 0,
            ...getStatusBadgeStyle(subscription.status)
          }}
        >
          {subscription.status}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        
        {/* Badges Strip */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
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
          {daysRemaining !== null && (
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '6px',
                backgroundColor: daysRemaining > 30 ? '#ecfdf5' : daysRemaining > 0 ? '#fffbeb' : '#fef2f2',
                color: daysRemaining > 30 ? '#059669' : daysRemaining > 0 ? '#d97706' : '#dc2626',
                border: '1px solid currentColor'
              }}
            >
              {daysRemaining > 0
                ? `${daysRemaining}d left`
                : daysRemaining === 0
                ? 'Expires today'
                : `Expired ${Math.abs(daysRemaining)}d ago`}
            </span>
          )}
        </div>

        {/* Card 1: Subscription Validity & Timeline */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: 800, color: '#334155', marginBottom: '8px' }}>
            <Calendar size={14} style={{ color: '#2563eb' }} />
            <span>Validity Period</span>
          </div>
          <div style={{ width: '100%', height: '5px', backgroundColor: '#e2e8f0', borderRadius: '9999px', overflow: 'hidden', marginBottom: '10px' }}>
            <div
              style={{
                height: '100%',
                width: `${progressPercent}%`,
                backgroundColor: daysRemaining !== null && daysRemaining <= 0 ? '#ef4444' : daysRemaining !== null && daysRemaining <= 30 ? '#f59e0b' : '#3b82f6',
                borderRadius: '9999px'
              }}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <span style={{ display: 'block', fontSize: '0.68rem', color: '#64748b', fontWeight: 600 }}>Start Date</span>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a' }}>{formatDate(subscription.start_date)}</span>
            </div>
            <div>
              <span style={{ display: 'block', fontSize: '0.68rem', color: '#64748b', fontWeight: 600 }}>Expires On</span>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a' }}>{formatDate(subscription.end_date)}</span>
            </div>
          </div>
          <div style={{ marginTop: '0.75rem', paddingTop: '0.65rem', borderTop: '1px dashed #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>Licensed Quantity:</span>
            <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#0f172a' }}>{subscription.quantity || 1} User(s)</span>
          </div>
        </div>

        {/* Card 2: Customer / Organisation Profile */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
          }}
        >
          <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '8px' }}>
            Customer Organisation
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
            <Contacts3DIcon size={28} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div style={{ flex: 1 }}>
              <div
                onClick={() => {
                  if (subscription.customer_id) {
                    navigate(`/contacts-organisations/${subscription.customer_id}/360`);
                  }
                }}
                style={{
                  fontSize: '0.9rem',
                  fontWeight: 800,
                  color: '#2563eb',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <span>{customerName}</span>
                <ArrowRight size={13} />
              </div>
              {matchedOrg?.gstin && (
                <div style={{ fontSize: '0.72rem', color: '#475569', marginTop: '2px' }}>
                  <span style={{ fontWeight: 600 }}>GSTIN:</span> {matchedOrg.gstin}
                </div>
              )}
              {matchedOrg?.phone && (
                <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '1px' }}>
                  <span style={{ fontWeight: 600 }}>Phone:</span> {matchedOrg.phone}
                </div>
              )}
              {matchedOrg?.email && (
                <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '1px' }}>
                  <span style={{ fontWeight: 600 }}>Email:</span> {matchedOrg.email}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Card 3: Support, Sales & Market Attribution */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem'
          }}
        >
          <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Support & Sales Attribution
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.68rem', color: '#64748b', fontWeight: 600 }}>
                <Users size={11} /> Team
              </span>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a' }}>{teamName}</span>
            </div>
            <div>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.68rem', color: '#64748b', fontWeight: 600 }}>
                <UserCheck size={11} /> Teammate
              </span>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a' }}>{staffName}</span>
            </div>
            <div>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.68rem', color: '#64748b', fontWeight: 600 }}>
                <User size={11} /> Sales Person
              </span>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a' }}>{salesPersonName}</span>
            </div>
            <div>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.68rem', color: '#64748b', fontWeight: 600 }}>
                <Building2 size={11} /> Competitor
              </span>
              {competitorTargetId ? (
                <div
                  onClick={() => navigate(`/contacts-organisations/${competitorTargetId}/360`)}
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    color: '#2563eb',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <Contacts3DIcon size={13} style={{ flexShrink: 0 }} />
                  <span>{competitorName}</span>
                  <ArrowRight size={11} />
                </div>
              ) : (
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a' }}>{competitorName}</span>
              )}
            </div>
          </div>
        </div>

        {/* Card 4: Quota Allocation & Marg Headroom Entitlements */}
        {subscription.resources && subscription.resources.length > 0 && (
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              padding: '1rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.7rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '8px' }}>
              <Layers size={13} style={{ color: '#2563eb' }} />
              <span>Quota Allocation & Headroom</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {subscription.resources.map((r: any, idx: number) => {
                const included = r.included_value || 0;
                const headroom = r.headroom_value || 0;
                const total = included + headroom;
                const activeVal = r.active_value !== undefined ? r.active_value : included;
                return (
                  <div
                    key={idx}
                    style={{
                      padding: '0.65rem 0.75rem',
                      borderRadius: '8px',
                      backgroundColor: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a' }}>
                        {r.resource_name || r.name || 'Resource'}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '2px' }}>
                        Included: <strong>{included}</strong> • Headroom: <strong>+{headroom}</strong>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#2563eb' }}>
                        {activeVal}
                      </span>
                      <span style={{ fontSize: '0.7rem', color: '#64748b' }}> / {total} {r.unit || ''}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Card 5: Remarks / Notes */}
        {subscription.remarks && (
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              padding: '1rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
            }}
          >
            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
              Remarks / Notes
            </div>
            <p style={{ margin: 0, fontSize: '0.82rem', color: '#334155', lineHeight: 1.4 }}>
              {subscription.remarks}
            </p>
          </div>
        )}

      </div>

      {/* Sticky Mobile Bottom Action Bar */}
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: '#ffffff',
          borderTop: '1px solid #e2e8f0',
          padding: '0.75rem 1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          boxShadow: '0 -4px 12px rgba(0,0,0,0.08)',
          zIndex: 50
        }}
      >
        <Button
          variant="primary"
          onClick={onEdit}
          style={{ flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 700 }}
        >
          <Edit3 size={15} />
          <span>Edit</span>
        </Button>
        <Button
          variant="secondary"
          onClick={onRenew}
          style={{ flex: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', fontSize: '0.82rem' }}
        >
          <RefreshCw size={14} />
          <span>Renew</span>
        </Button>
        <Button
          variant="secondary"
          onClick={onAssign}
          style={{ flex: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', fontSize: '0.82rem' }}
        >
          <Users size={14} />
          <span>Assign</span>
        </Button>
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => setShowMoreActions(!showMoreActions)}
            style={{
              background: '#f8fafc',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              padding: '0.5rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              color: '#475569'
            }}
          >
            <MoreVertical size={16} />
          </button>
          {showMoreActions && (
            <div
              style={{
                position: 'absolute',
                bottom: '100%',
                right: 0,
                marginBottom: '6px',
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                padding: '4px',
                minWidth: '140px',
                zIndex: 60
              }}
            >
              {subscription.status !== 'CANCELLED' && (
                <button
                  type="button"
                  onClick={() => {
                    setShowMoreActions(false);
                    onCancel();
                  }}
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    border: 'none',
                    background: 'transparent',
                    textAlign: 'left',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    color: '#d97706',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    borderRadius: '6px'
                  }}
                >
                  <Ban size={14} />
                  <span>Cancel License</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setShowMoreActions(false);
                  onDelete();
                }}
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  border: 'none',
                  background: 'transparent',
                  textAlign: 'left',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: '#dc2626',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  borderRadius: '6px'
                }}
              >
                <Trash2 size={14} />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
