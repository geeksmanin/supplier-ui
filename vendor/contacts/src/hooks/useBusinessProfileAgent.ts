import { useState, useCallback } from 'react';
import { useToast } from '@geeksman/core-ui';
import { useCustomerBusinessApi } from './useCustomerBusinessApi';
import { extractApiErrorMessage } from '../utils/apiError';
import {
  BusinessOverviewData,
  BusinessProfileApiAdapter,
  StatutoryLicenseData,
  AddressItemData,
  ContactPersonItemData,
  BankAccountItemData,
  GstTaxpayerDetailsResponse,
} from '../components/organisations/cards/types';
import { normalizeCreateBusinessProfilePayload } from '../components/organisations/cards/quickGstOnboarding.helpers';
import { organisationService } from '../components/organisations/services/organisationService';
import { useCustomerOrganisations } from './useCustomerOrganisations';
import {
  fetchOfficialGstCaptcha,
  fetchOfficialGstTaxpayerDetails,
} from '../components/organisations/services/gstService';

export interface GstCaptchaData {
  captcha: string; // Base64 image data or string
  cookies: string;
}

export function useBusinessProfileAgent(profileApi?: BusinessProfileApiAdapter) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();
  const { createCustomerOrganisation, fetchCustomerOrganisationStatutory } = useCustomerBusinessApi();
  const {
    updateCustomerOrganisation,
    setPrimaryOrganisation,
    saveCustomerOrganisationStatutory,
    fetchCustomerOrganisationContacts,
    saveCustomerOrganisationContact,
    updateCustomerOrganisationContact,
    unmapCustomerOrganisationContact,
    searchCustomerByExactPhone,
  } = useCustomerOrganisations();

  const fetchGstCaptcha = useCallback(async (): Promise<GstCaptchaData | null> => {
    try {
      const res = await fetchOfficialGstCaptcha();
      return {
        captcha: res.captchaBase64,
        cookies: (res as any).cookies || '',
      };
    } catch (err: any) {
      console.warn('[BusinessProfileAgent] Could not fetch GST captcha:', err);
      const msg = err?.response?.data?.error?.message || err?.response?.data?.message || err?.message || 'Failed to fetch GST captcha';
      throw new Error(msg);
    }
  }, []);

  const lookupGstTaxpayer = useCallback(
    async (gstin: string, captcha = '', cookies = ''): Promise<GstTaxpayerDetailsResponse | null> => {
      setLoading(true);
      setError(null);
      try {
        const details = await fetchOfficialGstTaxpayerDetails(gstin, captcha, cookies);
        const raw = details.raw || {};
        const pradr = raw.pradr?.addr || {};
        const parsed: GstTaxpayerDetailsResponse = {
          gstin: details.gstin || gstin,
          legal_name: details.legalName || raw.lgnm || '',
          trade_name: details.tradeName || raw.tradeNam || details.legalName || '',
          constitution_of_business: details.constitutionOfBusiness || raw.ctb || '',
          taxpayer_type: details.taxpayerType || raw.dty || '',
          status: details.status || raw.sts || 'Active',
          registration_date: details.registrationDate || raw.rgdt || '',
          principal_address: {
            address_line1: [pradr.bno, pradr.bnm, pradr.st].filter(Boolean).join(', ') || pradr.loc || details.principalAddress || '',
            address_line2: [pradr.loc, pradr.dst].filter(Boolean).join(', '),
            city: pradr.city || pradr.dst || '',
            district: pradr.dst || '',
            state: pradr.stcd || raw.stcd || '',
            pincode: pradr.pncd || '',
          },
        };

        return parsed;
      } catch (err: any) {
        const msg = err?.response?.data?.error?.message || err?.response?.data?.message || err?.message || 'Failed to verify GSTIN';
        setError(msg);
        showToast(msg, 'error');
        throw new Error(msg);
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  const createBusinessProfile = useCallback(
    async (payload: {
      name: string;
      trade_name?: string;
      code?: string;
      constitution?: string;
      constitution_type_id?: string;
      constitution_type?: string;
      tax_number?: string;
      registration_number?: string;
      pan?: string;
      reg_type?: string;
      logo?: string;
      is_primary?: boolean;
      primary_contact_name?: string;
      primary_contact_designation?: string;
      primary_contact_phone?: string;
      primary_contact_email?: string;
      addresses?: AddressItemData[];
      billing_address?: any;
      shipping_address?: any;
      additional_addresses?: any[];
      bank_accounts?: BankAccountItemData[];
      documents?: any[];
      linked_contacts?: any[];
    }) => {
      setLoading(true);
      setError(null);
      try {
        const upsertPayload = normalizeCreateBusinessProfilePayload(payload);

        // Execute strictly against the explicitly provided API adapter (or customer-scoped API by default) with zero cross-role fallback.
        const createdOrg = profileApi
          ? await profileApi.createProfile(upsertPayload)
          : await createCustomerOrganisation(upsertPayload);

        showToast('Business profile created successfully', 'success');
        return createdOrg;
      } catch (err: any) {
        const errCode = err?.response?.data?.error?.code || err?.response?.data?.data?.code;
        const msg = extractApiErrorMessage(err, 'Failed to create business profile');
        setError(msg);
        if (!(err?.response?.status === 409 && errCode === 'SHARED_STATUTORY_WARNING')) {
          showToast(msg, 'error');
        }
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [profileApi, createCustomerOrganisation, showToast]
  );

  const updateBusinessProfile = useCallback(
    async (id: string, payload: Record<string, any>) => {
      setLoading(true);
      setError(null);
      try {
        // Execute strictly against the explicitly provided API adapter (or customer-scoped API by default) with zero cross-role fallback.
        const updatedOrg = profileApi
          ? await profileApi.updateProfile(id, payload)
          : await updateCustomerOrganisation(id, payload);
        return updatedOrg;
      } catch (err: any) {
        const msg = extractApiErrorMessage(err, 'Failed to update business profile');
        setError(msg);
        showToast(msg, 'error');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [profileApi, updateCustomerOrganisation, showToast]
  );

  const updateBusinessOverview = useCallback(
    async (id: string, payload: Partial<BusinessOverviewData>) => {
      setLoading(true);
      setError(null);
      try {
        const updated = await updateCustomerOrganisation(id, payload);
        return updated;
      } catch (err: any) {
        const msg = err?.response?.data?.message || err?.message || 'Failed to update business';
        setError(msg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [updateCustomerOrganisation]
  );

  const setPrimaryBusiness = useCallback(
    async (id: string) => {
      setLoading(true);
      setError(null);
      try {
        const updated = await setPrimaryOrganisation(id);
        return updated;
      } catch (err: any) {
        const msg = err?.response?.data?.message || err?.message || 'Failed to set primary business';
        setError(msg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [setPrimaryOrganisation]
  );

  const fetchStatutory = useCallback(async (orgId: string): Promise<StatutoryLicenseData | null> => {
    try {
      return await fetchCustomerOrganisationStatutory(orgId);
    } catch (_) {
      return null;
    }
  }, [fetchCustomerOrganisationStatutory]);

  const saveStatutory = useCallback(
    async (orgId: string, statutory: Partial<StatutoryLicenseData>) => {
      setLoading(true);
      setError(null);
      try {
        return await saveCustomerOrganisationStatutory(orgId, statutory);
      } catch (err: any) {
        const msg = err?.response?.data?.message || err?.message || 'Failed to save statutory licenses';
        setError(msg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [saveCustomerOrganisationStatutory]
  );

  const fetchAddresses = useCallback(async (orgId: string): Promise<AddressItemData[]> => {
    try {
      return await organisationService.getOrganisationAddresses(orgId);
    } catch (_) {
      return [];
    }
  }, []);

  const saveAddress = useCallback(
    async (orgId: string, address: Partial<AddressItemData>) => {
      setLoading(true);
      setError(null);
      try {
        const data = await organisationService.saveOrganisationAddress(orgId, address);
        showToast('Address saved', 'success');
        return data;
      } catch (err: any) {
        const msg = err?.response?.data?.message || err?.message || 'Failed to save address';
        setError(msg);
        showToast(msg, 'error');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  const fetchContactPersons = useCallback(async (orgId: string): Promise<ContactPersonItemData[]> => {
    return await fetchCustomerOrganisationContacts(orgId);
  }, [fetchCustomerOrganisationContacts]);

  const saveContactPerson = useCallback(
    async (orgId: string, person: Partial<ContactPersonItemData>) => {
      setLoading(true);
      setError(null);
      try {
        return await saveCustomerOrganisationContact(orgId, person);
      } catch (err: any) {
        const msg = err?.response?.data?.message || err?.message || 'Failed to save contact person';
        setError(msg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [saveCustomerOrganisationContact]
  );

  const updateContactPerson = useCallback(
    async (
      orgId: string,
      contactId: string,
      payload: { designation?: string; department?: string; is_poc?: boolean; is_primary?: boolean }
    ) => {
      setLoading(true);
      setError(null);
      try {
        return await updateCustomerOrganisationContact(orgId, contactId, payload);
      } catch (err: any) {
        const msg = err?.response?.data?.message || err?.message || 'Failed to update contact person';
        setError(msg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [updateCustomerOrganisationContact]
  );

  const removeContactPerson = useCallback(
    async (orgId: string, contactId: string) => {
      setLoading(true);
      setError(null);
      try {
        await unmapCustomerOrganisationContact(orgId, contactId);
      } catch (err: any) {
        const msg = err?.response?.data?.message || err?.message || 'Failed to remove contact person';
        setError(msg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [unmapCustomerOrganisationContact]
  );

  const fetchBankAccounts = useCallback(async (orgId: string): Promise<BankAccountItemData[]> => {
    try {
      return await organisationService.getOrganisationBankAccounts(orgId);
    } catch (_) {
      return [];
    }
  }, []);

  const saveBankAccount = useCallback(
    async (orgId: string, bank: Partial<BankAccountItemData>) => {
      setLoading(true);
      setError(null);
      try {
        const data = await organisationService.saveOrganisationBankAccount(orgId, bank);
        showToast('Bank account saved', 'success');
        return data;
      } catch (err: any) {
        const msg = err?.response?.data?.message || err?.message || 'Failed to save bank account';
        setError(msg);
        showToast(msg, 'error');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  return {
    loading,
    error,
    fetchGstCaptcha,
    lookupGstTaxpayer,
    createBusinessProfile,
    updateBusinessProfile,
    updateBusinessOverview,
    setPrimaryBusiness,
    fetchStatutory,
    saveStatutory,
    fetchAddresses,
    saveAddress,
    fetchContactPersons,
    saveContactPerson,
    updateContactPerson,
    removeContactPerson,
    searchCustomerByExactPhone,
    fetchBankAccounts,
    saveBankAccount,
  };
}

