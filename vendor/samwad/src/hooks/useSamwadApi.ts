import { useState, useCallback } from 'react';
import {
  apiClient,
  useTenantUsers,
  registerThreadTransport,
} from '@geeksman/core-ui';

export interface SamwadThreadsParams {
  limit?: number;
  offset?: number;
  query?: string;
  type?: string;
  status?: string;
  priority?: string;
  assignee_id?: string;
  updated_after?: string;
  search?: string;
  [key: string]: any;
}

export async function requestSamwadThreads(params?: Record<string, any>) {
  return apiClient.get('/samwad/threads', { params });
}

export async function requestActiveThreadIDs(): Promise<string[]> {
  try {
    const res = await apiClient.get('/samwad/threads/active-ids');
    const list = res.data?.data || res.data || [];
    return Array.isArray(list) ? list : [];
  } catch (e: any) {
    console.warn('Failed to fetch active thread IDs manifest:', e);
    return [];
  }
}

export async function requestThreadMessages(threadId: string, params?: Record<string, any>) {
  return apiClient.get(`/samwad/threads/${threadId}/messages`, { params });
}

export async function postThreadMessage(threadId: string, payload: any) {
  return apiClient.post(`/samwad/threads/${threadId}/messages`, payload);
}

registerThreadTransport({
  requestThreads: requestSamwadThreads,
  requestThreadMessages,
  postThreadMessage,
});

export const getSamwadThreadsApi = requestSamwadThreads;

export async function requestSamwadTeams() {
  const res = await apiClient.get('/samwad/teams');
  return Array.isArray(res.data?.data) ? res.data.data : [];
}

export function useSamwadApi() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { fetchUsers } = useTenantUsers();

  const fetchThreads = useCallback(async (params?: SamwadThreadsParams) => {
    setLoading(true);
    try {
      const res = await requestSamwadThreads(params);
      return res.data?.data || res.data?.items || res.data || [];
    } catch (e: any) {
      console.warn('Failed to fetch samwad threads:', e);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchThreadDetail = useCallback(async (threadId: string) => {
    try {
      const res = await apiClient.get(`/samwad/threads/${threadId}`);
      return res.data?.data || res.data;
    } catch (e) {
      console.warn(`Failed to fetch thread detail for ${threadId}:`, e);
      return null;
    }
  }, []);

  const resolveThreadByEntity = useCallback(async (entityType: string, entityKey: string) => {
    if (!entityType || !entityKey) return null;
    try {
      const res = await apiClient.get(`/samwad/threads/by-entity/${entityType}/${entityKey}`);
      const raw = res.data?.data ?? res.data;
      return Array.isArray(raw) ? raw[0] || null : raw || null;
    } catch (e) {
      console.warn(`Failed to resolve thread for ${entityType}:${entityKey}:`, e);
      return null;
    }
  }, []);

  const createThread = useCallback(async (payload: any) => {
    setLoading(true);
    try {
      const res = await apiClient.post('/samwad/threads', payload);
      return res.data?.data || res.data;
    } catch (e: any) {
      setError(e.response?.data?.error?.message || 'Failed to create thread');
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  const markThreadAsRead = useCallback(async (threadId: string) => {
    if (!threadId) return;
    try {
      await apiClient.post(`/samwad/threads/${threadId}/read`);
    } catch (e) {
      // Graceful background read sync
    }
  }, []);

  const addParticipant = useCallback(async (threadId: string, payload: any) => {
    const res = await apiClient.post(`/samwad/threads/${threadId}/participants`, payload);
    return res.data?.data || res.data;
  }, []);

  const removeParticipant = useCallback(async (threadId: string, memberId: string) => {
    const res = await apiClient.delete(`/samwad/threads/${threadId}/participants/${memberId}`);
    return res.data?.data || res.data;
  }, []);

  const fetchUserDirectory = useCallback(async (params?: Record<string, any>) => {
    return await fetchUsers(params);
  }, [fetchUsers]);

  const fetchFilterTabs = useCallback(async () => {
    try {
      const res = await apiClient.get('/samwad/filter-tabs');
      return res.data?.data || res.data || [];
    } catch (e) {
      return [];
    }
  }, []);

  const fetchThreadMessages = useCallback(async (threadId: string, params?: Record<string, any>) => {
    try {
      const res = await requestThreadMessages(threadId, params);
      return res.data?.data || res.data?.items || res.data || [];
    } catch (e) {
      console.warn(`Failed to fetch messages for thread ${threadId}:`, e);
      return [];
    }
  }, []);

  const fetchActiveThreadIDs = useCallback(async (): Promise<string[]> => {
    return requestActiveThreadIDs();
  }, []);

  const sendThreadMessage = useCallback(async (threadId: string, payload: any) => {
    const res = await postThreadMessage(threadId, payload);
    return res.data?.data || res.data;
  }, []);

  const clearThreadMessages = useCallback(async (threadId: string) => {
    if (!threadId) return null;
    const cleanId = threadId.replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
    const res = await apiClient.delete(`/samwad/threads/${cleanId}/messages`);
    return res.data?.data || res.data;
  }, []);

  const deleteThread = useCallback(async (threadId: string) => {
    if (!threadId) return null;
    const cleanId = threadId.replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
    const res = await apiClient.delete(`/samwad/threads/${cleanId}`);
    return res.data?.data || res.data;
  }, []);

  const deleteThreadForMe = useCallback(async (threadId: string) => {
    if (!threadId) return null;
    const cleanId = threadId.replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
    const res = await apiClient.delete(`/samwad/threads/${cleanId}/for-me`);
    return res.data?.data || res.data;
  }, []);

  const deleteThreadMessage = useCallback(async (threadId: string, messageId: string) => {
    if (!threadId || !messageId) return null;
    const cleanId = threadId.replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
    const res = await apiClient.delete(`/samwad/threads/${cleanId}/messages/${messageId}?hard=true`);
    return res.data?.data || res.data;
  }, []);

  const toggleThreadMessageDiscard = useCallback(async (threadId: string, messageId: string, isDiscarded: boolean) => {
    if (!messageId) return null;
    const cleanId = threadId ? threadId.replace(/^(tkt|ord|po|room|ticket|thr)-/, '') : '';
    if (cleanId) {
      try {
        const res = await apiClient.patch(`/samwad/threads/${cleanId}/messages/${messageId}/discard`, { is_discarded: isDiscarded });
        return res.data?.data || res.data;
      } catch {
        if (isDiscarded) {
          const res = await apiClient.delete(`/samwad/threads/${cleanId}/messages/${messageId}`);
          return res.data?.data || res.data;
        }
      }
    }
    return null;
  }, []);

  const updateThread = useCallback(async (threadId: string, payload: { title?: string; description?: string; query?: string; subquery?: string }) => {
    if (!threadId) return null;
    const cleanId = threadId.replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
    const res = await apiClient.put(`/samwad/threads/${cleanId}`, payload);
    return res.data?.data || res.data;
  }, []);

  const updateThreadSettings = useCallback(async (threadId: string, settings: any) => {
    if (!threadId) return null;
    const cleanId = threadId.replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
    const res = await apiClient.put(`/samwad/threads/${cleanId}/settings`, settings);
    return res.data?.data || res.data;
  }, []);

  const fetchMessagesByEndpoint = useCallback(async (endpoint: string, params?: Record<string, any>) => {
    const res = await apiClient.get(endpoint, { params });
    return res.data?.data || res.data?.items || res.data?.messages || res.data || [];
  }, []);

  const postMessageByEndpoint = useCallback(async (endpoint: string, payload: any) => {
    const res = await apiClient.post(endpoint, payload);
    return res.data?.data || res.data;
  }, []);

  return {
    loading,
    error,
    fetchThreads,
    fetchActiveThreadIDs,
    fetchThreadDetail,
    resolveThreadByEntity,
    createThread,
    markThreadAsRead,
    addParticipant,
    removeParticipant,
    fetchUserDirectory,
    fetchFilterTabs,
    fetchThreadMessages,
    sendThreadMessage,
    clearThreadMessages,
    deleteThread,
    deleteThreadForMe,
    deleteThreadMessage,
    toggleThreadMessageDiscard,
    updateThread,
    updateThreadSettings,
    fetchMessagesByEndpoint,
    postMessageByEndpoint,
  };
}
