import { useState, useCallback } from 'react';
import { UIRegistry } from '../registry/registry';

export interface TenantUserItem {
  id: string;
  name: string;
  email: string;
  role?: string;
  avatar_url?: string;
  phone?: string;
  branch_code?: string;
  [key: string]: any;
}

export function useTenantUsers() {
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<TenantUserItem[]>([]);

  const fetchUsers = useCallback(async (params?: Record<string, any>): Promise<TenantUserItem[]> => {
    setLoading(true);
    try {
      const bridgeFetch = UIRegistry.getCoreDataBridge().fetchUsers;
      const list = bridgeFetch ? await bridgeFetch(params) : [];
      const safeList = Array.isArray(list) ? list : [];
      setUsers(safeList);
      return safeList;
    } catch (e) {
      console.warn('Failed to fetch tenant users directory:', e);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  return { users, loading, fetchUsers };
}
