import React from 'react';
import { Button } from '@geeksman/core-ui';
import { ArrowLeft, Calendar, Copy, Check, Edit3, RefreshCw, Ban, Trash2 } from 'lucide-react';
import { Subscription } from './Subscriptions';
import { computeSubscriptionViewData, formatSubscriptionDate } from '../utils/subscriptionViewHelpers';
import { subViewStyles } from './SubscriptionView.styles';
import {
  SubscriptionCustomerCard,
  SubscriptionProvisioningNotesCard,
  SubscriptionResourcesCard,
  SubscriptionSupportCard,
} from './SubscriptionViewSections';

export interface SubscriptionViewPageDesktopProps {
  subscription: Subscription;
  organisations: any[];
  teams: any[];
  staffList: any[];
  copied?: boolean;
  onCopyLicense?: () => void;
  onNavigate?: (path: string) => void;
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
  copied = false,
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
    <div style={subViewStyles.pageDesktop}>
      <div style={subViewStyles.stickyHeaderDesktop}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <button type="button" onClick={onBack} style={subViewStyles.backButton} title="Back to Subscriptions List (Esc)">
            <ArrowLeft size={18} />
          </button>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>{displayName}</h1>
              <span style={{ ...statusBadgeStyle, padding: '2px 10px', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: 800 }}>
                {subscription.status}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
              <span style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: '#475569', backgroundColor: '#f1f5f9', padding: '2px 8px', borderRadius: '5px', fontWeight: 600 }}>
                {subscription.license_number || 'No License Key'}
              </span>
              {subscription.license_number && onCopyLicense && (
                <button type="button" onClick={onCopyLicense} style={{ background: 'none', border: 'none', cursor: 'pointer', color: copied ? '#059669' : '#64748b', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', padding: '2px 4px' }}>
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          {subscription.status !== 'CANCELLED' && (
            <>
              <Button onClick={onAssign} variant="secondary" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}>
                <span>Assign</span>
              </Button>
              <Button onClick={onRenew} variant="secondary" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}>
                <RefreshCw size={14} />
                <span>Renew</span>
              </Button>
            </>
          )}
          <Button onClick={onEdit} variant="primary" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, padding: '0.45rem 1.15rem', fontSize: '0.82rem' }}>
            <Edit3 size={14} />
            <span>Edit Subscription</span>
          </Button>
          {subscription.status !== 'CANCELLED' && (
            <Button onClick={onCancel} variant="danger" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}>
              <Ban size={14} />
              <span>Cancel</span>
            </Button>
          )}
          <Button onClick={onDelete} variant="danger" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, padding: '0.45rem 0.85rem', fontSize: '0.82rem' }} title="Delete Subscription">
            <Trash2 size={14} />
          </Button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem', width: '100%' }}>
        <div style={subViewStyles.cardDesktop}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', fontWeight: 800, color: '#1e293b' }}>
              <Calendar size={17} style={{ color: '#2563eb' }} />
              <span>Subscription Lifecycle & Validity</span>
            </div>
            {daysRemaining !== null && (
              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: daysRemaining <= 0 ? '#dc2626' : daysRemaining <= 30 ? '#d97706' : '#059669' }}>
                {daysRemaining > 0 ? `${daysRemaining} days remaining` : daysRemaining === 0 ? 'Expires today' : `Expired ${Math.abs(daysRemaining)} days ago`}
              </span>
            )}
          </div>
          <div style={{ width: '100%', height: '8px', backgroundColor: '#f1f5f9', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px' }}>
            <div style={{ width: `${progressPercent}%`, height: '100%', backgroundColor: daysRemaining !== null && daysRemaining <= 30 ? '#f59e0b' : '#2563eb', borderRadius: '4px' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem' }}>
            <div>
              <span style={{ display: 'block', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>Start Date</span>
              <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>{formatSubscriptionDate(subscription.start_date)}</span>
            </div>
            <div>
              <span style={{ display: 'block', fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>End / Expiry Date</span>
              <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>{formatSubscriptionDate(subscription.end_date)}</span>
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

        <SubscriptionCustomerCard customerId={subscription.customer_id} customerName={customerName} matchedOrg={matchedOrg} onNavigate={onNavigate} />
        <SubscriptionSupportCard teamName={teamName} staffName={staffName} salesPersonName={salesPersonName} competitorName={competitorName} competitorTargetId={competitorTargetId} onNavigate={onNavigate} />
        <SubscriptionResourcesCard resources={subscription.resources || []} />
        <SubscriptionProvisioningNotesCard notes={provisioningNotes} />
      </div>
    </div>
  );
};
