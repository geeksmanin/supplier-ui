import React from 'react';
import { Button, MobileBottomBanner } from '@geeksman/core-ui';
import { Calendar, Copy, Check, Edit3, RefreshCw, Ban, UserCheck } from 'lucide-react';
import { SubscriptionViewProps } from './SubscriptionView.types';
import { computeSubscriptionViewData, formatSubscriptionDate } from '../utils/subscriptionViewHelpers';
import { subViewStyles } from './SubscriptionView.styles';
import {
  SubscriptionCustomerCard,
  SubscriptionProvisioningNotesCard,
  SubscriptionResourcesCard,
  SubscriptionSupportCard,
} from './SubscriptionViewSections';

export const SubscriptionViewMobile: React.FC<SubscriptionViewProps> = ({
  isOpen,
  onClose,
  subscription,
  organisations,
  teams,
  staffList,
  copied = false,
  onCopyLicense,
  onNavigate,
  onEdit,
  onRenew,
  onAssign,
  onCancel,
}) => {
  if (!isOpen || !subscription) return null;

  const {
    matchedOrg,
    daysRemaining,
    progressPercent,
    statusBadgeStyle,
    displayName,
    customerName,
    competitorName,
    teamName,
    staffName,
    salesPersonName,
    branchCode,
    competitorTargetId,
    provisioningNotes,
  } = computeSubscriptionViewData(subscription, organisations, teams, staffList);

  const handleEditClick = () => {
    onClose();
    if (onEdit) onEdit(subscription);
    else onNavigate?.(`/subscriptions/${subscription.id}/edit${window.location.search}`);
  };

  return (
    <MobileBottomBanner isOpen={isOpen} onClose={onClose} title={displayName}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', padding: '0.5rem 0 1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontFamily: 'monospace', fontSize: '0.78rem', color: '#475569', backgroundColor: '#f1f5f9', padding: '2px 8px', borderRadius: '4px' }}>
              {subscription.license_number || 'No License'}
            </span>
            {subscription.license_number && onCopyLicense && (
              <button type="button" onClick={onCopyLicense} style={{ background: 'none', border: 'none', cursor: 'pointer', color: copied ? '#059669' : '#64748b', display: 'flex', alignItems: 'center', padding: '2px' }}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
              </button>
            )}
          </div>
          <span style={{ ...statusBadgeStyle, padding: '2px 8px', borderRadius: '9999px', fontSize: '0.68rem', fontWeight: 800 }}>
            {subscription.status}
          </span>
        </div>

        <div style={subViewStyles.cardMobile}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Calendar size={14} style={{ color: '#2563eb' }} /> Validity
            </span>
            {daysRemaining !== null && (
              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: daysRemaining <= 0 ? '#dc2626' : daysRemaining <= 30 ? '#d97706' : '#059669' }}>
                {daysRemaining > 0 ? `${daysRemaining}d left` : daysRemaining === 0 ? 'Expires today' : `Expired ${Math.abs(daysRemaining)}d ago`}
              </span>
            )}
          </div>
          <div style={{ width: '100%', height: '6px', backgroundColor: '#f1f5f9', borderRadius: '3px', overflow: 'hidden', marginBottom: '10px' }}>
            <div style={{ width: `${progressPercent}%`, height: '100%', backgroundColor: '#2563eb' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.65rem', fontSize: '0.78rem' }}>
            <div><span style={{ display: 'block', color: '#64748b', fontSize: '0.68rem' }}>Start Date</span><strong>{formatSubscriptionDate(subscription.start_date)}</strong></div>
            <div><span style={{ display: 'block', color: '#64748b', fontSize: '0.68rem' }}>Expiry Date</span><strong>{formatSubscriptionDate(subscription.end_date)}</strong></div>
            <div><span style={{ display: 'block', color: '#64748b', fontSize: '0.68rem' }}>Seats</span><strong>{subscription.quantity || 1}</strong></div>
            <div><span style={{ display: 'block', color: '#64748b', fontSize: '0.68rem' }}>Branch</span><strong>{branchCode}</strong></div>
          </div>
        </div>

        <SubscriptionCustomerCard customerId={subscription.customer_id} customerName={customerName} matchedOrg={matchedOrg} onNavigate={onNavigate} isMobile />
        <SubscriptionSupportCard teamName={teamName} staffName={staffName} salesPersonName={salesPersonName} competitorName={competitorName} competitorTargetId={competitorTargetId} onNavigate={onNavigate} isMobile />
        <SubscriptionResourcesCard resources={subscription.resources || []} isMobile />
        <SubscriptionProvisioningNotesCard notes={provisioningNotes} isMobile />
      </div>

      <div style={{ position: 'sticky', bottom: 0, backgroundColor: '#ffffff', borderTop: '1px solid #e2e8f0', padding: '0.75rem 0', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
          {onRenew && subscription.status !== 'CANCELLED' && (
            <Button onClick={() => { onClose(); onRenew(subscription); }} variant="secondary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontWeight: 700, padding: '0.45rem 0.75rem', fontSize: '0.8rem' }}>
              <RefreshCw size={13} /> Renew
            </Button>
          )}
          {onAssign && subscription.status !== 'CANCELLED' && (
            <Button onClick={() => { onClose(); onAssign(subscription); }} variant="secondary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontWeight: 700, padding: '0.45rem 0.75rem', fontSize: '0.8rem' }}>
              <UserCheck size={13} /> Assign
            </Button>
          )}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button onClick={handleEditClick} variant="primary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontWeight: 700, padding: '0.5rem', fontSize: '0.82rem' }}>
            <Edit3 size={14} /> Edit
          </Button>
          {onCancel && subscription.status !== 'CANCELLED' && (
            <Button onClick={() => { onClose(); onCancel(subscription); }} variant="danger" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontWeight: 700, padding: '0.5rem 0.85rem', fontSize: '0.82rem' }}>
              <Ban size={14} /> Cancel
            </Button>
          )}
        </div>
      </div>
    </MobileBottomBanner>
  );
};
