import { useEffect, useState } from 'react';
import type { SelectOption } from '@geeksman/core-ui';
import { fetchTenantUsers } from '../../api/tenantUsers';
import { ticketingClient } from '../../api/ticketingClient';
import { fetchQueryTypes } from '../../api/queryTypes';
import { fetchSupportLevels } from '../../api/supportLevels';
import {
  fetchOrganisations,
  fetchSalesOrders,
  fetchSubscriptionsList,
  fetchQuotations,
  type OrganisationOption,
  type BrandResolverFunction,
} from '../../api/contactsAndBrands';
import type { TicketingTeam, QueryType, BrandOption, SupportLevel } from '../../types/ticket';
import type { TenantUser } from '../../types/user';

export function useTicketFormMasterData(
  brandResolver: BrandResolverFunction,
  selectedOrgId: string,
  referenceType: string
) {
  const [queryTypes, setQueryTypes] = useState<QueryType[]>([]);
  const [queryTypesLoading, setQueryTypesLoading] = useState(true);
  const [supportLevels, setSupportLevels] = useState<SupportLevel[]>([]);
  const [organisations, setOrganisations] = useState<OrganisationOption[]>([]);
  const [availableBrands, setAvailableBrands] = useState<BrandOption[]>([]);
  const [brandsLoading, setBrandsLoading] = useState(true);
  const [users, setUsers] = useState<TenantUser[]>([]);
  const [teams, setTeams] = useState<TicketingTeam[]>([]);

  const [referenceLoading, setReferenceLoading] = useState(false);
  const [salesOrderOptions, setSalesOrderOptions] = useState<SelectOption[]>([]);
  const [allSubscriptionOptions, setAllSubscriptionOptions] = useState<SelectOption[]>([]);
  const [quotationOptions, setQuotationOptions] = useState<SelectOption[]>([]);

  useEffect(() => {
    const loadMasterData = async () => {
      setQueryTypesLoading(true);
      try {
        const [types, lvls] = await Promise.all([fetchQueryTypes(), fetchSupportLevels()]);
        setQueryTypes(types);
        setSupportLevels(lvls);
      } catch (err) {
        console.error('Failed to load query types or support levels', err);
      } finally {
        setQueryTypesLoading(false);
      }
    };
    loadMasterData();
  }, []);

  useEffect(() => {
    const loadBrands = async () => {
      setBrandsLoading(true);
      try {
        const brands = await brandResolver.getBrands();
        setAvailableBrands(brands);
      } catch (err) {
        console.error('Failed to load brands', err);
      } finally {
        setBrandsLoading(false);
      }
    };
    loadBrands();
  }, [brandResolver]);

  useEffect(() => {
    fetchOrganisations().then(setOrganisations);
  }, []);

  useEffect(() => {
    const loadUsersAndTeams = async () => {
      try {
        const [usrRes, tmRes] = await Promise.all([
          fetchTenantUsers(),
          ticketingClient.get('/teams').catch(() => ({ data: { data: [] } })),
        ]);
        setUsers(usrRes);
        setTeams(tmRes.data?.data || []);
      } catch (err) {
        console.error('Failed to load users or teams', err);
      }
    };
    loadUsersAndTeams();
  }, []);

  useEffect(() => {
    if (!selectedOrgId || referenceType === 'general') {
      setSalesOrderOptions([]);
      setAllSubscriptionOptions([]);
      setQuotationOptions([]);
      return;
    }

    const loadReferenceOptions = async () => {
      setReferenceLoading(true);
      try {
        if (referenceType === 'sales_order') {
          const orders = await fetchSalesOrders(selectedOrgId);
          setSalesOrderOptions(orders.map((o) => ({ value: o.value, label: o.label })));
        } else if (referenceType === 'subscription') {
          const subs = await fetchSubscriptionsList(selectedOrgId);
          setAllSubscriptionOptions(subs.map((s) => ({ value: s.value, label: s.label })));
        } else if (referenceType === 'quotation') {
          const quotes = await fetchQuotations(selectedOrgId);
          setQuotationOptions(quotes.map((q) => ({ value: q.value, label: q.label })));
        }
      } catch (err) {
        console.error('Failed to load reference options', err);
      } finally {
        setReferenceLoading(false);
      }
    };
    loadReferenceOptions();
  }, [selectedOrgId, referenceType]);

  return {
    queryTypes,
    queryTypesLoading,
    supportLevels,
    organisations,
    setOrganisations,
    availableBrands,
    brandsLoading,
    users,
    teams,
    referenceLoading,
    salesOrderOptions,
    setSalesOrderOptions,
    allSubscriptionOptions,
    setAllSubscriptionOptions,
    quotationOptions,
    setQuotationOptions,
  };
}
