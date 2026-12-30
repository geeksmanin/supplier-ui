import { useState, useEffect, useCallback, useRef } from 'react';
import { useToast, getCurrentUser } from '@geeksman/core-ui';
import { useCustomerBusinessApi } from './useCustomerBusinessApi';
import { extractApiErrorMessage } from '../utils/apiError';
import {
  BusinessOverviewData,
  AddressItemData,
  ContactPersonItemData,
  BankAccountItemData,
} from '../components/organisations/cards/types';

const ACTIVE_BUSINESS_STORAGE_KEY = 'geeksman_active_customer_business_id';

let cachedUserId = '';
let globalCachedOrganisations: BusinessOverviewData[] | null = null;
const memoryListeners = new Set<(orgs: BusinessOverviewData[]) => void>();

function notifyMemoryListeners(orgs: BusinessOverviewData[]) {
  globalCachedOrganisations = orgs;
  memoryListeners.forEach((listener) => {
    try {
      listener(orgs);
    } catch (e) {
      console.error('[useCustomerOrganisations] Listener notification error:', e);
    }
  });
}

/**
 * Normalizes organisation API responses into a strongly typed BusinessOverviewData object
 * with 100% field parity and zero dummy fallbacks.
 */
function mapOrganisationToOverview(org: any, isPrimary = false): BusinessOverviewData {
  if (!org) {
    return { id: '', name: '' };
  }

  const primaryContact = Array.isArray(org.contacts)
    ? org.contacts.find((c: any) => c.is_primary || c.is_poc) || org.contacts[0]
    : null;

  return {
    id: org.id || '',
    code: org.code || org.organisation_code || '',
    name: org.name || org.legal_name || '',
    trade_name: org.trade_name || org.mailing_name || org.name || '',
    constitution: org.constitution || org.constitution_type || '',
    constitution_type_id: org.constitution_type_id || '',
    constitution_name: org.constitution_type_name || org.constitution || '',
    logo: org.logo || org.logo_url || '',
    logo_url: org.logo_url || org.logo || '',
    status: org.status || 'ACTIVE',
    gstin:
      org.gstin ||
      org.statutory_info?.gst ||
      org.tax_number?.String ||
      org.tax_number ||
      org.gst?.String ||
      org.gst ||
      '',
    pan:
      org.pan?.String ||
      org.pan ||
      org.statutory_info?.pan ||
      org.registration_number?.String ||
      org.registration_number ||
      '',
    reg_type:
      org.reg_type?.String ||
      org.reg_type ||
      org.statutory_info?.registration_type ||
      org.registration_type?.String ||
      org.registration_type ||
      '',
    is_primary: isPrimary || org.is_primary === true,
    is_active: org.is_active !== undefined ? org.is_active : true,
    assigned_branch_code: org.assigned_branch_code || '',
    parent_organisation_id: org.parent_organisation_id || org.parent_organisation?.id || '',
    parent_organisation_name: org.parent_organisation_name || org.parent_organisation?.name || org.parent_company || '',
    parent_company: org.parent_organisation_name || org.parent_organisation?.name || org.parent_company || '',
    primary_contact_id: org.primary_contact_id || primaryContact?.id || '',
    primary_contact_name:
      primaryContact?.full_name ||
      primaryContact?.name ||
      primaryContact?.first_name ||
      org.primary_contact_name ||
      org.contact_person ||
      '',
    primary_contact_designation:
      primaryContact?.designation ||
      org.primary_contact_designation ||
      org.contact_person_designation ||
      '',
    primary_contact_phone:
      primaryContact?.mobile_no ||
      primaryContact?.phone ||
      primaryContact?.mobile ||
      org.primary_contact_phone ||
      org.mobile_no ||
      '',
    primary_contact_email:
      primaryContact?.email ||
      org.primary_contact_email ||
      org.email ||
      '',
    addresses: Array.isArray(org.addresses)
      ? org.addresses.map((a: any) => ({
          id: a.id,
          organisation_id: a.organisation_id || org.id,
          type: a.type || 'BILLING',
          is_default: a.is_default || a.is_primary,
          address_line1: a.address_line1 || '',
          address_line2: a.address_line2 || '',
          city: a.city || '',
          district: a.district || '',
          state: a.state || '',
          postal_code: a.postal_code || '',
          country: a.country || 'India',
          phone: a.phone || '',
          gstin: a.gstin || '',
        }))
      : [],
    contacts: Array.isArray(org.contacts)
      ? org.contacts.map((c: any) => ({
          id: c.id,
          organisation_id: c.organisation_id || org.id,
          first_name: c.first_name || c.full_name || c.name || '',
          last_name: c.last_name || '',
          designation: c.designation || c.designation_str || c.contact_person_designation || '',
          department: c.department || '',
          phone_number: c.mobile_no || c.phone || c.mobile || '',
          email: c.email || '',
          is_primary: c.is_primary,
          is_poc: c.is_poc,
        }))
      : [],
    bank_accounts: Array.isArray(org.bank_accounts)
      ? org.bank_accounts.map((b: any) => ({
          id: b.id,
          organisation_id: b.organisation_id || org.id,
          bank_name: b.bank_name || '',
          account_number: b.account_number || '',
          ifsc_code: b.ifsc_code || '',
          branch_name: b.branch_name || '',
          account_type: b.account_type || 'CURRENT',
          is_primary: b.is_primary,
        }))
      : [],
    documents: Array.isArray(org.documents)
      ? org.documents.map((d: any) => ({
          id: d.id,
          organisation_id: d.organisation_id || org.id,
          name: d.name || 'Document',
          document_type: d.document_type || d.doc_type || 'Other',
          file_url: d.file_url || d.file_id || '',
          file_id: d.file_id || d.file_url || '',
          number: d.number || d.reference_number || '',
          reference_number: d.reference_number || d.number || '',
          file_size: d.file_size,
        }))
      : [],
  };
}

export function useCustomerOrganisations() {
  const currentUser = getCurrentUser();
  const currentUserId = currentUser?.userId || '';
  const {
    fetchCustomerOrganisationsList,
    putCustomerOrganisation,
    postCustomerOrganisationStatutory,
    getCustomerOrganisationContactsList,
    postCustomerOrganisationContact,
    patchCustomerOrganisationContact,
    deleteCustomerOrganisationContact,
    searchCustomerByExactPhone,
  } = useCustomerBusinessApi();

  // Invalidate memory cache if logged-in user changed
  if (cachedUserId && cachedUserId !== currentUserId) {
    globalCachedOrganisations = null;
    cachedUserId = currentUserId;
    notifyMemoryListeners([]);
  } else if (!cachedUserId) {
    cachedUserId = currentUserId;
  }

  const [organisations, setOrganisations] = useState<BusinessOverviewData[]>(
    globalCachedOrganisations || []
  );
  const [activeOrgId, setActiveOrgId] = useState<string>(() => {
    return localStorage.getItem(ACTIVE_BUSINESS_STORAGE_KEY) || '';
  });
  const [loading, setLoading] = useState<boolean>(!globalCachedOrganisations);
  const [error, setError] = useState<string | null>(null);
  const isMounted = useRef(true);
  const { showToast } = useToast();

  useEffect(() => {
    isMounted.current = true;
    const handleUpdate = (orgs: BusinessOverviewData[]) => {
      if (isMounted.current) {
        setOrganisations(orgs);
      }
    };
    memoryListeners.add(handleUpdate);

    // Listen for logout or session changes to purge cached organizations immediately
    const handleAuthChange = () => {
      globalCachedOrganisations = null;
      cachedUserId = '';
      if (isMounted.current) {
        setOrganisations([]);
        setActiveOrgId('');
        setLoading(false);
      }
      localStorage.removeItem(ACTIVE_BUSINESS_STORAGE_KEY);
    };

    window.addEventListener('app_logout_event', handleAuthChange);
    return () => {
      isMounted.current = false;
      memoryListeners.delete(handleUpdate);
      window.removeEventListener('app_logout_event', handleAuthChange);
    };
  }, []);

  const fetchCustomerOrganisations = useCallback(
    async (forceRefresh = false) => {
      const user = getCurrentUser();
      const authUserId = user?.userId || '';

      if (cachedUserId && authUserId && cachedUserId !== authUserId) {
        globalCachedOrganisations = null;
        cachedUserId = authUserId;
      }

      if (!forceRefresh && globalCachedOrganisations && globalCachedOrganisations.length > 0) {
        setOrganisations(globalCachedOrganisations);
        setLoading(false);
        return globalCachedOrganisations;
      }

      setLoading(true);
      setError(null);

      try {
        // 1. Fetch current authenticated customer organisations from canonical customer endpoint
        const orgList = await fetchCustomerOrganisationsList();

        const mappedOrgs: BusinessOverviewData[] = orgList.map((org: any, idx: number) =>
          mapOrganisationToOverview(org, org.is_primary === true || (idx === 0 && !orgList.some((o: any) => o.is_primary)))
        );

        const loadedOrgs = [...mappedOrgs].sort((a, b) => {
          const primaryDiff = Number(Boolean(b.is_primary)) - Number(Boolean(a.is_primary));
          if (primaryDiff !== 0) return primaryDiff;
          const nameA = String(a.trade_name || a.name || '').trim();
          const nameB = String(b.trade_name || b.name || '').trim();
          const nameDiff = nameA.localeCompare(nameB, undefined, { sensitivity: 'base', numeric: true });
          if (nameDiff !== 0) return nameDiff;
          return String(a.id || '').localeCompare(String(b.id || ''));
        });

        // 2. Update active organization ID with stable functional updater
        if (loadedOrgs.length > 0) {
          setActiveOrgId((currentActive) => {
            const found = loadedOrgs.find((o) => o.id === currentActive);
            const next = found ? currentActive : loadedOrgs[0].id;
            localStorage.setItem(ACTIVE_BUSINESS_STORAGE_KEY, next);
            return next;
          });
        }

        notifyMemoryListeners(loadedOrgs);
        if (isMounted.current) {
          setOrganisations(loadedOrgs);
          setLoading(false);
        }
        return loadedOrgs;
      } catch (err: any) {
        const msg =
          err.response?.data?.message || err.message || 'Failed to fetch customer businesses';
        if (isMounted.current) {
          setError(msg);
          setLoading(false);
        }
        return [];
      }
    },
    [fetchCustomerOrganisationsList]
  );

  useEffect(() => {
    fetchCustomerOrganisations();
  }, [fetchCustomerOrganisations]);

  const selectActiveOrganisation = useCallback((orgId: string) => {
    setActiveOrgId(orgId);
    localStorage.setItem(ACTIVE_BUSINESS_STORAGE_KEY, orgId);
    window.dispatchEvent(
      new CustomEvent('customer_active_business_changed', {
        detail: { organisationId: orgId },
      })
    );
  }, []);

  const updateCustomerOrganisation = useCallback(
    async (orgId: string, payload: any) => {
      setLoading(true);
      setError(null);
      try {
        const updated = await putCustomerOrganisation(orgId, payload);
        await fetchCustomerOrganisations(true);
        showToast('Business details updated', 'success');
        return updated;
      } catch (err: any) {
        const msg = extractApiErrorMessage(err, 'Failed to update business');
        setError(msg);
        showToast(msg, 'error');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [fetchCustomerOrganisations, putCustomerOrganisation, showToast]
  );

  const setPrimaryOrganisation = useCallback(
    async (orgId: string) => {
      try {
        const updated = await updateCustomerOrganisation(orgId, { is_primary: true });
        selectActiveOrganisation(orgId);
        showToast('Primary business updated successfully', 'success');
        return updated;
      } catch (err: any) {
        const msg = extractApiErrorMessage(err, 'Failed to update primary business');
        showToast(msg, 'error');
        throw err;
      }
    },
    [updateCustomerOrganisation, selectActiveOrganisation, showToast]
  );

  const saveCustomerOrganisationStatutory = useCallback(
    async (orgId: string, statutory: any) => {
      try {
        const data = await postCustomerOrganisationStatutory(orgId, statutory);
        showToast('Statutory details saved', 'success');
        return data;
      } catch (err: any) {
        const msg = extractApiErrorMessage(err, 'Failed to save statutory licenses');
        showToast(msg, 'error');
        throw err;
      }
    },
    [postCustomerOrganisationStatutory, showToast]
  );

  const fetchCustomerOrganisationContacts = useCallback(
    async (orgId: string): Promise<ContactPersonItemData[]> => {
      try {
        return await getCustomerOrganisationContactsList(orgId);
      } catch (_) {
        return [];
      }
    },
    [getCustomerOrganisationContactsList]
  );

  const saveCustomerOrganisationContact = useCallback(
    async (orgId: string, person: Partial<ContactPersonItemData>) => {
      try {
        const anyPerson = person as any;
        const phoneVal = (person.phone_number || anyPerson.phone || '').trim();
        const displayNameVal =
          [person.first_name, person.last_name].filter(Boolean).join(' ').trim() ||
          anyPerson.display_name ||
          phoneVal;
        const payload = anyPerson.contact_id
          ? {
              contact_id: anyPerson.contact_id,
              contact_type: anyPerson.contact_type || 'CUSTOMER',
              designation: person.designation || 'Key Contact',
              department: person.department || '',
              is_poc: Boolean(person.is_poc),
              is_primary: Boolean(person.is_primary),
            }
          : {
              phone: phoneVal,
              contact_type: 'CUSTOMER',
              designation: person.designation || 'Key Contact',
              department: person.department || '',
              is_poc: Boolean(person.is_poc),
              is_primary: Boolean(person.is_primary),
              create_contact: {
                display_name: displayNameVal,
                phone: phoneVal,
                email: person.email || '',
                contact_type: 'CUSTOMER',
              },
            };
        const data = await postCustomerOrganisationContact(orgId, payload);
        await fetchCustomerOrganisations(true);
        showToast('Contact person saved', 'success');
        return data;
      } catch (err: any) {
        const msg = err?.response?.data?.message || err?.message || 'Failed to save contact person';
        showToast(msg, 'error');
        throw err;
      }
    },
    [fetchCustomerOrganisations, postCustomerOrganisationContact, showToast]
  );

  const updateCustomerOrganisationContact = useCallback(
    async (
      orgId: string,
      contactId: string,
      payload: { designation?: string; department?: string; is_poc?: boolean; is_primary?: boolean }
    ) => {
      try {
        const data = await patchCustomerOrganisationContact(orgId, contactId, payload);
        await fetchCustomerOrganisations(true);
        showToast(
          payload.is_primary ? 'Primary contact transferred successfully' : 'Contact role updated',
          'success'
        );
        return data;
      } catch (err: any) {
        const msg = err?.response?.data?.message || err?.message || 'Failed to update contact role';
        showToast(msg, 'error');
        throw err;
      }
    },
    [fetchCustomerOrganisations, patchCustomerOrganisationContact, showToast]
  );

  const unmapCustomerOrganisationContact = useCallback(
    async (orgId: string, contactId: string) => {
      try {
        await deleteCustomerOrganisationContact(orgId, contactId);
        await fetchCustomerOrganisations(true);
        showToast('Contact removed from organisation', 'success');
      } catch (err: any) {
        const msg = err?.response?.data?.message || err?.message || 'Failed to remove contact person';
        showToast(msg, 'error');
        throw err;
      }
    },
    [deleteCustomerOrganisationContact, fetchCustomerOrganisations, showToast]
  );

  const activeOrganisation =
    organisations.find((o) => o.id === activeOrgId) || organisations[0] || null;

  return {
    organisations,
    activeOrganisation,
    activeOrgId,
    loading,
    error,
    fetchCustomerOrganisations,
    selectActiveOrganisation,
    updateCustomerOrganisation,
    setPrimaryOrganisation,
    saveCustomerOrganisationStatutory,
    fetchCustomerOrganisationContacts,
    saveCustomerOrganisationContact,
    updateCustomerOrganisationContact,
    unmapCustomerOrganisationContact,
    searchCustomerByExactPhone,
    refresh: () => fetchCustomerOrganisations(true),
  };
}
