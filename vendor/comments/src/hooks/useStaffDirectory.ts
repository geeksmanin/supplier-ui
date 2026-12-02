import { useState, useCallback } from 'react';
import { apiClient } from '@geeksman/core-ui';
import { StaffMember } from '../components/whatsapp/WhatsAppDirectory.types';

export function useStaffDirectory(
  onSearchParticipants?: (query: string) => Promise<StaffMember[]>
) {
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchStaff = useCallback(async (searchQuery: string = '') => {
    setLoading(true);
    try {
      if (onSearchParticipants) {
        const mappedStaff = await onSearchParticipants(searchQuery);
        setStaffList(mappedStaff);
        return;
      }
      const endpoint = searchQuery.trim()
        ? `/tenant/users/directory?q=${encodeURIComponent(searchQuery.trim())}`
        : '/tenant/users/directory';
      const res = await apiClient.get(endpoint);
      if (res.data?.data && Array.isArray(res.data.data)) {
        const mappedStaff: StaffMember[] = res.data.data.map((u: any) => ({
          id: u.id || u.ID,
          name: u.name || u.email || 'Staff Member',
          role: (u.roles && u.roles.length > 0) ? u.roles[0].name : 'Staff',
          email: u.email || '',
          phone: u.phone || '',
          photo_url: u.photo_url || u.photo || '',
          avatarUrl: u.photo_url || u.photo || '',
          status: 'online' as const,
        }));
        setStaffList(mappedStaff);
      }
    } catch (err) {
      console.error('Failed to fetch staff list', err);
    } finally {
      setLoading(false);
    }
  }, [onSearchParticipants]);

  return { staffList, setStaffList, fetchStaff, loading };
}

