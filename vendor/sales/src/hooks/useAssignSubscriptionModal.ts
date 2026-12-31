import { useState, useEffect, useMemo, useCallback } from 'react';
import { useToast, UIRegistry } from '@geeksman/core-ui';
import { useHRStaffList } from './useSubscription';
import { assignSubscriptionApi } from './useSubscriptionManagement';
import type { AssignSubscriptionModalProps } from '../components/AssignSubscriptionModal.types';

export const useAssignSubscriptionModal = ({
  isOpen,
  onClose,
  subscription,
  teams = [],
  staffList = [],
  onSuccess,
}: AssignSubscriptionModalProps) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [targetTeamId, setTargetTeamId] = useState('');
  const [targetStaffId, setTargetStaffId] = useState('');
  const [remarks, setRemarks] = useState('');
  const [teamMemberIds, setTeamMemberIds] = useState<string[]>([]);
  const {
    staffList: localStaffList,
    setStaffList: setLocalStaffList,
    loadingStaff,
    refreshStaff,
  } = useHRStaffList(staffList);

  useEffect(() => {
    if (staffList.length > 0) {
      setLocalStaffList(staffList);
    }
  }, [staffList, setLocalStaffList]);

  const fetchStaff = useCallback(async (notify = false) => {
    try {
      const hrStaff = await refreshStaff();
      if (notify) showToast(`Refreshed ${hrStaff.length} Staff members`, 'success');
    } catch {
      if (notify) showToast('Failed to fetch staff list', 'error');
    }
  }, [refreshStaff, showToast]);

  useEffect(() => {
    if (isOpen && localStaffList.length === 0) {
      fetchStaff();
    }
  }, [isOpen, localStaffList.length, fetchStaff]);

  useEffect(() => {
    if (isOpen && subscription) {
      setTargetTeamId(subscription.assigned_team_id || subscription.assignedTeamId || '');
      setTargetStaffId(subscription.assigned_staff_id || subscription.assignedStaffId || '');
      setRemarks('');
    }
  }, [isOpen, subscription]);

  useEffect(() => {
    if (!targetTeamId) {
      setTeamMemberIds([]);
      return;
    }
    let isCancelled = false;
    const getTeamFn = UIRegistry.getCoreDataBridge().getTeam;
    if (!getTeamFn) {
      setTeamMemberIds([]);
      return;
    }
    getTeamFn(targetTeamId)
      .then((teamData: any) => {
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

  const teamOptions = useMemo(() => [
    { label: '— None / Unassigned —', value: '' },
    ...teams.map(t => ({ label: t.name || t.team_name || t.id, value: String(t.id) })),
  ], [teams]);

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
      }),
    ];

    const currentStaffName = subscription?.assigned_staff_name || subscription?.assignedStaffName;
    if (targetStaffId && currentStaffName && !options.some(o => o.value === targetStaffId)) {
      options.push({ label: currentStaffName, value: targetStaffId });
    }

    return options;
  }, [filteredStaffList, targetStaffId, subscription]);

  const handleSaveAssignment = async () => {
    if (!subscription?.id) return;
    setLoading(true);
    try {
      const payload = {
        assigned_team_id: targetTeamId || null,
        assigned_staff_id: targetStaffId || null,
        remarks: remarks || 'Subscription reassigned',
      };

      const data = await assignSubscriptionApi(subscription.id, payload);
      showToast('Subscription assignment updated successfully', 'success');
      if (onSuccess) {
        onSuccess(data);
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

  return {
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
    fetchStaff,
    handleSaveAssignment,
  };
};
