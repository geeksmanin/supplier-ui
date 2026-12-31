import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import { UserCheck, Users, User, X, RefreshCw } from 'lucide-react';

export interface AssignSubscriptionModalViewProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: any;
  loading: boolean;
  loadingStaff: boolean;
  targetTeamId: string;
  setTargetTeamId: (val: string) => void;
  targetStaffId: string;
  setTargetStaffId: (val: string) => void;
  remarks: string;
  setRemarks: (val: string) => void;
  teamOptions: { label: string; value: string }[];
  staffOptions: { label: string; value: string }[];
  onRefreshStaff: () => void;
  onSaveAssignment: () => void;
}

export const AssignSubscriptionModalDesktop: React.FC<AssignSubscriptionModalViewProps> = ({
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
  if (!isOpen || !subscription) return null;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.65)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '1rem',
    }}>
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        width: '100%',
        maxWidth: '520px',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        border: '1px solid #e2e8f0',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        animation: 'fadeInModal 0.2s ease-out',
      }}>
        <div style={{
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid #f1f5f9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#f8fafc',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              backgroundColor: '#eff6ff',
              color: '#2563eb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid #dbeafe',
            }}>
              <UserCheck size={22} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
                Assign Subscription
              </h3>
              <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>
                {subscription.subscription_name || 'Subscription'} &bull; <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{subscription.license_number}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              border: 'none',
              background: 'transparent',
              color: '#94a3b8',
              cursor: 'pointer',
              padding: '4px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.5rem' }}>
              <Users size={16} color="#64748b" /> Assigned Team
            </label>
            <Select
              value={targetTeamId}
              onChange={(val) => setTargetTeamId(String(val || ''))}
              options={teamOptions}
              placeholder="Select Assigned Team"
            />
            <p style={{ margin: '0.35rem 0 0', fontSize: '0.75rem', color: '#94a3b8' }}>
              Staff members in this team will have access to this subscription under "Own Team" scope.
            </p>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.875rem', fontWeight: 600, color: '#334155', margin: 0 }}>
                <User size={16} color="#64748b" /> Teammate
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
            <p style={{ margin: '0.35rem 0 0', fontSize: '0.75rem', color: '#94a3b8' }}>
              This teammate is the primary account owner and will have access under "Own" scope.
            </p>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#334155', marginBottom: '0.5rem' }}>
              Audit Remarks / Reason
            </label>
            <textarea
              rows={2}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Reason for reassignment or notes for the new owner..."
              style={{
                width: '100%',
                padding: '0.65rem 0.85rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '0.875rem',
                color: '#1e293b',
                boxSizing: 'border-box',
                fontFamily: 'inherit',
                resize: 'none',
              }}
            />
          </div>
        </div>

        <div style={{
          padding: '1rem 1.5rem',
          backgroundColor: '#f8fafc',
          borderTop: '1px solid #f1f5f9',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '0.75rem',
        }}>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={onSaveAssignment} isLoading={loading}>
            Save Assignment
          </Button>
        </div>
      </div>
    </div>
  );
};
