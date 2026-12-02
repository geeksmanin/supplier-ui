import { useState, useCallback } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';

export interface CustomerComment {
  id: string;
  entity_id?: string;
  entity_name?: string;
  content?: string;
  message?: string;
  created_at?: string;
  sender_name?: string;
  images?: any[];
  attachments?: any[];
  replies?: CustomerComment[];
  is_discarded?: boolean;
  metadata?: any;
  [key: string]: any;
}

export function useCustomerComments() {
  const [loading, setLoading] = useState(false);
  const [comments, setComments] = useState<CustomerComment[]>([]);
  const { showToast } = useToast();

  const fetchCustomerComments = useCallback(
    async (entityId: string, entityName = 'ticket', since?: string): Promise<CustomerComment[]> => {
      setLoading(true);
      try {
        const params: Record<string, string> = {
          entity_id: entityId,
          entity_name: entityName,
        };
        if (since) params.since = since;
        const res = await apiClient.get('/comments/customer/comments', { params });
        const list = res.data?.data || res.data || [];
        setComments(list);
        return list;
      } catch (err) {
        console.error('[CustomerComments] Failed to fetch comments:', err);
        return [];
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const postCustomerComment = useCallback(
    async (payload: {
      entity_id: string;
      entity_name?: string;
      content?: string;
      message?: string;
      parent_comment_id?: string | null;
      images?: any[];
      attachments?: any[];
    }): Promise<CustomerComment | null> => {
      setLoading(true);
      try {
        const body = {
          entity_id: payload.entity_id,
          entity_name: payload.entity_name || 'ticket',
          content: payload.content || payload.message || '',
          parent_comment_id: payload.parent_comment_id || null,
          images: payload.images || payload.attachments || [],
        };
        const res = await apiClient.post('/comments/customer/comments', body);
        const created = res.data?.data || res.data;
        return created;
      } catch (err: any) {
        const msg = err.response?.data?.message || 'Failed to post message';
        showToast(msg, 'error');
        console.error('[CustomerComments] Failed to post comment:', err);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  return {
    loading,
    comments,
    fetchCustomerComments,
    postCustomerComment,
  };
}
