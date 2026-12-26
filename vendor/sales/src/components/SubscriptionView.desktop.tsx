import React from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@geeksman/core-ui';
import { X, Award, Calendar, Copy, Check, Edit3, RefreshCw, Ban, UserCheck } from 'lucide-react';
import { SubscriptionViewProps } from './SubscriptionView.types';
import { computeSubscriptionViewData, formatSubscriptionDate } from '../utils/subscriptionViewHelpers';
import { subViewStyles } from './SubscriptionView.styles';
import {
  SubscriptionCustomerCard,
  SubscriptionProvisioningNotesCard,
  SubscriptionResourcesCard,
  SubscriptionSupportCard,
} from './SubscriptionViewSections';

export const SubscriptionViewDesktop: React.FC<SubscriptionViewProps> = ({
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

  return createPortal(
    <div style={subViewStyles.modalBackdropDesktop} onClick={onClose}>
      <div style={subViewStyles.modalCardDesktop} onClick={e => e.stopPropagation()}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', backgroundColor: '#f8fafc' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb' }}>
              <Award size={22} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>{displayName}</h2>
                <span style={{ ...statusBadgeStyle, padding: '2px 8px', borderRadius: '9999px', fontSize: '0.68rem', fontWeight: 800 }}>{subscription.status}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                <span style={{ fontFamily: 'monospace', fontSize: '0.78rem', color: '#475569', backgroundColor: '#f1f5f9', padding: '1px 6px', borderRadius: '4px' }}>
                  {subscription.license_number || 'No License'}
                </span>
                {subscription.license_number && onCopyLicense && (
                  <button type="button" onClick={onCopyLicense} style={{ background: 'none', border: 'none', cursor: 'pointer', color: copied ? '#059669' : '#64748b', display: 'flex', alignItems: 'center', gap: '3px', fontSize: '0.72rem' }}>
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', padding: '4px' }}>
            <X size={20} />
          </button>
        </div>

        <div style={{ padding: '1.25rem 1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', backgroundColor: '#f8fafc' }}>
          <div style={subViewStyles.cardDesktop}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Calendar size={15} style={{ color: '#2563eb' }} /> Validity & Seats
              </span>
              {daysRemaining !== null && (
                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: daysRemaining <= 0 ? '#dc2626' : daysRemaining <= 30 ? '#d97706' : '#059669' }}>
                  {daysRemaining > 0 ? `${daysRemaining} days left` : daysRemaining === 0 ? 'Expires today' : `Expired ${Math.abs(daysRemaining)} days ago`}
                </span>
              )}
            </div>
            <div style={{ width: '100%', height: '6px', backgroundColor: '#f1f5f9', borderRadius: '3px', overflow: 'hidden', marginBottom: '12px' }}>
              <div style={{ width: `${progressPercent}%`, height: '100%', backgroundColor: '#2563eb' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', fontSize: '0.82rem' }}>
              <div><span style={{ display: 'block', color: '#64748b', fontSize: '0.7rem' }}>Start Date</span><strong>{formatSubscriptionDate(subscription.start_date)}</strong></div>
              <div><span style={{ display: 'block', color: '#64748b', fontSize: '0.7rem' }}>Expiry Date</span><strong>{formatSubscriptionDate(subscription.end_date)}</strong></div>
              <div><span style={{ display: 'block', color: '#64748b', fontSize: '0.7rem' }}>Quantity</span><strong>{subscription.quantity || 1}</strong></div>
              <div><span style={{ display: 'block', color: '#64748b', fontSize: '0.7rem' }}>Branch</span><strong>{branchCode}</strong></div>
            </div>
          </div>

          <SubscriptionCustomerCard customerId={subscription.customer_id} customerName={customerName} matchedOrg={matchedOrg} onNavigate={onNavigate} />
          <SubscriptionSupportCard teamName={teamName} staffName={staffName} salesPersonName={salesPersonName} competitorName={competitorName} competitorTargetId={competitorTargetId} onNavigate={onNavigate} />
          <SubscriptionResourcesCard resources={subscription.resources || []} />
          <SubscriptionProvisioningNotesCard notes={provisioningNotes} />
        </div>

        <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid #f1f5f9', backgroundColor: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            {onCancel && subscription.status !== 'CANCELLED' && (
              <Button onClick={() => { onClose(); onCancel(subscription); }} variant="danger" style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 700, padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}>
                <Ban size={14} /> Cancel License
              </Button>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {onAssign && subscription.status !== 'CANCELLED' && (
              <Button onClick={() => { onClose(); onAssign(subscription); }} variant="secondary" style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 700, padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}>
                <UserCheck size={14} /> Assign
              </Button>
            )}
            {onRenew && subscription.status !== 'CANCELLED' && (
              <Button onClick={() => { onClose(); onRenew(subscription); }} variant="secondary" style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 700, padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}>
                <RefreshCw size={14} /> Renew
              </Button>
            )}
            <Button onClick={handleEditClick} variant="primary" style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 700, padding: '0.45rem 1rem', fontSize: '0.8rem' }}>
              <Edit3 size={14} /> Edit
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
