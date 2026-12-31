import React from 'react';
import { TableRowActions } from '@geeksman/core-ui';
import { RefreshCw, Award, Calendar, Key, ChevronDown, ChevronRight, Ban, Users, User, UserCheck } from 'lucide-react';
import { Subscription } from './Subscriptions.types';
import { formatSubscriptionProductName } from '../utils/subscriptionPlan';

interface SubscriptionsMobileCardProps {
  sub: Subscription;
  idx: number;
  addons: Subscription[];
  isExpanded: boolean;
  onToggleExpand: (id: string) => void;
  getDaysLeft: (endDateStr: string) => number;
  getStatusStyle: (status: string) => React.CSSProperties;
  organisations: any[];
  handleAssign?: (sub: Subscription) => void;
  handleRenew?: (sub: Subscription) => void;
  handleCancel?: (id: string) => void;
  handleView?: (sub: Subscription) => void;
  handleDelete?: (id: string) => void;
  onNavigate?: (path: string) => void;
}

export const SubscriptionsMobileCard: React.FC<SubscriptionsMobileCardProps> = ({
  sub,
  idx,
  addons,
  isExpanded,
  onToggleExpand,
  getDaysLeft,
  getStatusStyle,
  organisations,
  handleAssign,
  handleRenew,
  handleCancel,
  handleView,
  handleDelete,
  onNavigate,
}) => {
  const hasAddons = addons.length > 0;
  const daysLeft = getDaysLeft(sub.end_date);

  let daysColor = '#16a34a';
  let daysBg = 'rgba(22, 163, 74, 0.1)';
  if (daysLeft <= 0 || sub.status === 'CANCELLED') {
    daysColor = '#dc2626';
    daysBg = 'rgba(220, 38, 38, 0.1)';
  } else if (daysLeft <= 30) {
    daysColor = '#ca8a04';
    daysBg = 'rgba(202, 138, 4, 0.1)';
  }

  const matched = organisations?.find((o: any) => String(o.id) === String(sub.customer_id) || String(o.uuid) === String(sub.customer_id));
  const orgName = sub.organisation_name || sub.customer_name || matched?.name || matched?.display_name;

  return (
    <div
      id={sub.id ? `row-${sub.id}` : undefined}
      style={{
        backgroundColor: '#ffffff',
        padding: '1rem',
        borderRadius: '12px',
        border: '1px solid #f1f5f9',
        boxShadow: '0 2px 4px rgba(0,0,0,0.01)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div
          onClick={() => {
            if (handleView) handleView(sub);
          }}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
        >
          <span style={{
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            backgroundColor: '#eff6ff',
            border: '1px solid #bfdbfe',
            color: '#2563eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.65rem',
            fontWeight: 700,
            flexShrink: 0,
          }}>
            {idx + 1}
          </span>
          <Award size={16} style={{ color: '#2563eb', flexShrink: 0 }} />
          <span style={{ fontWeight: 800, color: '#1e293b', fontSize: '0.85rem' }}>
            {formatSubscriptionProductName(sub.subscription_name, sub)}
          </span>
        </div>
        <span style={{ padding: '2px 6px', borderRadius: '9999px', fontSize: '0.65rem', fontWeight: 800, ...getStatusStyle(sub.status) }}>
          {sub.status}
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#475569', fontFamily: 'monospace', fontSize: '0.78rem', fontWeight: 700 }}>
        <Key size={12} style={{ color: '#94a3b8' }} />
        <span>{sub.license_number}</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.1rem' }}>
        {sub.assigned_team_name && (
          <span style={{ fontSize: '0.7rem', color: '#4338ca', backgroundColor: '#eef2ff', border: '1px solid #c7d2fe', padding: '1px 6px', borderRadius: '4px', display: 'inline-flex', alignItems: 'center', gap: '3px', fontWeight: 600 }}>
            <Users size={10} />
            {sub.assigned_team_name}
          </span>
        )}
        {sub.assigned_staff_name && (
          <span style={{ fontSize: '0.7rem', color: '#0369a1', backgroundColor: '#f0f9ff', border: '1px solid #bae6fd', padding: '1px 6px', borderRadius: '4px', display: 'inline-flex', alignItems: 'center', gap: '3px', fontWeight: 600 }}>
            <User size={10} />
            {sub.assigned_staff_name}
          </span>
        )}
        {!sub.assigned_team_name && !sub.assigned_staff_name && (
          <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontStyle: 'italic' }}>Unassigned</span>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #f1f5f9', paddingTop: '0.5rem', marginTop: '0.25rem', fontSize: '0.78rem', color: '#64748b' }}>
        <div>
          <span style={{ display: 'block', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', color: '#94a3b8' }}>Customer / Organisation</span>
          {orgName ? (
            <span style={{ fontWeight: 700, color: '#2563eb' }}>{orgName}</span>
          ) : (
            <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>Unassigned</span>
          )}
        </div>
        <div style={{ textAlign: 'right' }}>
          <span style={{ display: 'block', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', color: '#94a3b8' }}>Expires On</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', justifyContent: 'flex-end', color: '#475569', fontWeight: 700 }}>
            <Calendar size={12} style={{ color: '#94a3b8' }} />
            <span>{new Date(sub.end_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '0.5rem', marginTop: '0.25rem' }}>
        <span style={{ padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 800, color: daysColor, backgroundColor: daysBg }}>
          {sub.status === 'CANCELLED' ? 'Cancelled' : daysLeft <= 0 ? 'Expired' : `${daysLeft} days left`}
        </span>

        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
          {hasAddons && (
            <button
              type="button"
              onClick={() => onToggleExpand(sub.id)}
              style={{
                backgroundColor: '#f1f5f9',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                padding: '4px 8px',
                fontSize: '0.75rem',
                color: '#475569',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.25rem',
                fontWeight: 700,
              }}
            >
              {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
              Addons ({addons.length})
            </button>
          )}
          {handleAssign && sub.status !== 'CANCELLED' && (
            <button
              type="button"
              onClick={() => handleAssign(sub)}
              style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #c7d2fe', backgroundColor: '#eef2ff', color: '#4f46e5', fontSize: '0.725rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
              title="Assign Subscription"
            >
              <UserCheck size={12} />
              Assign
            </button>
          )}
          {handleRenew && sub.status !== 'CANCELLED' && (
            <button
              type="button"
              onClick={() => handleRenew(sub)}
              style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #2563eb', backgroundColor: '#eff6ff', color: '#2563eb', fontSize: '0.725rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              <RefreshCw size={12} />
              Renew
            </button>
          )}
          {handleCancel && sub.status !== 'CANCELLED' && (
            <button
              type="button"
              onClick={() => handleCancel(sub.id)}
              style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #fecdd3', backgroundColor: '#fff1f2', color: '#e11d48', fontSize: '0.725rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
              title="Cancel Subscription License"
            >
              <Ban size={12} />
              Cancel
            </button>
          )}
          <TableRowActions
            onView={() => {
              if (handleView) handleView(sub);
              else onNavigate?.(`/subscriptions/${sub.id}/edit${window.location.search}`);
            }}
            onEdit={() => onNavigate?.(`/subscriptions/${sub.id}/edit${window.location.search}`)}
            onDelete={handleDelete ? () => handleDelete(sub.id) : undefined}
            viewTitle="View Subscription Details"
            editTitle="Edit Subscription"
            deleteTitle="Delete Subscription"
          />
        </div>
      </div>

      {isExpanded && hasAddons && (
        <div style={{ backgroundColor: '#f8fafc', padding: '0.5rem', borderRadius: '8px', marginTop: '0.5rem', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>Addon Licenses</div>
          {addons.map(addon => {
            const addonDays = getDaysLeft(addon.end_date);
            return (
              <div key={addon.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.25rem' }}>
                <div>
                  <div style={{ fontWeight: 700, color: '#1e293b' }}>{formatSubscriptionProductName(addon.subscription_name, addon)}</div>
                  <div style={{ fontFamily: 'monospace', color: '#64748b', fontSize: '0.7rem' }}>{addon.license_number}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '0.65rem', padding: '1px 4px', borderRadius: '4px', marginRight: '4px', ...getStatusStyle(addon.status) }}>{addon.status}</span>
                  <span style={{ fontWeight: 700, color: addonDays <= 30 ? '#ca8a04' : '#16a34a' }}>{addon.status === 'CANCELLED' ? 'Canceled' : `${addonDays}d`}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
