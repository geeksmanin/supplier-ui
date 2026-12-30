import { useMemo } from 'react';
import { useCustomerBusinessApi } from '../../../hooks/useCustomerBusinessApi';
import { BusinessProfileApiAdapter } from '../cards/types';
import { organisationService } from '../services/organisationService';
import { useCustomerOrganisations } from '../../../hooks/useCustomerOrganisations';

/**
 * Customer Portal API adapter — exclusively calls customer-scoped endpoints:
 * - POST /contacts/customer/organisations
 * - PUT  /contacts/customer/organisations/:id
 * Zero fallback to staff endpoints.
 */
export function useCustomerBusinessProfileAdapter(): BusinessProfileApiAdapter {
  const { createCustomerOrganisation } = useCustomerBusinessApi();
  const { updateCustomerOrganisation } = useCustomerOrganisations();

  return useMemo<BusinessProfileApiAdapter>(
    () => ({
      scope: 'customer',
      createProfile: async (payload: Record<string, any>) => {
        return await createCustomerOrganisation(payload);
      },
      updateProfile: async (id: string, payload: Record<string, any>) => {
        return await updateCustomerOrganisation(id, payload);
      },
    }),
    [createCustomerOrganisation, updateCustomerOrganisation]
  );
}

/**
 * Staff / Samwad API adapter — exclusively calls staff-scoped endpoints:
 * - POST /contacts/organisations (via upsertOrganisation with autoSetCredentials)
 * - PUT  /contacts/organisations/:id
 * Zero fallback to customer endpoints and zero customer-context hook side effects.
 */
export function useStaffBusinessProfileAdapter(): BusinessProfileApiAdapter {
  return useMemo<BusinessProfileApiAdapter>(
    () => ({
      scope: 'staff',
      createProfile: async (payload: Record<string, any>) => {
        const res = await organisationService.upsertOrganisation(payload, {
          autoSetCredentials: true,
        });
        return res?.organisation || res;
      },
      updateProfile: async (id: string, payload: Record<string, any>) => {
        return await organisationService.updateOrganisation(id, payload);
      },
    }),
    []
  );
}
