import React from 'react';
import { Button, Select, MobileBottomBanner } from '@geeksman/core-ui';
import { Users, User, RefreshCw } from 'lucide-react';
import type { AssignSubscriptionModalViewProps } from './AssignSubscriptionModal.types';

export const AssignSubscriptionModalMobile: React.FC<AssignSubscriptionModalViewProps> = ({
  isOpen,
  onClose,
  subscription,
  loading,
  loadingStaff,
  targetTeamId,
  setTargetTeamId,
  targetStaffId,
  setTargetStaffId,
  remarks,
  setRemarks,
  teamOptions,
  staffOptions,
  onRefreshStaff,
  onSaveAssignment,
}) => {
  if (!subscription) return null;

  return (
    <MobileBottomBanner
      isOpen={isOpen}
      onClose={onClose}
      title="Assign Subscription"
      subtitle={`${subscription.subscription_name || 'Subscription'} • ${subscription.license_number || ''}`}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '0.25rem 0 1rem' }}>
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
            <Users size={15} color="#64748b" /> Assigned Team
          </label>
          <Select
            value={targetTeamId}
            onChange={(val) => setTargetTeamId(String(val || ''))}
            options={teamOptions}
            placeholder="Select Assigned Team"
          />
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem', fontWeight: 600, color: '#334155', margin: 0 }}>
              <User size={15} color="#64748b" /> Teammate
            </label>
            <button
              type="button"
              onClick={onRefreshStaff}
              disabled={loadingStaff}
              style={{
                background: 'none',
                border: 'none',
                color: '#2563eb',
                cursor: 'pointer',
                fontSize: '0.75rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: 0,
              }}
            >
              <RefreshCw size={12} className={loadingStaff ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
          <Select
            value={targetStaffId}
            onChange={(val) => setTargetStaffId(String(val || ''))}
            options={staffOptions}
            placeholder="Select Teammate"
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
            Audit Remarks / Reason
          </label>
          <textarea
            rows={2}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Reason for reassignment..."
            style={{
              width: '100%',
              padding: '0.6rem 0.75rem',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              fontSize: '0.85rem',
              color: '#1e293b',
              boxSizing: 'border-box',
              fontFamily: 'inherit',
              resize: 'none',
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
          <Button variant="secondary" onClick={onClose} disabled={loading} style={{ flex: 1 }}>
            Cancel
          </Button>
          <Button variant="primary" onClick={onSaveAssignment} isLoading={loading} style={{ flex: 1.4 }}>
            Save Assignment
          </Button>
        </div>
      </div>
    </MobileBottomBanner>
  );
};
