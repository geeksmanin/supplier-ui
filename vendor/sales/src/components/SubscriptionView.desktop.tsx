import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Button, Contacts3DIcon } from '@geeksman/core-ui';
import {
  X,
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

export const SubscriptionViewDesktop: React.FC<SubscriptionViewProps> = ({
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

  const modalContent = (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        backdropFilter: 'blur(4px)',
        padding: '1rem',
        boxSizing: 'border-box'
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '740px',
          maxHeight: '92vh',
          overflowY: 'auto',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          border: '1px solid #e2e8f0',
          display: 'flex',
          flexDirection: 'column',
          fontFamily: '"Outfit", "Inter", sans-serif',
          animation: 'modalSlideIn 0.2s ease-out'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid #f1f5f9',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            backgroundColor: '#f8fafc',
            borderTopLeftRadius: '16px',
            borderTopRightRadius: '16px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#2563eb',
                flexShrink: 0
              }}
            >
              <Award size={22} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
                  {displayName}
                </h3>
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                <span style={{ fontSize: '0.78rem', color: '#64748b' }}>License Credentials:</span>
                <span
                  style={{
                    fontFamily: 'monospace',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    color: '#1e293b',
                    backgroundColor: '#f1f5f9',
                    padding: '2px 6px',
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
                  title="Copy License Number"
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#64748b',
              padding: '6px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background-color 0.15s'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#e2e8f0')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* Validity Timeline Card */}
          <div
            style={{
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '1rem 1.25rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: 800, color: '#334155' }}>
                <Calendar size={15} style={{ color: '#2563eb' }} />
                <span>Subscription Validity & Timeline</span>
              </div>
              <div>
                {daysRemaining !== null && (
                  <span
                    style={{
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      color: daysRemaining > 30 ? '#059669' : daysRemaining > 0 ? '#d97706' : '#dc2626'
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
            <div style={{ width: '100%', height: '6px', backgroundColor: '#e2e8f0', borderRadius: '9999px', overflow: 'hidden', marginBottom: '12px' }}>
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

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
              <div>
                <span style={{ display: 'block', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>Start Date</span>
                <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0f172a' }}>{formatDate(subscription.start_date)}</span>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>End / Expiry Date</span>
                <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0f172a' }}>{formatDate(subscription.end_date)}</span>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>Licensed Quantity</span>
                <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0f172a' }}>{subscription.quantity || 1} License{subscription.quantity && subscription.quantity > 1 ? 's' : ''}</span>
              </div>
            </div>
          </div>

          {/* Customer & Organisation Card */}
          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '1.1rem 1.25rem'
            }}
          >
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.75rem' }}>
              Customer Details
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Contacts3DIcon size={32} style={{ flexShrink: 0 }} />
                <div>
                  <div
                    onClick={() => {
                      if (subscription.customer_id) {
                        onClose();
                        navigate(`/contacts-organisations/${subscription.customer_id}/360`);
                      }
                    }}
                    style={{
                      fontSize: '0.95rem',
                      fontWeight: 800,
                      color: '#2563eb',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                    title="View Customer 360"
                  >
                    <span>{customerName}</span>
                    <ArrowRight size={14} />
                  </div>
                  {matchedOrg?.gstin && (
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                      GSTIN: <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{matchedOrg.gstin}</span>
                    </div>
                  )}
                  {matchedOrg?.phone && (
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      Phone: <span style={{ fontWeight: 600 }}>{matchedOrg.phone}</span>
                    </div>
                  )}
                </div>
              </div>

              {subscription.customer_id && (
                <Button
                  onClick={() => {
                    onClose();
                    navigate(`/contacts-organisations/${subscription.customer_id}/360`);
                  }}
                  variant="secondary"
                  style={{ fontSize: '0.78rem', fontWeight: 700, padding: '0.4rem 0.85rem' }}
                >
                  Customer 360
                </Button>
              )}
            </div>
          </div>

          {/* Assignment & Ownership Details Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
            {/* Team & Teammate Card */}
            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '1rem 1.15rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem'
              }}
            >
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Support & Assignment
              </div>
              <div>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
                  <Users size={12} /> Assigned Team
                </span>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>{teamName}</span>
              </div>
              <div>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
                  <UserCheck size={12} /> Assigned Teammate
                </span>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>{staffName}</span>
              </div>
            </div>

            {/* Sales & Competitor Card */}
            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '1rem 1.15rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem'
              }}
            >
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Sales & Market Information
              </div>
              <div>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
                  <User size={12} /> Sales Person
                </span>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>{salesPersonName}</span>
              </div>
              <div>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
                  <Building2 size={12} /> Competitor
                </span>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>{competitorName}</span>
              </div>
            </div>
          </div>

          {/* Resources / Quotas Card (if resources exist) */}
          {subscription.resources && subscription.resources.length > 0 && (
            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '1rem 1.15rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.75rem' }}>
                <Layers size={14} style={{ color: '#2563eb' }} />
                <span>Seat Allocations & Resource Entitlements</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {subscription.resources.map((res: any, idx: number) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      backgroundColor: '#f8fafc',
                      padding: '0.6rem 0.85rem',
                      borderRadius: '8px',
                      border: '1px solid #f1f5f9'
                    }}
                  >
                    <div>
                      <span style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.825rem' }}>
                        {res.display_name || res.resource_code || 'Resource'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.78rem' }}>
                      <div>
                        <span style={{ color: '#64748b' }}>Included: </span>
                        <strong style={{ color: '#0f172a' }}>{res.included_qty ?? 0}</strong>
                      </div>
                      <div>
                        <span style={{ color: '#64748b' }}>Headroom: </span>
                        <strong style={{ color: '#0f172a' }}>{res.purchased_headroom ?? 0}</strong>
                      </div>
                      <div>
                        <span style={{ color: '#64748b' }}>Active: </span>
                        <strong style={{ color: '#2563eb' }}>{res.active_qty ?? 0}</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div
          style={{
            padding: '1rem 1.5rem',
            borderTop: '1px solid #f1f5f9',
            backgroundColor: '#f8fafc',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottomLeftRadius: '16px',
            borderBottomRightRadius: '16px'
          }}
        >
          <div>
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
                  gap: '5px',
                  fontWeight: 700,
                  padding: '0.45rem 0.85rem',
                  fontSize: '0.8rem'
                }}
              >
                <Ban size={14} />
                Cancel License
              </Button>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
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
                  gap: '5px',
                  fontWeight: 700,
                  backgroundColor: '#ffffff',
                  padding: '0.45rem 0.85rem',
                  fontSize: '0.8rem'
                }}
              >
                <UserCheck size={14} />
                Assign
              </Button>
            )}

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
                  gap: '5px',
                  fontWeight: 700,
                  backgroundColor: '#eff6ff',
                  borderColor: '#93c5fd',
                  color: '#2563eb',
                  padding: '0.45rem 0.85rem',
                  fontSize: '0.8rem'
                }}
              >
                <RefreshCw size={14} />
                Renew
              </Button>
            )}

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
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                fontWeight: 800,
                padding: '0.45rem 0.95rem',
                fontSize: '0.8rem'
              }}
            >
              <Edit3 size={14} />
              Edit Subscription
            </Button>

            <Button
              onClick={onClose}
              variant="secondary"
              style={{ fontWeight: 700, padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}
            >
              Close
            </Button>
          </div>
        </div>

      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : null;
};
