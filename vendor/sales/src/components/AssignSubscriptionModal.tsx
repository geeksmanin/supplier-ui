import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { apiClient, useToast, Button, Select } from '@geeksman/core-ui';
import { UserCheck, Users, User, X, AlertCircle, RefreshCw } from 'lucide-react';

export interface AssignSubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: any;
  teams: any[];
  staffList: any[];
  onSuccess?: (updatedSub: any) => void;
}

export const AssignSubscriptionModal: React.FC<AssignSubscriptionModalProps> = ({
  isOpen,
  onClose,
  subscription,
  teams = [],
  staffList = [],
  onSuccess,
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [targetTeamId, setTargetTeamId] = useState('');
  const [targetStaffId, setTargetStaffId] = useState('');
  const [remarks, setRemarks] = useState('');
  const [teamMemberIds, setTeamMemberIds] = useState<string[]>([]);
  const [localStaffList, setLocalStaffList] = useState<any[]>(staffList);
  const [loadingStaff, setLoadingStaff] = useState(false);

  useEffect(() => {
    if (staffList.length > 0) {
      setLocalStaffList(staffList);
    }
  }, [staffList]);

  const fetchStaff = useCallback(async (notify = false) => {
    setLoadingStaff(true);
    try {
      const [hrRes, contactRes] = await Promise.all([
        apiClient.get('/hr/staff').catch(() => ({ data: { data: [] } })),
        apiClient.get('/contacts/contacts', { params: { role: 'EMPLOYEE', limit: 1000 } }).catch(() => ({ data: { data: [] } }))
      ]);
      const hrStaff = hrRes.data?.data || hrRes.data || [];
      const contactStaff = contactRes.data?.data || contactRes.data || [];
      const map = new Map();
      (Array.isArray(hrStaff) ? hrStaff : []).forEach((s: any) => map.set(String(s.id), s));
      (Array.isArray(contactStaff) ? contactStaff : []).forEach((s: any) => {
        if (!map.has(String(s.id))) map.set(String(s.id), s);
      });
      const combined = Array.from(map.values());
      setLocalStaffList(combined);
      if (notify) showToast(`Refreshed ${combined.length} Staff members`, 'success');
    } catch (err: any) {
      if (notify) showToast('Failed to fetch staff list', 'error');
    } finally {
      setLoadingStaff(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (isOpen) {
      if (localStaffList.length === 0) {
        fetchStaff();
      }
    }
  }, [isOpen, fetchStaff]);

  useEffect(() => {
    if (isOpen && subscription) {
      setTargetTeamId(subscription.assigned_team_id || subscription.assignedTeamId || '');
      setTargetStaffId(subscription.assigned_staff_id || subscription.assignedStaffId || '');
      setRemarks('');
    }
  }, [isOpen, subscription]);

  // When target team changes, fetch team members to filter staff
  useEffect(() => {
    if (!targetTeamId) {
      setTeamMemberIds([]);
      return;
    }
    let isCancelled = false;
    apiClient.get(`/hr/teams/${targetTeamId}`)
      .then(res => {
        const teamData = res.data?.data || res.data;
        if (teamData && !isCancelled) {
          const mIds: string[] = (teamData.members || []).map((m: any) => m.contact_id || m.user_id || m.id).filter(Boolean);
          setTeamMemberIds(mIds);
        }
      })
      .catch(() => {
        if (!isCancelled) setTeamMemberIds([]);
      });
    return () => {
      isCancelled = true;
    };
  }, [targetTeamId]);

  const teamOptions = useMemo(() => {
    return [
      { label: '— None / Unassigned —', value: '' },
      ...teams.map(t => ({ label: t.name || t.team_name || t.id, value: String(t.id) }))
    ];
  }, [teams]);

  const filteredStaffList = useMemo(() => {
    const listToUse = localStaffList.length > 0 ? localStaffList : staffList;
    if (!targetTeamId || teamMemberIds.length === 0) {
      return listToUse;
    }
    const filtered = listToUse.filter(s => teamMemberIds.includes(String(s.id)) || teamMemberIds.includes(String(s.contact_id)));
    return filtered.length > 0 ? filtered : listToUse;
  }, [localStaffList, staffList, targetTeamId, teamMemberIds]);

  const staffOptions = useMemo(() => {
    const options = [
      { label: '— None / Unassigned —', value: '' },
      ...filteredStaffList.map(s => {
        const name = s.display_name || `${s.first_name || ''} ${s.last_name || ''}`.trim() || s.name || s.id;
        return { label: name, value: String(s.id) };
      })
    ];

    const currentStaffName = subscription?.assigned_staff_name || subscription?.assignedStaffName;
    if (targetStaffId && currentStaffName && !options.some(o => o.value === targetStaffId)) {
      options.push({ label: currentStaffName, value: targetStaffId });
    }

    return options;
  }, [filteredStaffList, targetStaffId, subscription]);

  if (!isOpen || !subscription) return null;

  const handleSaveAssignment = async () => {
    setLoading(true);
    try {
      const payload = {
        assigned_team_id: targetTeamId || null,
        assigned_staff_id: targetStaffId || null,
        remarks: remarks || 'Subscription reassigned'
      };

      const res = await apiClient.put(`/sales/subscriptions/${subscription.id}/assign`, payload);
      showToast('Subscription assignment updated successfully', 'success');
      if (onSuccess) {
        onSuccess(res.data?.data || res.data);
      }
      onClose();
    } catch (err: any) {
      console.error('Failed to update subscription assignment:', err);
      const errMsg = err?.response?.data?.message || err?.message || 'Failed to update assignment';
      showToast(errMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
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
        animation: 'fadeInModal 0.2s ease-out'
      }}>
        {/* Header */}
        <div style={{
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid #f1f5f9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#f8fafc'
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
              border: '1px solid #dbeafe'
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
              justifyContent: 'center'
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Assigned Team */}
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

          {/* Assigned Teammate */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.875rem', fontWeight: 600, color: '#334155', margin: 0 }}>
                <User size={16} color="#64748b" /> Teammate
              </label>
              <button
                type="button"
                onClick={() => fetchStaff(true)}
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
                  padding: 0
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

          {/* Remarks */}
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
                resize: 'none'
              }}
            />
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: '1rem 1.5rem',
          backgroundColor: '#f8fafc',
          borderTop: '1px solid #f1f5f9',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '0.75rem'
        }}>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSaveAssignment} isLoading={loading}>
            Save Assignment
          </Button>
        </div>
      </div>
    </div>
  );
};
