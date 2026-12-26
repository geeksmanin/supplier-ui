import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Contacts3DIcon, MobileBottomBanner } from '@geeksman/core-ui';
import {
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
  Layers,
  ArrowRight
} from 'lucide-react';
import { SubscriptionViewProps } from './SubscriptionView.types';
import { formatSubscriptionProductName } from '../utils/subscriptionPlan';

export const SubscriptionViewMobile: React.FC<SubscriptionViewProps> = ({
  isOpen,
  onClose,
  subscription,
  organisations,
  teams,
  staffList,
  onEdit,
  onRenew,
  onAssign,
  onCancel,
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
      String(o.uuid) === String(subscription.competitor_id)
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

  if (!isOpen || !subscription) return null;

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
  const teamName = subscription.assigned_team_name || matchedTeam?.name || matchedTeam?.team_name || '-';
  const staffName = subscription.assigned_staff_name || matchedStaff?.display_name || (matchedStaff ? `${matchedStaff.first_name || ''} ${matchedStaff.last_name || ''}`.trim() : '-');
  const salesPersonName = subscription.sales_person_name || '-';
  const branchCode = (subscription as any).business_code || 'HQ';

  return (
    <MobileBottomBanner
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Award size={18} style={{ color: '#2563eb', flexShrink: 0 }} />
          <span style={{ fontWeight: 800, fontSize: '0.95rem', color: '#0f172a' }}>
            {displayName}
          </span>
        </div>
      }
      subtitle={
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
          <span style={{ fontFamily: 'monospace', fontSize: '0.78rem', color: '#475569', backgroundColor: '#f1f5f9', padding: '1px 6px', borderRadius: '4px' }}>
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
        </div>
      }
      height="90vh"
      maxHeight="96vh"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '0.25rem 0.25rem 5rem 0.25rem' }}>
        
        {/* Badges Strip */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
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

        {/* Validity Timeline */}
        <div
          style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '0.85rem 1rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 800, color: '#334155', marginBottom: '8px' }}>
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
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a' }}>{formatDate(subscription.start_date)}</span>
            </div>
            <div>
              <span style={{ display: 'block', fontSize: '0.68rem', color: '#64748b', fontWeight: 600 }}>Expires On</span>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a' }}>{formatDate(subscription.end_date)}</span>
            </div>
          </div>
        </div>

        {/* Customer Card */}
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '0.85rem 1rem'
          }}
        >
          <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '6px' }}>
            Customer Organisation
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Contacts3DIcon size={24} style={{ flexShrink: 0 }} />
              <div>
                <div
                  onClick={() => {
                    if (subscription.customer_id) {
                      onClose();
                      navigate(`/contacts-organisations/${subscription.customer_id}/360`);
                    }
                  }}
                  style={{
                    fontSize: '0.875rem',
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
                {matchedOrg?.phone && (
                  <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '1px' }}>
                    {matchedOrg.phone}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Support & Sales Card */}
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '0.85rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.6rem'
          }}
        >
          <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Support & Sales
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
            <div>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.68rem', color: '#64748b', fontWeight: 600 }}>
                <Users size={11} /> Team
              </span>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a' }}>{teamName}</span>
            </div>
            <div>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.68rem', color: '#64748b', fontWeight: 600 }}>
                <UserCheck size={11} /> Teammate
              </span>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a' }}>{staffName}</span>
            </div>
            <div>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.68rem', color: '#64748b', fontWeight: 600 }}>
                <User size={11} /> Sales
              </span>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a' }}>{salesPersonName}</span>
            </div>
            <div>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.68rem', color: '#64748b', fontWeight: 600 }}>
                <Building2 size={11} /> Competitor
              </span>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a' }}>{competitorName}</span>
            </div>
          </div>
        </div>

        {/* Resources Card (if available) */}
        {subscription.resources && subscription.resources.length > 0 && (
          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '0.85rem 1rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.7rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '8px' }}>
              <Layers size={13} style={{ color: '#2563eb' }} />
              <span>Seat Quotas & Headroom</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {subscription.resources.map((res: any, idx: number) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#f8fafc',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '8px',
                    border: '1px solid #f1f5f9'
                  }}
                >
                  <span style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.78rem' }}>
                    {res.display_name || res.resource_code || 'Resource'}
                  </span>
                  <div style={{ display: 'flex', gap: '0.6rem', fontSize: '0.72rem' }}>
                    <span style={{ color: '#64748b' }}>Inc: <strong>{res.included_qty ?? 0}</strong></span>
                    <span style={{ color: '#64748b' }}>Head: <strong>{res.purchased_headroom ?? 0}</strong></span>
                    <span style={{ color: '#2563eb' }}>Act: <strong>{res.active_qty ?? 0}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Sticky Bottom Actions Bar */}
      <div
        style={{
          position: 'sticky',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: '#ffffff',
          borderTop: '1px solid #e2e8f0',
          padding: '0.75rem 1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem',
          boxShadow: '0 -4px 6px -1px rgba(0, 0, 0, 0.05)',
          marginTop: 'auto'
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
          {onRenew && subscription.status !== 'CANCELLED' && (
            <Button
              onClick={() => {
                onClose();
                onRenew(subscription);
              }}
              variant="secondary"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                fontWeight: 700,
                backgroundColor: '#eff6ff',
                borderColor: '#93c5fd',
                color: '#2563eb',
                padding: '0.45rem 0.75rem',
                fontSize: '0.8rem'
              }}
            >
              <RefreshCw size={13} />
              Renew
            </Button>
          )}

          {onAssign && subscription.status !== 'CANCELLED' && (
            <Button
              onClick={() => {
                onClose();
                onAssign(subscription);
              }}
              variant="secondary"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                fontWeight: 700,
                backgroundColor: '#ffffff',
                padding: '0.45rem 0.75rem',
                fontSize: '0.8rem'
              }}
            >
              <UserCheck size={13} />
              Assign
            </Button>
          )}
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button
            onClick={() => {
              onClose();
              if (onEdit) {
                onEdit(subscription);
              } else {
                navigate(`/subscriptions/${subscription.id}/edit${window.location.search}`);
              }
            }}
            variant="primary"
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              fontWeight: 800,
              padding: '0.55rem 1rem'
            }}
          >
            <Edit3 size={15} />
            Edit Subscription
          </Button>

          {onCancel && subscription.status !== 'CANCELLED' && (
            <Button
              onClick={() => {
                onClose();
                onCancel(subscription);
              }}
              variant="danger"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontWeight: 700,
                padding: '0.55rem 0.85rem'
              }}
              title="Cancel License"
            >
              <Ban size={14} />
            </Button>
          )}
        </div>
      </div>
    </MobileBottomBanner>
  );
};
