import { useCallback } from 'react';
import { apiClient } from '@geeksman/core-ui';

/**
 * Package-root repository hook for customer-scoped business profile endpoints.
 */
export function useCustomerBusinessApi() {
  const createCustomerOrganisation = useCallback(async (payload: Record<string, any>) => {
    const res = await apiClient.post('/contacts/customer/organisations', payload);
    return res?.data?.data || res?.data;
  }, []);

  const fetchCustomerOrganisationStatutory = useCallback(async (orgId: string) => {
    const res = await apiClient.get(`/contacts/customer/organisations/${orgId}/statutory`);
    return res?.data?.data || res?.data || null;
  }, []);

  return {
    createCustomerOrganisation,
    fetchCustomerOrganisationStatutory,
  };
}
