import { useCallback } from 'react';
import { commentsClient } from '../api/commentsClient';

export interface PostTicketCommentPayload {
  ticketId: string;
  content: string;
  parentCommentId?: string;
  commentType?: string;
  isInternal?: boolean;
  images?: any[];
}

/**
 * Domain hook for staff ticket comments.
 * Encapsulates /comments routes inside @geeksman/comments (AGENTS.md Rule 15).
 */
export function useStaffComments() {
  const fetchTicketComments = useCallback(async (ticketId: string): Promise<any[]> => {
    if (!ticketId) return [];
    try {
      const cRes = await commentsClient.get('/comments', {
        params: { entity_name: 'ticket', entity_id: ticketId },
      });
      const cData = cRes.data?.data || cRes.data || [];
      return Array.isArray(cData) ? cData : [];
    } catch {
      return [];
    }
  }, []);

  const postTicketComment = useCallback(async (payload: PostTicketCommentPayload): Promise<any> => {
    const body: Record<string, any> = {
      entity_name: 'ticket',
      entity_id: payload.ticketId,
      content: payload.content,
      parent_comment_id: payload.parentCommentId,
      comment_type: payload.commentType || (payload.isInternal ? 'internal' : 'comment'),
      is_internal: payload.isInternal,
      images: payload.images,
    };
    const res = await commentsClient.post('/comments', body);
    return res.data?.data || res.data;
  }, []);

  const clearTicketComments = useCallback(async (ticketId?: string): Promise<void> => {
    await commentsClient.delete('/comments', {
      params: {
        entity_name: 'ticket',
        ...(ticketId ? { entity_id: ticketId } : {}),
      },
    });
  }, []);

  return {
    fetchTicketComments,
    postTicketComment,
    clearTicketComments,
  };
}

