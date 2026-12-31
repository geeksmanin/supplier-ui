import { apiClient } from '@geeksman/core-ui';
import { RuleDefinition, CapabilityResponse, RuleExecutionLog } from '../types/rule';

export const ruleService = {
  getCapabilities: async (): Promise<CapabilityResponse> => {
    try {
      const res = await apiClient.get('/tags/rules/capabilities');
      const raw = res.data?.data || {};

      let resolvers: any[] = [];
      if (Array.isArray(raw.resolvers)) {
        resolvers = raw.resolvers;
      } else if (raw.resolvers && typeof raw.resolvers === 'object') {
        resolvers = Object.entries(raw.resolvers).map(([key, schema]) => ({
          key,
          schema: (schema as Record<string, string>) || {},
        }));
      }

      return {
        triggers: Array.isArray(raw.triggers) ? raw.triggers : [],
        actions: Array.isArray(raw.actions) ? raw.actions : [],
        resolvers,
      };
    } catch {
      return { triggers: [], actions: [], resolvers: [] };
    }
  },

  getAllRules: async (params?: { page?: number; limit?: number; search?: string; trigger_topic?: string; is_active?: boolean }): Promise<{ items: RuleDefinition[]; total: number }> => {
    const res = await apiClient.get('/tags/rules', { params });
    return {
      items: res.data?.data || [],
      total: res.data?.pagination?.total_results || (res.data?.data ? res.data.data.length : 0),
    };
  },

  getRuleById: async (id: string): Promise<RuleDefinition> => {
    const res = await apiClient.get(`/tags/rules/${id}`);
    return res.data?.data;
  },

  createRule: async (rule: RuleDefinition): Promise<RuleDefinition> => {
    const res = await apiClient.post('/tags/rules', rule);
    return res.data?.data;
  },

  updateRule: async (id: string, rule: RuleDefinition): Promise<RuleDefinition> => {
    const res = await apiClient.put(`/tags/rules/${id}`, rule);
    return res.data?.data;
  },

  deleteRule: async (id: string): Promise<void> => {
    await apiClient.delete(`/tags/rules/${id}`);
  },

  toggleRule: async (id: string, isActive: boolean): Promise<void> => {
    await apiClient.patch(`/tags/rules/${id}/toggle`, { is_active: isActive });
  },

  getRuleLogs: async (id: string, params?: { page?: number; limit?: number }): Promise<{ items: RuleExecutionLog[]; total: number }> => {
    const res = await apiClient.get(`/tags/rules/${id}/logs`, { params });
    return {
      items: res.data?.data || [],
      total: res.data?.pagination?.total_results || (res.data?.data ? res.data.data.length : 0),
    };
  },

  getAllLogs: async (params?: { page?: number; limit?: number }): Promise<{ items: RuleExecutionLog[]; total: number }> => {
    const res = await apiClient.get('/tags/rules/logs', { params });
    return {
      items: res.data?.data || [],
      total: res.data?.pagination?.total_results || (res.data?.data ? res.data.data.length : 0),
    };
  },
};
