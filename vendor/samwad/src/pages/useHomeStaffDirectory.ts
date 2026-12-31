import { useState, useCallback } from 'react';
import { StaffMember } from '@geeksman/comments';
import { staffDirectoryMap } from './homeChannelMappers';
import { requestSamwadTeams } from '../hooks/useSamwadApi';

export function useHomeStaffDirectory(fetchUserDirectory: (params?: any) => Promise<any>) {
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [isRefreshingStaff, setIsRefreshingStaff] = useState<boolean>(false);

  const loadStaffDirectory = useCallback(async (searchQueryParam?: string) => {
    setIsRefreshingStaff(true);
    try {
      const params: Record<string, any> = {};
      if (searchQueryParam && searchQueryParam.trim()) {
        params.search = searchQueryParam.trim();
      }
      const users = await fetchUserDirectory(params);
      if (Array.isArray(users)) {
        users.forEach((u: any) => {
          const name = u.name || u.email?.split('@')[0] || '';
          if (name) {
            if (u.id) staffDirectoryMap.set(u.id, name);
            if (u.ID) staffDirectoryMap.set(u.ID, name);
            if (u.contact_id) staffDirectoryMap.set(u.contact_id, name);
            if (u.staff_id) staffDirectoryMap.set(u.staff_id, name);
            if (u.email) staffDirectoryMap.set(u.email, name);
          }
        });

        const normalUsers = users.filter((u: any) => {
          const name = (u.name || '').trim().toLowerCase();
          const email = (u.email || '').trim().toLowerCase();
          const role = (u.roles?.[0]?.name || u.role || '').toLowerCase();
          if (u.is_bot || u.type === 'bot' || u.type === 'system') return false;
          if (name === 'platform' || name === 'integration bot' || name.includes('bot')) return false;
          if (email.includes('bot@') || email.includes('integration@') || email.includes('system@')) return false;
          if (role.includes('bot') || role.includes('system')) return false;
          return true;
        });

        const mapped: StaffMember[] = normalUsers.map((u: any) => {
          const designation = u.designation || u.job_title || u.title || '';
          return {
            id: u.id || u.ID,
            name: u.name || u.email?.split('@')[0] || 'Staff Member',
            role: designation,
            branch: '',
            phone: u.phone || u.mobile || '',
            email: u.email || '',
            avatarText: (u.name || u.email || 'ST').slice(0, 2).toUpperCase(),
            avatarBg: '#DCFCE7',
            avatarUrl: u.photo_url || u.photo || '',
            photo_url: u.photo_url || u.photo || '',
            status: 'online',
            statusText: designation,
            principalType: 'user',
          };
        });

        let teamEntries: StaffMember[] = [];
        try {
          const rawTeams = await requestSamwadTeams();
          const q = (searchQueryParam || '').trim().toLowerCase();
          teamEntries = rawTeams
            .filter((t: any) => !q || String(t.name || '').toLowerCase().includes(q))
            .map((t: any) => {
              const mIds: string[] = Array.isArray(t.member_ids) ? t.member_ids : [];
              const backendNames: string[] = Array.isArray(t.member_names) ? t.member_names.filter(Boolean) : [];
              const resolvedFromMap = mIds.map((mid) => staffDirectoryMap.get(mid)).filter((n): n is string => Boolean(n));
              const mNames = backendNames.length > 0 ? backendNames : resolvedFromMap;
              const memberCount = mIds.length > 0 ? mIds.length : mNames.length;
              if (t.id && t.name) staffDirectoryMap.set(t.id, t.name);
              return {
                id: t.id,
                name: t.name || 'Team',
                role: `Team • ${memberCount} member${memberCount === 1 ? '' : 's'}`,
                branch: t.business_code || '',
                phone: '',
                email: '',
                avatarText: (t.name || 'TM').slice(0, 2).toUpperCase(),
                avatarBg: '#DCFCE7',
                status: 'online' as const,
                statusText: t.description || 'Team',
                principalType: 'team' as const,
                memberNames: mNames,
              };
            });
        } catch {
          // Optional HR teams enrichment
        }

        setStaffList([...teamEntries, ...mapped]);
      }
    } catch (err) {
      console.warn('Real staff directory fetch warning:', err);
    } finally {
      setIsRefreshingStaff(false);
    }
  }, [fetchUserDirectory]);

  return { staffList, isRefreshingStaff, loadStaffDirectory };
}
