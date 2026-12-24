import React from 'react';
import { Button } from '@geeksman/core-ui';
import { ArrowLeft, Calendar, Copy, Check, Edit3, RefreshCw, Ban, Trash2, MoreVertical } from 'lucide-react';
import { Subscription } from './Subscriptions';
import { computeSubscriptionViewData, formatSubscriptionDate } from '../utils/subscriptionViewHelpers';
import { subViewStyles } from './SubscriptionView.styles';
import {
  SubscriptionCustomerCard,
  SubscriptionProvisioningNotesCard,
  SubscriptionResourcesCard,
  SubscriptionSupportCard,
} from './SubscriptionViewSections';

export interface SubscriptionViewPageMobileProps {
  subscription: Subscription;
  organisations: any[];
  teams: any[];
  staffList: any[];
  copied?: boolean;
  showMoreActions?: boolean;
  onToggleMoreActions?: () => void;
  onCopyLicense?: () => void;
  onNavigate?: (path: string) => void;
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
  copied = false,
  showMoreActions = false,
  onToggleMoreActions,
  onCopyLicense,
  onNavigate,
  onEdit,
  onRenew,
  onAssign,
  onCancel,
  onDelete,
  onBack,
}) => {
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

  return (
    <div style={subViewStyles.pageMobile}>
      <div style={subViewStyles.stickyHeaderMobile}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <button type="button" onClick={onBack} style={subViewStyles.backButton} title="Back to Subscriptions List">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', margin: 0, lineHeight: 1.2 }}>{displayName}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px' }}>
              <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: '#475569', backgroundColor: '#f1f5f9', padding: '1px 6px', borderRadius: '4px' }}>
                {subscription.license_number || 'No License'}
              </span>
              {subscription.license_number && onCopyLicense && (
                <button type="button" onClick={onCopyLicense} style={{ background: 'none', border: 'none', cursor: 'pointer', color: copied ? '#059669' : '#64748b', display: 'flex', alignItems: 'center', padding: '2px' }}>
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                </button>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', position: 'relative' }}>
          <span style={{ ...statusBadgeStyle, padding: '2px 8px', borderRadius: '9999px', fontSize: '0.68rem', fontWeight: 800 }}>
            {subscription.status}
          </span>
          {onToggleMoreActions && (
            <button type="button" onClick={onToggleMoreActions} style={subViewStyles.backButton}>
              <MoreVertical size={16} />
            </button>
          )}
          {showMoreActions && (
            <div style={{ position: 'absolute', top: '100%', right: 0, marginTop: '6px', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', width: '160px', zIndex: 40, overflow: 'hidden' }}>
              {subscription.status !== 'CANCELLED' && (
                <button type="button" onClick={() => { onToggleMoreActions?.(); onCancel(); }} style={{ width: '100%', padding: '0.65rem 0.85rem', textAlign: 'left', background: 'none', border: 'none', borderBottom: '1px solid #f1f5f9', color: '#dc2626', fontSize: '0.82rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <Ban size={14} /> Cancel License
                </button>
              )}
              <button type="button" onClick={() => { onToggleMoreActions?.(); onDelete(); }} style={{ width: '100%', padding: '0.65rem 0.85rem', textAlign: 'left', background: 'none', border: 'none', color: '#dc2626', fontSize: '0.82rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <Trash2 size={14} /> Delete Record
              </button>
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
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
          <div style={{ width: '100%', height: '6px', backgroundColor: '#f1f5f9', borderRadius: '3px', overflow: 'hidden', marginBottom: '12px' }}>
            <div style={{ width: `${progressPercent}%`, height: '100%', backgroundColor: daysRemaining !== null && daysRemaining <= 30 ? '#f59e0b' : '#2563eb', borderRadius: '3px' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
            <div>
              <span style={{ display: 'block', fontSize: '0.68rem', color: '#64748b', fontWeight: 600 }}>Start Date</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0f172a' }}>{formatSubscriptionDate(subscription.start_date)}</span>
            </div>
            <div>
              <span style={{ display: 'block', fontSize: '0.68rem', color: '#64748b', fontWeight: 600 }}>Expiry Date</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0f172a' }}>{formatSubscriptionDate(subscription.end_date)}</span>
            </div>
            <div>
              <span style={{ display: 'block', fontSize: '0.68rem', color: '#64748b', fontWeight: 600 }}>Licensed Seats</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0f172a' }}>{subscription.quantity || 1} Seat{subscription.quantity && subscription.quantity > 1 ? 's' : ''}</span>
            </div>
            <div>
              <span style={{ display: 'block', fontSize: '0.68rem', color: '#64748b', fontWeight: 600 }}>Branch</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0f172a' }}>{branchCode}</span>
            </div>
          </div>
        </div>

        <SubscriptionCustomerCard customerId={subscription.customer_id} customerName={customerName} matchedOrg={matchedOrg} onNavigate={onNavigate} isMobile />
        <SubscriptionSupportCard teamName={teamName} staffName={staffName} salesPersonName={salesPersonName} competitorName={competitorName} competitorTargetId={competitorTargetId} onNavigate={onNavigate} isMobile />
        <SubscriptionResourcesCard resources={subscription.resources || []} isMobile />
        <SubscriptionProvisioningNotesCard notes={provisioningNotes} isMobile />
      </div>

      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, backgroundColor: '#ffffff', borderTop: '1px solid #e2e8f0', padding: '0.75rem 1rem', display: 'flex', gap: '0.5rem', zIndex: 30 }}>
        {subscription.status !== 'CANCELLED' && (
          <>
            <Button onClick={onAssign} variant="secondary" style={{ flex: 1, fontWeight: 700, fontSize: '0.8rem', padding: '0.5rem' }}>Assign</Button>
            <Button onClick={onRenew} variant="secondary" style={{ flex: 1, fontWeight: 700, fontSize: '0.8rem', padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
              <RefreshCw size={13} /> Renew
            </Button>
          </>
        )}
        <Button onClick={onEdit} variant="primary" style={{ flex: 1.5, fontWeight: 700, fontSize: '0.82rem', padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
          <Edit3 size={14} /> Edit
        </Button>
      </div>
    </div>
  );
};
