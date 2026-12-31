import { apiClient } from '@geeksman/core-ui';

export interface TagRecord {
  id: number | string;
  name: string;
  owner_entity: string;
  owner_sub_entity?: string;
  owner_id: string;
  color?: string;
  is_active?: boolean;
}

export const tagsService = {
  list: async (ownerEntity: string, limit = 100): Promise<TagRecord[]> => {
    const res = await apiClient.get('/tags', {
      params: { owner_entity: ownerEntity, limit },
    });
    return Array.isArray(res?.data?.data) ? res.data.data : [];
  },

  create: async (payload: {
    name: string;
    owner_entity: string;
    owner_id: string;
    color?: string;
    is_active?: boolean;
  }): Promise<TagRecord | null> => {
    const res = await apiClient.post('/tags', payload);
    return res?.data?.data || null;
  },

  updateColor: async (id: string | number, color: string): Promise<TagRecord | null> => {
    const res = await apiClient.put(`/tags/${id}`, { color });
    return res?.data?.data || null;
  },

  remove: async (id: string | number): Promise<void> => {
    await apiClient.delete(`/tags/${id}`);
  },
};

