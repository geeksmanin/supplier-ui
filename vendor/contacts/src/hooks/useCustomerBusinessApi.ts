import { useCallback } from 'react';
import { apiClient } from '@geeksman/core-ui';

/**
 * Package-root repository hook for customer-scoped business profile & org contact endpoints.
 */
export function useCustomerBusinessApi() {
  const fetchCustomerOrganisationsList = useCallback(async () => {
    const res = await apiClient.get('/contacts/customer/organisations');
    const rawList = res.data?.data || res.data || [];
    return Array.isArray(rawList) ? rawList : [];
  }, []);

  const fetchCustomerEligibleParents = useCallback(async (excludeId?: string) => {
    const res = await apiClient.get('/contacts/customer/organisations', {
      params: {
        eligible_parent_only: true,
        ...(excludeId ? { exclude_id: excludeId } : {}),
      },
    });
    const rawList = res.data?.data || res.data || [];
    return Array.isArray(rawList) ? rawList : [];
  }, []);

  const createCustomerOrganisation = useCallback(async (payload: Record<string, any>) => {
    const res = await apiClient.post('/contacts/customer/organisations', payload);
    return res?.data?.data || res?.data;
  }, []);

  const putCustomerOrganisation = useCallback(async (orgId: string, payload: Record<string, any>) => {
    const res = await apiClient.put(`/contacts/customer/organisations/${orgId}`, payload);
    return res?.data?.data || res?.data;
  }, []);

  const fetchCustomerOrganisationStatutory = useCallback(async (orgId: string) => {
    const res = await apiClient.get(`/contacts/customer/organisations/${orgId}/statutory`);
    return res?.data?.data || res?.data || null;
  }, []);

  const postCustomerOrganisationStatutory = useCallback(
    async (orgId: string, statutory: Record<string, any>) => {
      const res = await apiClient.post(`/contacts/customer/organisations/${orgId}/statutory`, statutory);
      return res?.data?.data || res?.data;
    },
    []
  );

  const getCustomerOrganisationContactsList = useCallback(async (orgId: string) => {
    const res = await apiClient.get(`/contacts/customer/organisations/${orgId}/contacts`);
    return res?.data?.data || res?.data || [];
  }, []);

  const postCustomerOrganisationContact = useCallback(
    async (orgId: string, payload: Record<string, any>) => {
      const res = await apiClient.post(`/contacts/customer/organisations/${orgId}/contacts`, payload);
      return res?.data?.data || res?.data;
    },
    []
  );

  const patchCustomerOrganisationContact = useCallback(
    async (orgId: string, contactId: string, payload: Record<string, any>) => {
      const res = await apiClient.patch(
        `/contacts/customer/organisations/${orgId}/contacts/${contactId}`,
        payload
      );
      return res?.data?.data || res?.data;
    },
    []
  );

  const deleteCustomerOrganisationContact = useCallback(async (orgId: string, contactId: string) => {
    await apiClient.delete(`/contacts/customer/organisations/${orgId}/contacts/${contactId}`);
  }, []);

  const searchCustomerByExactPhone = useCallback(async (phone: string) => {
    const res = await apiClient.get('/contacts/customer/contacts/search-by-phone', {
      params: { phone },
    });
    const list = res?.data?.data || res?.data || [];
    return Array.isArray(list) ? list : [];
  }, []);

  return {
    fetchCustomerOrganisationsList,
    fetchCustomerEligibleParents,
    createCustomerOrganisation,
    putCustomerOrganisation,
    fetchCustomerOrganisationStatutory,
    postCustomerOrganisationStatutory,
    getCustomerOrganisationContactsList,
    postCustomerOrganisationContact,
    patchCustomerOrganisationContact,
    deleteCustomerOrganisationContact,
    searchCustomerByExactPhone,
  };
}
