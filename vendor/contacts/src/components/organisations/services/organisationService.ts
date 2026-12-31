import { apiClient } from '@geeksman/core-ui';
import { Organisation, OrganisationBaseFilter, UpsertOrganisationOptions } from '../types';
import { updatePersonCredentials } from '../../../hooks/useContacts';

export interface OrganisationServiceOptions {
  token?: string;
  baseURL?: string;
}

export const organisationService = {
  /**
   * Fetch organisations raw response with pagination metadata
   */
  async fetchOrganisationsResponse(
    params?: any,
    options?: OrganisationServiceOptions
  ) {
    const headers: Record<string, string> = {};
    if (options?.token) {
      headers.Authorization = `Bearer ${options.token}`;
    }
    return await apiClient.get('/contacts/organisations', {
      params,
      headers,
      ...(options?.baseURL ? { baseURL: options.baseURL } : {}),
    });
  },

  /**
   * Fetch organisations with raw query parameters
   */
  async fetchOrganisations(
    params?: any,
    options?: OrganisationServiceOptions
  ): Promise<Organisation[]> {
    const res = await this.fetchOrganisationsResponse(params, options);
    return res?.data?.data || res?.data || [];
  },

  async fetchVendors(
    params?: any,
    options?: OrganisationServiceOptions
  ): Promise<any[]> {
    const headers: Record<string, string> = {};
    if (options?.token) {
      headers.Authorization = `Bearer ${options.token}`;
    }
    const res = await apiClient.get('/contacts/vendors', {
      params,
      headers,
      ...(options?.baseURL ? { baseURL: options.baseURL } : {}),
    });
    return res?.data?.data || res?.data || [];
  },

  async createVendor(
    payload: any,
    options?: OrganisationServiceOptions
  ): Promise<any> {
    const headers: Record<string, string> = {};
    if (options?.token) {
      headers.Authorization = `Bearer ${options.token}`;
    }
    const res = await apiClient.post('/contacts/vendors', payload, {
      headers,
      ...(options?.baseURL ? { baseURL: options.baseURL } : {}),
    });
    return res?.data?.data || res?.data || null;
  },

  /**
   * Search organisations with optional filtering and pagination
   */
  async searchOrganisations(
    searchTerm = '',
    filters?: OrganisationBaseFilter,
    limit = 50,
    options?: OrganisationServiceOptions
  ): Promise<Organisation[]> {
    const params: Record<string, any> = { limit };
    if (searchTerm.trim()) {
      params.search = searchTerm.trim();
    }
    if (filters) {
      if (filters.parentOnly) params.is_root = true;
      if (filters.childOnly) params.is_child = true;
      if (filters.parentId) params.parent_organisation_id = filters.parentId;
      if (filters.organisationType) params.organisation_type = filters.organisationType;
      if (filters.status) params.status = filters.status;
      if (filters.businessCode) params.business_code = filters.businessCode;
      if (filters.branchCode) params.branch_code = filters.branchCode;
      if (filters.excludeBranches) params.exclude_branches = true;
      if (filters.isBranch) params.is_branch = true;
    }

    return this.fetchOrganisations(params, options);
  },

  /**
   * Fetch single organisation by ID
   */
  async getOrganisationById(
    id: string,
    options?: OrganisationServiceOptions
  ): Promise<Organisation | null> {
    if (!id) return null;
    const headers: Record<string, string> = {};
    if (options?.token) {
      headers.Authorization = `Bearer ${options.token}`;
    }
    const res = await apiClient.get(`/contacts/organisations/${id}`, {
      headers,
      ...(options?.baseURL ? { baseURL: options.baseURL } : {}),
    });
    return res?.data?.data || res?.data || null;
  },

  /**
   * Create new organisation
   */
  async createOrganisation(
    payload: any,
    options?: OrganisationServiceOptions
  ): Promise<Organisation> {
    const headers: Record<string, string> = {};
    if (options?.token) {
      headers.Authorization = `Bearer ${options.token}`;
    }
    const res = await apiClient.post('/contacts/organisations', payload, {
      headers,
      ...(options?.baseURL ? { baseURL: options.baseURL } : {}),
    });
    return res?.data?.data || res?.data;
  },

  /**
   * Update existing organisation by ID
   */
  async updateOrganisation(
    id: string,
    payload: any,
    options?: OrganisationServiceOptions
  ): Promise<Organisation> {
    const headers: Record<string, string> = {};
    if (options?.token) {
      headers.Authorization = `Bearer ${options.token}`;
    }
    const res = await apiClient.put(`/contacts/organisations/${id}`, payload, {
      headers,
      ...(options?.baseURL ? { baseURL: options.baseURL } : {}),
    });
    return res?.data?.data || res?.data;
  },

  /**
   * Fetch addresses for an organisation
   */
  async getOrganisationAddresses(
    id: string,
    options?: OrganisationServiceOptions
  ): Promise<any[]> {
    if (!id) return [];
    const headers: Record<string, string> = {};
    if (options?.token) {
      headers.Authorization = `Bearer ${options.token}`;
    }
    const res = await apiClient.get(`/contacts/organisations/${id}/addresses`, {
      headers,
      ...(options?.baseURL ? { baseURL: options.baseURL } : {}),
    });
    return res?.data?.data || res?.data || [];
  },

  /**
   * Fetch contacts for an organisation
   */
  async getOrganisationContacts(
    id: string,
    params?: any,
    options?: OrganisationServiceOptions
  ): Promise<any[]> {
    if (!id) return [];
    const headers: Record<string, string> = {};
    if (options?.token) {
      headers.Authorization = `Bearer ${options.token}`;
    }
    const res = await apiClient.get(`/contacts/organisations/${id}/contacts`, {
      params,
      headers,
      ...(options?.baseURL ? { baseURL: options.baseURL } : {}),
    });
    return res?.data?.data || res?.data || [];
  },

  /**
   * Save address for an organisation
   */
  async saveOrganisationAddress(
    id: string,
    address: any,
    options?: OrganisationServiceOptions
  ): Promise<any> {
    const headers: Record<string, string> = {};
    if (options?.token) {
      headers.Authorization = `Bearer ${options.token}`;
    }
    const res = await apiClient.post(`/contacts/organisations/${id}/addresses`, address, {
      headers,
      ...(options?.baseURL ? { baseURL: options.baseURL } : {}),
    });
    return res?.data?.data || res?.data;
  },

  /**
   * Save contact person for an organisation
   */
  async saveOrganisationContact(
    id: string,
    contact: any,
    options?: OrganisationServiceOptions
  ): Promise<any> {
    const headers: Record<string, string> = {};
    if (options?.token) {
      headers.Authorization = `Bearer ${options.token}`;
    }
    const res = await apiClient.post(`/contacts/organisations/${id}/contacts`, contact, {
      headers,
      ...(options?.baseURL ? { baseURL: options.baseURL } : {}),
    });
    return res?.data?.data || res?.data;
  },

  /**
   * Update a mapped contact on an organisation (staff-scoped)
   */
  async updateOrganisationContact(
    id: string,
    contactId: string,
    payload: Record<string, any>,
    options?: OrganisationServiceOptions
  ): Promise<any> {
    const headers: Record<string, string> = {};
    if (options?.token) {
      headers.Authorization = `Bearer ${options.token}`;
    }
    const res = await apiClient.patch(`/contacts/organisations/${id}/contacts/${contactId}`, payload, {
      headers,
      ...(options?.baseURL ? { baseURL: options.baseURL } : {}),
    });
    return res?.data?.data || res?.data;
  },

  /**
   * Unmap a contact from an organisation (staff-scoped)
   */
  async deleteOrganisationContact(
    id: string,
    contactId: string,
    options?: OrganisationServiceOptions
  ): Promise<void> {
    const headers: Record<string, string> = {};
    if (options?.token) {
      headers.Authorization = `Bearer ${options.token}`;
    }
    await apiClient.delete(`/contacts/organisations/${id}/contacts/${contactId}`, {
      headers,
      ...(options?.baseURL ? { baseURL: options.baseURL } : {}),
    });
  },

  /**
   * Save statutory info for an organisation
   */
  async saveOrganisationStatutory(
    id: string,
    statutory: any,
    options?: OrganisationServiceOptions
  ): Promise<any> {
    const headers: Record<string, string> = {};
    if (options?.token) {
      headers.Authorization = `Bearer ${options.token}`;
    }
    const res = await apiClient.post(`/contacts/organisations/${id}/statutory`, statutory, {
      headers,
      ...(options?.baseURL ? { baseURL: options.baseURL } : {}),
    });
    return res?.data?.data || res?.data;
  },

  /**
   * Fetch bank accounts for an organisation
   */
  async getOrganisationBankAccounts(
    id: string,
    options?: OrganisationServiceOptions
  ): Promise<any[]> {
    if (!id) return [];
    const headers: Record<string, string> = {};
    if (options?.token) {
      headers.Authorization = `Bearer ${options.token}`;
    }
    const res = await apiClient.get(`/contacts/organisations/${id}/bank-accounts`, {
      headers,
      ...(options?.baseURL ? { baseURL: options.baseURL } : {}),
    });
    return res?.data?.data || res?.data || [];
  },

  /**
   * Save bank account for an organisation
   */
  async saveOrganisationBankAccount(
    id: string,
    bank: any,
    options?: OrganisationServiceOptions
  ): Promise<any> {
    const headers: Record<string, string> = {};
    if (options?.token) {
      headers.Authorization = `Bearer ${options.token}`;
    }
    const res = await apiClient.post(`/contacts/organisations/${id}/bank-accounts`, bank, {
      headers,
      ...(options?.baseURL ? { baseURL: options.baseURL } : {}),
    });
    return res?.data?.data || res?.data;
  },

  /**
   * Idempotently upsert organisation and provision credentials
   */
  async upsertOrganisation(
    payload: any,
    options: UpsertOrganisationOptions = {}
  ): Promise<{ organisation: Organisation; contactId?: string }> {
    const autoSet = options.autoSetCredentials ?? true;
    const defaultPwd = options.defaultPassword || payload.phone || payload.primary_contact_phone;
    const headers: Record<string, string> = {};
    if (options.token) {
      headers.Authorization = `Bearer ${options.token}`;
    }
    const axiosOpts = {
      headers,
      ...(options.baseURL ? { baseURL: options.baseURL } : {}),
    };

    try {
      const res = await apiClient.post(
        '/contacts/organisations/upsert',
        {
          ...payload,
          auto_set_credentials: autoSet,
          default_password: defaultPwd,
        },
        axiosOpts
      );
      const data = res?.data?.data || res?.data;
      const org: Organisation = data?.organisation || data;
      const contactId: string | undefined = data?.contact_id || org?.primary_contact_id || org?.contacts?.[0]?.id;
      return { organisation: org, contactId };
    } catch (postErr: any) {
      // Fallback if upsert route is unavailable (older backend)
      if (postErr?.response?.status === 404 || postErr?.response?.status === 405) {
        const code = payload.code || payload.organisation_code;
        let existing: Organisation | null = null;
        if (code) {
          try {
            const list = await this.fetchOrganisations({ code, limit: 1 }, options);
            existing = list.find((o: any) => o.code === code) || null;
          } catch (_) {}
        }

        let org: Organisation;
        if (existing?.id) {
          org = await this.updateOrganisation(existing.id, payload, options);
        } else {
          org = await this.createOrganisation(payload, options);
        }

        const contactId = org?.primary_contact_id || org?.contacts?.[0]?.id;
        if (autoSet && contactId && defaultPwd) {
          try {
            await updatePersonCredentials(contactId, { password: defaultPwd }, axiosOpts);
          } catch (_) {}
        }
        return { organisation: org, contactId };
      }
      throw postErr;
    }
  },
};
