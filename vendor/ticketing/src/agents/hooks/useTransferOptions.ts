import { useState, useEffect, useMemo } from 'react';
import { apiClient, useTenantUsers } from '@geeksman/core-ui';
import { ticketingClient } from '../../api/ticketingClient';

export interface TransferTeamOption {
  id: string;
  name: string;
  member_ids?: string[];
  member_user_ids?: string[];
}

export interface TransferStaffOption {
  id: string;
  employee_id?: string;
  name: string;
  display_name: string;
  email: string;
  team_id?: string;
}

export function useTransferOptions(isOpen: boolean, targetTeamId: string) {
  const { fetchUsers } = useTenantUsers();
  const [teams, setTeams] = useState<TransferTeamOption[]>([]);
  const [staffList, setStaffList] = useState<TransferStaffOption[]>([]);
  const [targetTeamMemberIds, setTargetTeamMemberIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    const loadInitialOptions = async () => {
      setLoading(true);
      try {
        const [teamsRes, users] = await Promise.all([
          ticketingClient.get('/tickets/teams').catch(() => ({ data: { data: [] } })),
          fetchUsers().catch(() => []),
        ]);

        if (cancelled) return;

        const rawTeams = teamsRes?.data?.data || teamsRes?.data || [];
        setTeams(Array.isArray(rawTeams) ? rawTeams : []);

        const seen = new Set<string>();
        const normalizedStaff: TransferStaffOption[] = [];
        (Array.isArray(users) ? users : []).forEach((u: any) => {
          if (!u || !u.id) return;
          const key = String(u.employee_id || u.id);
          if (seen.has(key)) return;
          seen.add(key);
          const name =
            u.display_name ||
            u.name ||
            [u.first_name, u.last_name].filter(Boolean).join(' ') ||
            u.username ||
            u.email ||
            '';
          normalizedStaff.push({
            id: String(u.id),
            employee_id: u.employee_id ? String(u.employee_id) : String(u.id),
            name,
            display_name: name,
            email: u.email || '',
            team_id: u.team_id ? String(u.team_id) : undefined,
          });
        });
        setStaffList(normalizedStaff);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadInitialOptions();
    return () => {
      cancelled = true;
    };
  }, [isOpen, fetchUsers]);

  useEffect(() => {
    if (!isOpen || !targetTeamId) {
      setTargetTeamMemberIds([]);
      return;
    }

    const selectedTeam = teams.find((t) => t.id === targetTeamId);
    const cachedMembers = selectedTeam?.member_ids || selectedTeam?.member_user_ids;
    if (Array.isArray(cachedMembers) && cachedMembers.length > 0) {
      setTargetTeamMemberIds(cachedMembers);
      return;
    }

    let cancelled = false;
    apiClient
      .get(`/hr/teams/${targetTeamId}`)
      .then((res) => {
        if (cancelled) return;
        const members = res.data?.data?.member_ids || res.data?.data?.team?.member_ids || [];
        setTargetTeamMemberIds(Array.isArray(members) ? members : []);
      })
      .catch(() => {
        if (!cancelled) setTargetTeamMemberIds([]);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, targetTeamId, teams]);

  const teamOptions = useMemo(
    () => [
      { value: '', label: 'Unassigned (No Team)' },
      ...teams.map((t) => ({ value: t.id, label: t.name })),
    ],
    [teams]
  );

  const staffOptions = useMemo(() => {
    let filtered = staffList;
    if (targetTeamId) {
      const selectedTeam = teams.find((t) => t.id === targetTeamId);
      const explicitMemberIds =
        selectedTeam?.member_ids || selectedTeam?.member_user_ids || targetTeamMemberIds || [];
      const teamMatched = staffList.filter(
        (s) =>
          s.team_id === targetTeamId ||
          (Array.isArray(explicitMemberIds) &&
            (explicitMemberIds.includes(s.id) ||
              (s.employee_id && explicitMemberIds.includes(s.employee_id))))
      );
      if (teamMatched.length > 0) {
        filtered = teamMatched;
      }
    }

    return [
      { value: '', label: 'Unassigned (No Staff)' },
      ...filtered.map((s) => ({
        value: s.id,
        label: s.email && s.display_name !== s.email ? `${s.display_name} (${s.email})` : s.display_name,
      })),
    ];
  }, [staffList, targetTeamId, teams, targetTeamMemberIds]);

  return {
    teams,
    staffList,
    teamOptions,
    staffOptions,
    loading,
  };
}
