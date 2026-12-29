import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useOrganisationList } from '../../hooks/useOrganisationList';
import { OrganisationListDesktop } from './OrganisationList.desktop';
import { OrganisationListMobile } from './OrganisationList.mobile';
import { useOrganisationListSubTabs } from './useOrganisationListSubTabs';
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation, useSearchParams, useParams } from 'react-router-dom';
import { useToast, useMediaQuery, useRefreshOnVisible, STATES_MAP, useBranch, updateTabTitle } from '@geeksman/core-ui';
import { useOrganisations } from '../../hooks/useOrganisations';
import { usePicklistMaster } from '../../hooks/usePicklistMaster';

export type { OrganisationListProps } from './OrganisationList.types';

export const OrganisationList: React.FC = () => {
  const sub = useOrganisationListSubTabs();
  const navigate = useNavigate();
  const location = useLocation();
  const { id: routeOrgId } = useParams<{ id?: string }>();
  const { showToast } = useToast();
  const { activeBranch, availableBranches, isMultiBranch } = useBranch();

  const [searchParams, setSearchParams] = useSearchParams();
  const urlTab = searchParams.get('defaultTab') || searchParams.get('tab');
  const [selectedOrg, setSelectedOrg] = useState<Organisation | null>(null);
  const [activeTab, setActiveTab] = useState<string>((urlTab === 'details' ? 'summary' : urlTab) || 'summary');
  const [routeOrgLoading, setRouteOrgLoading] = useState<boolean>(!!routeOrgId);

  const {
    fetchOrganisations: fetchOrgList,
    getOrganisation,
    createOrganisation,
    updateOrganisation,
    deleteOrganisation,
    fetchOrganisationContacts,
    fetchOrganisationChildren,
    fetchSubscriptions,
    fetchSalesOrders: fetchSalesOrdersApi,
    fetchSalesInvoices: fetchSalesInvoicesApi,
    fetchSalesChallans: fetchSalesChallansApi,
    fetchAccountingMappings,
    fetchAccountingJournalLines,
    fetchAccountingLedgerStatement,
  } = useOrganisations();

  const {
    fetchPicklist,
    validateCode: validateMasterCode,
    createItem: createMasterItem,
  } = usePicklistMaster();

  useEffect(() => {
    const rawTab = searchParams.get('defaultTab') || searchParams.get('tab');
    if (rawTab) {
      setActiveTab(rawTab === 'details' ? 'summary' : rawTab);
    }
  }, [searchParams]);

  useEffect(() => {
    if (routeOrgId) {
      setRouteOrgLoading(true);
      getOrganisation(routeOrgId)
        .then(orgData => {
          if (orgData) {
            setSelectedOrg(parseOrg(orgData));
            if (orgData.name) {
              updateTabTitle(orgData.name);
            }
          }
        })
        .catch(err => {
          console.error('Failed to load organisation for 360 view:', err);
        })
        .finally(() => {
          setRouteOrgLoading(false);
        });
    } else {
      setSelectedOrg(null);
      setRouteOrgLoading(false);
    }
  }, [routeOrgId]);

  const [organisations, setOrganisations] = useState<Organisation[]>([]);
  const [rootOrganisations, setRootOrganisations] = useState<Organisation[]>([]);
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(false);
  const [deleteOrgModal, setDeleteOrgModal] = useState<{
    isOpen: boolean;
    orgId: string;
    orgName: string;
    orgCode: string;
    contacts: any[];
    loading: boolean;
    submitting: boolean;
  }>({
    isOpen: false,
    orgId: '',
    orgName: '',
    orgCode: '',
    contacts: [],
    loading: false,
    submitting: false,
  });
  const search = searchParams.get('search') || '';
  const setSearch = (val: string) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (val) {
        next.set('search', val);
      } else {
        next.delete('search');
      }
      return next;
    });
  };
  
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({
    basic: true,
    mailing: true,
    statutory: true,
    contact: true
  });

  const [showOrgDrawer, setShowOrgDrawer] = useState(false);
  const [isEditingOrg, setIsEditingOrg] = useState(false);
  const [showContactDrawer, setShowContactDrawer] = useState(false);
  const [showProductDrawer, setShowProductDrawer] = useState(false);
  const [showLicenseDrawer, setShowLicenseDrawer] = useState(false);
  const [showAddressDrawer, setShowAddressDrawer] = useState(false);

  const [masterCreateConfig, setMasterCreateConfig] = useState<any>(null);
  const [masterCodeExists, setMasterCodeExists] = useState(false);
  const [isMasterValidatingCode, setIsMasterValidatingCode] = useState(false);
  const [hasMasterValidatedCode, setHasMasterValidatedCode] = useState(false);

  // --- Organisation Fields ---
  const [code, setCode] = useState('');
  const [autoGenerateCode, setAutoGenerateCode] = useState(true);
  const [name, setName] = useState('');
  const [groups, setGroups] = useState<any[]>([]);
  const [industries, setIndustries] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [types, setTypes] = useState<any[]>([]);
  const [organisationGroupId, setOrganisationGroupId] = useState('');
  const [organisationGroupName, setOrganisationGroupName] = useState('');
  const [parentOrgId, setParentOrgId] = useState('');
  const [parentOrgName, setParentOrgName] = useState('Primary');
  const [asyncOrgsMap, setAsyncOrgsMap] = useState<Record<string, { id: string, name: string, code: string }>>({});
  const [industryId, setIndustryId] = useState('');
  const [industryName, setIndustryName] = useState('');
  const [businessCategoryId, setBusinessCategoryId] = useState('');
  const [businessCategoryName, setBusinessCategoryName] = useState('');
  const [orgCategory, setOrgCategory] = useState('Enterprise');
  const [orgType, setOrgType] = useState('Partner');
  const [constitutionType, setConstitutionType] = useState('Private Limited');
  const [remarks, setRemarks] = useState('');
  const [isActive, setIsActive] = useState(true);
  
  // Mailing Info
  const [mailingName, setMailingName] = useState('');
  const [address, setAddress] = useState('');
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [mobileNo, setMobileNo] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [contactPersonDesignation, setContactPersonDesignation] = useState('');

  // Statutory Info
  const [taxNumber, setTaxNumber] = useState(''); // GST
  const [gstDate, setGstDate] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState(''); // PAN
  const [regType, setRegType] = useState('Regular');
  const [placeOfSupply, setPlaceOfSupply] = useState('Delhi (07)');

  const [submitting, setSubmitting] = useState(false);

  // --- Contact Form States ---
  const [conSalutation, setConSalutation] = useState('Mr.');
  const [conFullName, setConFullName] = useState('');
  const [conParent, setConParent] = useState('Primary');
  const [conPin, setConPin] = useState('');
  const [conAddr, setConAddr] = useState('');
  const [conType, setConType] = useState<'Mobile' | 'Phone' | 'Email'>('Mobile');
  const [conProfession, setConProfession] = useState('Business');
  const [conGroup, setConGroup] = useState('Standard Contact');
  const [conReligion, setConReligion] = useState('None');
  const [conOptOutWA, setConOptOutWA] = useState(false);
  const [conGender, setConGender] = useState('Male');
  const [conMobile, setConMobile] = useState('');
  const [conSecPhone, setConSecPhone] = useState('');
  const [conOffPhone, setConOffPhone] = useState('');
  const [conEmail, setConEmail] = useState('');
  const [conOptOutEmail, setConOptOutEmail] = useState(false);
  const [conSecEmail, setConSecEmail] = useState('');
  const [conOptOutSecEmail, setConOptOutSecEmail] = useState(false);
  const [conDOB, setConDOB] = useState('');
  const [conAnniversary, setConAnniversary] = useState('');
  const [conStatus, setConStatus] = useState<'Active' | 'Inactive'>('Active');
  const [conAssignedTo, setConAssignedTo] = useState('Sales Team');
  const [conAadhar, setConAadhar] = useState('');
  const [conPan, setConPan] = useState('');
  const [conPoints, setConPoints] = useState(0);

  const [conMapDesignation, setConMapDesignation] = useState('Director');
  const [conMapDept, setConMapDept] = useState('Management');
  const [conMapPOC, setConMapPOC] = useState(true);

  // --- Product Subscription Form States ---
  const [prodCustId, setProdCustId] = useState('');
  const [prodCompetitor, setProdCompetitor] = useState('');
  const [prodServiceProvider, setProdServiceProvider] = useState('Self Solutions');
  const [prodAssignedTeam, setProdAssignedTeam] = useState('Alpha Team');
  const [prodBrand, setProdBrand] = useState('MargERP');
  const [prodName, setProdName] = useState('MargERP Silver Edition');
  const [prodGroup, setProdGroup] = useState('Software');
  const [prodQty, setProdQty] = useState(1);
  const [prodActiveQty, setProdActiveQty] = useState(1);
  const [prodActDate, setProdActDate] = useState(new Date().toISOString().split('T')[0]);
  const [prodValidUpto, setProdValidUpto] = useState('');
  const [prodStatus, setProdStatus] = useState<'Active' | 'Inactive' | 'Stop'>('Active');
  const [prodRemark, setProdRemark] = useState('');

  // --- License Form States ---
  const [licType, setLicType] = useState('Standard Key');
  const [licHeading, setLicHeading] = useState('MargERP Silver Activation');
  const [licNumber, setLicNumber] = useState('');
  const [licProduct, setLicProduct] = useState('MargERP Silver Edition');
  const [licValidUpto, setLicValidUpto] = useState('');
  const [licIssueDate, setLicIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [licStatus, setLicStatus] = useState<'Active' | 'Expired' | 'Suspended'>('Active');

  // --- Address Form States ---
  const [addrType, setAddrType] = useState<'Primary' | 'Billing' | 'Shipping'>('Billing');
  const [addrLine, setAddrLine] = useState('');
  const [addrArea, setAddrArea] = useState('');
  const [addrPin, setAddrPin] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrEmail, setAddrEmail] = useState('');

  // Local Accordions states
  const [isBasicEditing, setIsBasicEditing] = useState(false);
  const [isMailingEditing, setIsMailingEditing] = useState(false);
  const [isStatutoryEditing, setIsStatutoryEditing] = useState(false);
  const [tempBasic, setTempBasic] = useState<any>({});
  const [tempMailing, setTempMailing] = useState<any>({});
  const [tempStatutory, setTempStatutory] = useState<any>({});

  // Filter & selections
  const [contactMappingToggle, setContactMappingToggle] = useState<'OrgVsContact' | 'ContactVsOrg'>('OrgVsContact');
  const [contactSearchQuery, setContactSearchQuery] = useState('');
  const [selectedContactDetail, setSelectedContactDetail] = useState<Contact | null>(null);
  const [selectedSubscriptionDetail, setSelectedSubscriptionDetail] = useState<ProductSubscription | null>(null);

  // Sub-entity Maps
  const [contactsMap, setContactsMap] = useState<Record<string, Contact[]>>({});
  const [productsMap, setProductsMap] = useState<Record<string, ProductSubscription[]>>({});
  const [licensesMap, setLicensesMap] = useState<Record<string, License[]>>({});
  const [addressesMap, setAddressesMap] = useState<Record<string, Address[]>>({});
  const [leadsMap, setLeadsMap] = useState<Record<string, Lead[]>>({});
  const [agenciesMap, setAgenciesMap] = useState<Record<string, AgencyRelation[]>>({});
  const [activitiesMap, setActivitiesMap] = useState<Record<string, ActivityLog[]>>({});

  // On-demand fetched data
  const [salesOrders, setSalesOrders] = useState<any[]>([]);
  const [salesInvoices, setSalesInvoices] = useState<any[]>([]);
  const [salesChallans, setSalesChallans] = useState<any[]>([]);
  const [ledgerLines, setLedgerLines] = useState<any[]>([]);
  const [salesOrdersLoading, setSalesOrdersLoading] = useState(false);
  const [salesInvoicesLoading, setSalesInvoicesLoading] = useState(false);
  const [salesChallansLoading, setSalesChallansLoading] = useState(false);
  const [ledgerLoading, setLedgerLoading] = useState(false);

  const fetchSalesOrders = useCallback(async () => {
    if (!selectedOrg) return;
    setSalesOrdersLoading(true);
    try {
      const data = await fetchSalesOrdersApi(selectedOrg.id, { limit: 100 });
      setSalesOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch sales orders:', err);
    } finally {
      setSalesOrdersLoading(false);
    }
  }, [selectedOrg, fetchSalesOrdersApi]);

  const fetchSalesInvoices = useCallback(async () => {
    if (!selectedOrg) return;
    setSalesInvoicesLoading(true);
    try {
      const data = await fetchSalesInvoicesApi(selectedOrg.id, { limit: 100 });
      setSalesInvoices(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch sales invoices:', err);
    } finally {
      setSalesInvoicesLoading(false);
    }
  }, [selectedOrg, fetchSalesInvoicesApi]);

  const fetchSalesChallans = useCallback(async () => {
    if (!selectedOrg) return;
    setSalesChallansLoading(true);
    try {
      const data = await fetchSalesChallansApi(selectedOrg.id, { limit: 100 });
      setSalesChallans(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch sales challans:', err);
    } finally {
      setSalesChallansLoading(false);
    }
  }, [selectedOrg, fetchSalesChallansApi]);

  const fetchLedgerLines = useCallback(async () => {
    if (!selectedOrg) return;
    setLedgerLoading(true);
    try {
      let arAccountCode = '1030';
      try {
        const mappings = await fetchAccountingMappings();
        const arMapping = Array.isArray(mappings) ? mappings.find((m: any) => m.key === 'accounts_receivable') : null;
        if (arMapping && arMapping.value) {
          arAccountCode = arMapping.value;
        }
      } catch (err) {
        console.warn('Failed to fetch COA mappings, falling back to 1030:', err);
      }

      const lines = await fetchAccountingJournalLines({ limit: 1000, account_code: arAccountCode, organisation_id: selectedOrg.id });
      const mappedLines = (Array.isArray(lines) ? lines : []).map((line: any) => ({
        ...line,
        posting_date: line.date,
        voucher_number: line.reference,
        debit_amount: line.amount > 0 ? line.amount : 0,
        credit_amount: line.amount < 0 ? -line.amount : 0,
      }));
      setLedgerLines(mappedLines);
    } catch (err) {
      console.error('Failed to fetch party ledger:', err);
    } finally {
      setLedgerLoading(false);
    }
  }, [selectedOrg, fetchAccountingMappings, fetchAccountingJournalLines]);

  const [stockLedgerEntries, setStockLedgerEntries] = useState<any[]>([]);
  const [stockLedgerLoading, setStockLedgerLoading] = useState(false);
  const [stockLedgerSummary, setStockLedgerSummary] = useState<any>({
    opening_balance_qty: 0,
    total_debit_qty: 0,
    total_credit_qty: 0,
    closing_balance_qty: 0
  });

  const fetchStockLedger = useCallback(async () => {
    if (!selectedOrg) return;
    setStockLedgerLoading(true);
    try {
      const d = await fetchAccountingLedgerStatement({
        ledger_domain: 'STOCK',
        organisation_id: selectedOrg.id,
      });
      if (d) {
        setStockLedgerEntries(Array.isArray(d.entries) ? d.entries : []);
        setStockLedgerSummary({
          opening_balance_qty: d.opening_balance_qty || 0,
          total_debit_qty: d.total_debit_qty || 0,
          total_credit_qty: d.total_credit_qty || 0,
          closing_balance_qty: d.closing_balance_qty || 0
        });
      }
    } catch (err) {
      console.error('Failed to fetch stock ledger for party:', err);
    } finally {
      setStockLedgerLoading(false);
    }
  }, [selectedOrg]);

  useEffect(() => {
    if (!selectedOrg) return;

    if (activeTab === 'sales_orders') {
      fetchSalesOrders();
    }
    if (activeTab === 'sales_challans') {
      fetchSalesChallans();
    }
    if (activeTab === 'sales_invoices') {
      fetchSalesInvoices();
    }
    if (activeTab === 'party_ledger') {
      fetchLedgerLines();
    }
    if (activeTab === 'stock_ledger') {
      fetchStockLedger();
    }
  }, [activeTab, selectedOrg, fetchSalesOrders, fetchSalesChallans, fetchSalesInvoices, fetchLedgerLines, fetchStockLedger]);

  // Fetch enriched contacts (with designation & department from junction table) whenever an org is selected
  useEffect(() => {
    if (!selectedOrg) return;
    fetchOrganisationContacts(selectedOrg.id)
      .then(rawList => {
        const list = Array.isArray(rawList) ? rawList : [];
        const seenIds = new Set<string>();
        const uniqueList = rawList.filter((c: any) => {
          const cid = c?.id || c?.contact_id;
          if (!cid || seenIds.has(cid)) return false;
          seenIds.add(cid);
          return true;
        });
        const enriched = uniqueList.map((c: any) => ({
          id: c.id,
          orgId: selectedOrg.id,
          salutation: c.salutation || '',
          fullName: c.display_name || ((c.first_name || '') + ' ' + (c.last_name || '')).trim() || '',
          parentContact: '',
          pinCode: '',
          address: '',
          contactType: 'Mobile' as const,
          profession: c.profession || '',
          contactGroup: '',
          religion: c.religion || '',
          optOutWA: false,
          gender: c.gender || '',
          mobileNo: c.mobile || c.phone || '',
          secondaryPhone: '',
          officePhone: '',
          primaryEmail: c.email || '',
          optOutEmail: false,
          secondaryEmail: '',
          optOutSecEmail: false,
          dob: c.date_of_birth || '',
          anniversary: c.anniversary || '',
          status: (c.status === 'ACTIVE' || c.status === 'Active' ? 'Active' : 'Inactive') as 'Active' | 'Inactive',
          statusDate: '',
          createdBy: c.created_by || '',
          assignedTo: '',
          aadharNo: '',
          panNo: '',
          pointBalance: 0,
          designation: c.designation || c.contact_person_designation || '',
          department: c.department || '',
          pointOfContact: c.is_poc || c.is_primary || false,
        }));
        setContactsMap(prev => ({ ...prev, [selectedOrg.id]: enriched }));
      })
      .catch(() => {/* silently fall back to whatever is in contactsMap already */});
  }, [selectedOrg?.id]);

  // Fetch child organisations whenever an org is selected
  const [childrenMap, setChildrenMap] = useState<Record<string, any[]>>({});
  const [loadingChildren, setLoadingChildren] = useState<boolean>(false);

  useEffect(() => {
    if (!selectedOrg?.id) return;
    setLoadingChildren(true);
    fetchOrganisationChildren(selectedOrg.id)
      .then(rawList => {
        const list = Array.isArray(rawList) ? rawList : [];
        const seenIds = new Set<string>();
        const uniqueChildren = rawList
          .filter((child: any) => {
            if (!child?.id || seenIds.has(child.id)) return false;
            seenIds.add(child.id);
            return true;
          })
          .map(parseOrg);
        setChildrenMap(prev => ({ ...prev, [selectedOrg.id]: uniqueChildren }));
      })
      .catch(err => {
        console.error('Failed to fetch child organisations:', err);
        setChildrenMap(prev => ({ ...prev, [selectedOrg.id]: [] }));
      })
      .finally(() => {
        setLoadingChildren(false);
      });
  }, [selectedOrg?.id]);

  const handleSetColumnFilters = (filters: Record<string, string>) => {
    setColumnFilters(filters);
    setCurrentPage(1);
  };

  const handleSetSortConfig = (sort: { key: string; direction: 'asc' | 'desc' } | null) => {
    setSortConfig(sort);
    setCurrentPage(1);
  };

  const fetchRootOrganisations = useCallback(async () => {
    try {
      const res = await fetchOrgList({ is_root: true, limit: 10 });
      const data = res?.data || [];
      setRootOrganisations(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch root organisations:', err);
    }
  }, [fetchOrgList]);

  const fetchPicklists = useCallback(async () => {
    try {
      const [gRes, iRes, cRes, tRes] = await Promise.all([
        fetchPicklist('organisation-groups'),
        fetchPicklist('industries'),
        fetchPicklist('organisation-categories'),
        fetchPicklist('organisation-types')
      ]);
      setGroups(Array.isArray(gRes) ? gRes : []);
      setIndustries(Array.isArray(iRes) ? iRes : []);
      setCategories(Array.isArray(cRes) ? cRes : []);
      setTypes(Array.isArray(tRes) ? tRes : []);
    } catch (err) {
      console.error('Failed to load picklists in OrganisationList:', err);
    }
  }, [fetchPicklist]);

  useEffect(() => {
    fetchRootOrganisations();
    fetchPicklists();
  }, [fetchRootOrganisations, fetchPicklists]);

  useEffect(() => {
    if (!masterCreateConfig?.isOpen || !masterCreateConfig.code) {
      setMasterCodeExists(false);
      setIsMasterValidatingCode(false);
      setHasMasterValidatedCode(false);
      return;
    }

    setIsMasterValidatingCode(true);
    setHasMasterValidatedCode(false);

    let dbType = 'organisation_group';
    const endpoint = masterCreateConfig.type;
    if (endpoint.includes('organisation-groups')) dbType = 'organisation_group';
    else if (endpoint.includes('industries')) dbType = 'industry';
    else if (endpoint.includes('organisation-categories')) dbType = 'organisation_category';
    else if (endpoint.includes('organisation-types')) dbType = 'organisation_type';

    const checkCode = async () => {
      try {
        const exists = await validateMasterCode(dbType, masterCreateConfig.code);
        setMasterCodeExists(exists);
        setHasMasterValidatedCode(true);
      } catch (err) {
        console.error(err);
      } finally {
        setIsMasterValidatingCode(false);
      }
    };

    const timer = setTimeout(checkCode, 500);
    return () => clearTimeout(timer);
  }, [masterCreateConfig?.code, masterCreateConfig?.isOpen, masterCreateConfig?.type, validateMasterCode]);

  const handleCreateMaster = async (type: string, payload: any) => {
    try {
      const created = await createMasterItem(type, payload);
      if (created) {
        await fetchPicklists();
        return created.id || created.ID;
      }
    } catch (err) {
      console.error(err);
      showToast(`Failed to create ${payload.name}`, 'error');
    }
    return null;
  };

  const triggerCreateMaster = (type: string, label: string, onSuccess: (newId: string) => void) => {
    setMasterCreateConfig({
      isOpen: true,
      type,
      label,
      code: '',
      auto_generate_code: true,
      name: '',
      description: '',
      sort_order: 1,
      status: 'ACTIVE',
      onSuccess
    });
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const params: Record<string, any> = {
        page: currentPage,
        limit: pageSize,
        search: search || undefined
      };

      if (sortConfig?.key) {
        params.sort = sortConfig.direction === 'desc' ? `-${sortConfig.key}` : sortConfig.key;
      }

      if (columnFilters.name) {
        params.name = columnFilters.name;
      }
      if (columnFilters.primary_contact_name) {
        params.primary_contact_name = columnFilters.primary_contact_name;
      }
      if (columnFilters.primary_contact_phone) {
        params.primary_contact_phone = columnFilters.primary_contact_phone;
      }
      if (columnFilters.registration_number) {
        params.registration_number = columnFilters.registration_number;
        params.pan = columnFilters.registration_number;
      }
      if (columnFilters.tax_number) {
        params.tax_number = columnFilters.tax_number;
        params.gst_number = columnFilters.tax_number;
      }
      if (columnFilters.status !== undefined && columnFilters.status !== '') {
        params.is_active = columnFilters.status;
      }
      if (columnFilters.business_code) {
        params.business_code = columnFilters.business_code;
      }

      const res = await fetchOrgList(params);
      const data = res?.data || [];
      
      const parsedData = data.map((o: any) => ({
        ...o,
        business_code: o.business_code || 'HQ',
        is_shared: o.is_shared !== undefined ? !!o.is_shared : true,
        internal_code: o.internal_code || 'INT-' + o.code,
        organisation_group_name: o.organisation_group_name || 'N/A',
        parent_organisation_name: o.parent_organisation_name || 'Primary',
        industry_name: o.industry_name || 'N/A',
        business_category_name: o.business_category_name || 'N/A',
        organisation_category: Array.isArray(o.organisation_categories) && o.organisation_categories.length > 0 ? o.organisation_categories.join(', ') : (o.organisation_category || 'N/A'),
        organisation_type: o.organisation_type || 'N/A',
        constitution_type: o.constitution_type || 'N/A',
        remarks: o.remarks || 'N/A',
        created_by: o.created_by || 'N/A',
        created_at: o.created_at || new Date().toISOString(),
        updated_at: o.updated_at || new Date().toISOString(),
        
        // Mailing details
        mailing_name: o.mailing_name || o.name,
        contact_person: o.primary_contact_name || o.contact_person || 'N/A',
        contact_person_designation: o.primary_contact_designation || o.contact_person_designation || 'N/A',

        // Statutory
        gst_date: o.gst_date || 'N/A',
        registration_type: (o.reg_type || o.registration_type || o.statutory_info?.registration_type) && (o.reg_type || o.registration_type || o.statutory_info?.registration_type) !== 'N/A' ? (o.reg_type || o.registration_type || o.statutory_info?.registration_type) : 'Unregistered',
        reg_type: (o.reg_type || o.registration_type || o.statutory_info?.registration_type) && (o.reg_type || o.registration_type || o.statutory_info?.registration_type) !== 'N/A' ? (o.reg_type || o.registration_type || o.statutory_info?.registration_type) : 'Unregistered',
        place_of_supply: o.place_of_supply || 'N/A',
      }));

      setOrganisations(parsedData);
      setTotalItems(
        res?.total ??
        res?.pagination?.total_results ??
        res?.raw?.pagination_data?.total_results ??
        res?.data?.pagination_data?.total_results ??
        res?.data?.pagination?.total_results ??
        parsedData.length
      );
      
      if (selectedOrg) {
        const updated = parsedData.find((org: any) => org.id === selectedOrg.id);
        if (updated) setSelectedOrg(updated);
      }
    } catch (err) {
      showToast('Failed to fetch organisations', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentPage, pageSize, search, columnFilters, sortConfig]);

  const parseOrg = (o: any) => ({
    ...o,
    business_code: o.business_code || 'HQ',
    is_shared: o.is_shared !== undefined ? !!o.is_shared : true,
    internal_code: o.internal_code || 'INT-' + o.code,
    organisation_group_name: o.organisation_group_name || 'N/A',
    parent_organisation_name: o.parent_organisation_name || 'Primary',
    industry_name: o.industry_name || 'N/A',
    business_category_name: o.business_category_name || 'N/A',
    organisation_category: Array.isArray(o.organisation_categories) && o.organisation_categories.length > 0 ? o.organisation_categories.join(', ') : (o.organisation_category || 'N/A'),
    organisation_type: o.organisation_type || 'N/A',
    constitution_type: o.constitution_type || 'N/A',
    remarks: o.remarks || 'N/A',
    created_by: o.created_by || 'N/A',
    created_at: o.created_at || 'N/A',
    updated_at: o.updated_at || 'N/A',
    
    // Mailing Info
    mailing_name: o.mailing_name || o.name || 'N/A',
    contact_person: o.contact_person || 'N/A',
    contact_person_designation: o.contact_person_designation || 'N/A',

    // Statutory Info
    gst_date: o.gst_date || 'N/A',
    registration_type: (o.reg_type || o.registration_type || o.statutory_info?.registration_type) && (o.reg_type || o.registration_type || o.statutory_info?.registration_type) !== 'N/A' ? (o.reg_type || o.registration_type || o.statutory_info?.registration_type) : 'Unregistered',
    reg_type: (o.reg_type || o.registration_type || o.statutory_info?.registration_type) && (o.reg_type || o.registration_type || o.statutory_info?.registration_type) !== 'N/A' ? (o.reg_type || o.registration_type || o.statutory_info?.registration_type) : 'Unregistered',
    place_of_supply: o.place_of_supply || 'N/A',
  });

  useEffect(() => {
    const handleUrlSelect = async () => {
      const queryParams = new URLSearchParams(window.location.hash.split('?')[1] || location.search || '');
      const orgId = queryParams.get('organisationId') || queryParams.get('id') || queryParams.get('customerId');
      if (!orgId) return;

      // 1. Try to find in already loaded list
      const match = organisations.find(o => String(o.id) === String(orgId));
      if (match) {
        setSelectedOrg(match);
        return;
      }

      // 2. Otherwise, fetch this specific organisation from the API
      try {
        const rawOrg = await getOrganisation(orgId);
        if (rawOrg) {
          const parsed = parseOrg(rawOrg);
          setSelectedOrg(parsed);
          // Prepend it to the local list so it is included in lists/dropdowns
          setOrganisations(prev => {
            if (prev.some(o => o.id === parsed.id)) return prev;
            return [parsed, ...prev];
          });
        }
      } catch (err) {
        console.error('Failed to fetch specific organisation from URL:', err);
      }
    };

    handleUrlSelect();
  }, [organisations.length, location.search, location.hash]);

  // Reset organisation form states to defaults when opening new drawer
  useEffect(() => {
    if (showOrgDrawer && !isEditingOrg) {
      setCode('');
      setAutoGenerateCode(true);
      setName('');
      setOrganisationGroupId('');
      setOrganisationGroupName('');
      setParentOrgId('');
      setParentOrgName('Primary');
      setIndustryId('');
      setIndustryName('');
      setBusinessCategoryId('');
      setBusinessCategoryName('');
      setOrgCategory('Enterprise Account');
      setOrgType('Solution Partner');
      setConstitutionType('Private Limited');
      setRemarks('');
      setIsActive(true);
      setMailingName('');
      setAddress('');
      setState('');
      setDistrict('');
      setCity('');
      setPinCode('');
      setMobileNo('');
      setEmail('');
      setWebsite('');
      setContactPerson('');
      setContactPersonDesignation('');
      setTaxNumber('');
      setGstDate('');
      setRegistrationNumber('');
      setRegType('Regular');
      setPlaceOfSupply('Delhi (07)');
    }
  }, [showOrgDrawer, isEditingOrg]);

  // Seed default relations
  useEffect(() => {
    if (organisations.length > 0) {
      const newContacts: Record<string, Contact[]> = { ...contactsMap };
      const newProducts: Record<string, ProductSubscription[]> = { ...productsMap };
      const newLicenses: Record<string, License[]> = { ...licensesMap };
      const newAddresses: Record<string, Address[]> = { ...addressesMap };
      const newLeads: Record<string, Lead[]> = { ...leadsMap };
      const newAgencies: Record<string, AgencyRelation[]> = { ...agenciesMap };
      const newActivities: Record<string, ActivityLog[]> = { ...activitiesMap };

      organisations.forEach(org => {
        if (org.contacts && org.contacts.length > 0) {
          const mapped = org.contacts.map((c: any) => ({
            id: c.id,
            orgId: org.id,
            salutation: c.salutation || '',
            fullName: c.display_name || ((c.first_name || '') + ' ' + (c.last_name || '')).trim() || '',
            parentContact: c.parent_contact || '',
            pinCode: c.pin_code || '',
            address: c.address || '',
            contactType: c.contact_type || 'Mobile',
            profession: c.profession || '',
            contactGroup: c.contact_group || '',
            religion: c.religion || '',
            optOutWA: c.opt_out_wa || false,
            gender: c.gender || '',
            mobileNo: c.mobile || c.phone || '',
            secondaryPhone: c.secondary_phone || '',
            officePhone: c.office_phone || '',
            primaryEmail: c.email || '',
            optOutEmail: c.opt_out_email || false,
            secondaryEmail: c.secondary_email || '',
            optOutSecEmail: c.opt_out_sec_email || false,
            designation: c.contact_person_designation || c.designation_str || c.designation || '',
            pointOfContact: c.is_primary || false,
            dob: c.date_of_birth || '',
            anniversary: c.anniversary || '',
            status: (c.status === 'ACTIVE' || c.status === 'Active' ? 'Active' : 'Inactive') as 'Active' | 'Inactive',
            statusDate: c.status_date || '',
            createdBy: c.created_by || '',
            assignedTo: c.assigned_to || '',
            aadharNo: c.aadhar_no || '',
            panNo: c.pan_no || '',
            pointBalance: c.point_balance || 0,
            department: c.department || ''
          }));
          // Deduplicate contacts to avoid duplicate React keys warning
          const uniqueContacts: Contact[] = [];
          const seenIds = new Set<string>();
          mapped.forEach((ct: any) => {
            if (!seenIds.has(ct.id)) {
              seenIds.add(ct.id);
              uniqueContacts.push(ct);
            }
          });
          newContacts[org.id] = uniqueContacts;
        } else if (!newContacts[org.id]) {
          newContacts[org.id] = [];
        }
        if (!newProducts[org.id]) {
          newProducts[org.id] = [];
        }
        if (!newLicenses[org.id]) {
          newLicenses[org.id] = [];
        }
        if (org.addresses && org.addresses.length > 0) {
          newAddresses[org.id] = org.addresses.map((a: any) => ({
            id: a.id,
            orgId: org.id,
            type: a.type || 'Primary',
            addressLine: a.address_line1 || '',
            area: a.address_line2 || '',
            pin: a.postal_code || '',
            city: a.city || '',
            state: a.state || '',
            phone: a.phone || '',
            email: a.email || ''
          }));
        } else if (!newAddresses[org.id]) {
          newAddresses[org.id] = [];
        }
        if (!newLeads[org.id]) {
          newLeads[org.id] = [];
        }
        if (!newAgencies[org.id]) {
          newAgencies[org.id] = [];
        }
        if (!newActivities[org.id]) {
          newActivities[org.id] = [];
        }
      });

      setContactsMap(newContacts);
      setProductsMap(prev => {
        const next = { ...prev };
        organisations.forEach(org => {
          if (!next[org.id]) {
            next[org.id] = [];
          }
        });
        return next;
      });
      setLicensesMap(newLicenses);
      setAddressesMap(newAddresses);
      setLeadsMap(newLeads);
      setAgenciesMap(newAgencies);
      setActivitiesMap(newActivities);
    }
  }, [organisations]);

  const fetchOrgSubscriptions = useCallback((orgId: string) => {
    if (!orgId) return;
    fetchSubscriptions(orgId)
    .then(subs => {
      const list = Array.isArray(subs) ? subs : [];
      setProductsMap(prev => ({
        ...prev,
        [orgId]: list.map((s: any) => ({
          id: s.id || s.ID,
          orgId: orgId,
          customerId: s.customer_id || s.CustomerID || '',
          competitor: s.competitor || '',
          serviceProvider: s.Product?.provider || s.service_provider || 'ERP',
          assignedTeam: s.assigned_team || '',
          brand: s.Product?.brand || s.brand || 'Subscription',
          productName: s.subscription_name || s.SubscriptionName || s.Product?.name || 'Subscription',
          licenseNumber: s.license_number || s.licenseNumber || s.license_key || s.LicenseNumber || s.license_credentials || 'N/A',
          group: s.Product?.group || s.group || 'Software',
          totalQuantity: Number(s.quantity ?? s.Quantity) || 1,
          activeQuantity: (s.status === 'ACTIVE' || s.status === 'Active' || s.Status === 'ACTIVE') ? (Number(s.quantity ?? s.Quantity) || 1) : 0,
          activationDate: (s.start_date || s.StartDate) ? new Date(s.start_date || s.StartDate).toLocaleDateString() : '',
          validUpto: (s.end_date || s.EndDate) ? new Date(s.end_date || s.EndDate).toLocaleDateString() : 'N/A',
          status: (s.status === 'ACTIVE' || s.status === 'Active' || s.Status === 'ACTIVE') ? 'Active' : 'Inactive',
          remark: s.remark || s.remarks || '',
          rate: s.unit_price || s.UnitPrice || 0
        }))
      }));
    })
    .catch(err => {
      console.error('Failed to load subscriptions for organisation:', err);
    });
  }, []);

  // Seed default relations when selectedOrg changes (specifically for 360 Workspace view)
  useEffect(() => {
    if (selectedOrg) {
      const org = selectedOrg;
      setContactsMap(prev => {
        const next = { ...prev };
        if (org.contacts && org.contacts.length > 0) {
          next[org.id] = org.contacts.map((c: any) => ({
            id: c.id,
            orgId: org.id,
            salutation: c.salutation || '',
            fullName: c.display_name || ((c.first_name || '') + ' ' + (c.last_name || '')).trim() || '',
            parentContact: c.parent_contact || '',
            pinCode: c.pin_code || '',
            address: c.address || '',
            contactType: c.contact_type || 'Mobile',
            profession: c.profession || '',
            contactGroup: c.contact_group || '',
            religion: c.religion || '',
            optOutWA: c.opt_out_wa || false,
            gender: c.gender || '',
            mobileNo: c.mobile || c.phone || '',
            secondaryPhone: c.secondary_phone || '',
            officePhone: c.office_phone || '',
            primaryEmail: c.email || '',
            optOutEmail: c.opt_out_email || false,
            secondaryEmail: c.secondary_email || '',
            optOutSecEmail: c.opt_out_sec_email || false,
            designation: c.contact_person_designation || c.designation_str || c.designation || '',
            pointOfContact: c.is_primary || false,
            dob: c.date_of_birth || '',
            anniversary: c.anniversary || '',
            status: (c.status === 'ACTIVE' || c.status === 'Active' ? 'Active' : 'Inactive') as 'Active' | 'Inactive',
            statusDate: c.status_date || '',
            createdBy: c.created_by || '',
            assignedTo: c.assigned_to || '',
            aadharNo: c.aadhar_no || '',
            panNo: c.pan_no || '',
            pointBalance: c.point_balance || 0,
            department: c.department || ''
          }));
        } else {
          next[org.id] = [];
        }
        return next;
      });

      setAddressesMap(prev => {
        const next = { ...prev };
        if (org.addresses && org.addresses.length > 0) {
          next[org.id] = org.addresses.map((a: any) => ({
            id: a.id,
            orgId: org.id,
            type: a.type || 'Primary',
            addressLine: a.address_line1 || '',
            area: a.address_line2 || '',
            pin: a.postal_code || '',
            city: a.city || '',
            state: a.state || '',
            phone: a.phone || '',
            email: a.email || ''
          }));
        } else {
          next[org.id] = [];
        }
        return next;
      });

      if (org.id) {
        fetchOrgSubscriptions(org.id);
      }
    }
  }, [selectedOrg, fetchOrgSubscriptions]);

  useEffect(() => {
    if (activeTab === 'products' && selectedOrg?.id) {
      fetchOrgSubscriptions(selectedOrg.id);
    }
  }, [activeTab, selectedOrg?.id, fetchOrgSubscriptions]);

  // Refresh data and dropdowns when the browser tab regains visibility.
  // User-entered filters and form state are never touched here.
  useRefreshOnVisible(() => {
    fetchData();
  });
  const logActivity = (orgId: string, type: ActivityLog['type'], description: string) => {
    const now = new Date();
    const newAct: ActivityLog = {
      id: `act_${orgId}_${now.getTime()}_${(activitiesMap[orgId] || []).length + 1}`,
      orgId,
      type,
      user: 'Current User',
      date: now.toISOString().split('T')[0],
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      description
    };
    setActivitiesMap(prev => ({
      ...prev,
      [orgId]: [newAct, ...(prev[orgId] || [])]
    }));
  };

  const handleNameChange = (val: string) => {
    setName(val);
    setMailingName(val);
  };

  const handleOpenEditOrg = (org: Organisation) => {
    try {
      if (org.name) sessionStorage.setItem('org_name_' + org.id, org.name);
    } catch (_) {}
    const nameParam = org.name ? `?name=${encodeURIComponent(org.name)}` : '';
    navigate(`/contacts-organisations/${org.id}/edit${nameParam}`);
  };

  const handleSaveOrganisation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Organization Name is required', 'error');
      return;
    }
    if (!mobileNo.trim()) {
      showToast('Mobile No is required', 'error');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        code: isEditingOrg ? code : (autoGenerateCode ? undefined : code),
        auto_generate_code: autoGenerateCode,
        name,
        organisation_group_id: organisationGroupId || undefined,
        organisation_group_name: (groups.find(g => g.id === organisationGroupId)?.name) || undefined,
        parent_organisation_id: parentOrgId || undefined,
        parent_organisation_name: parentOrgName || 'Primary',
        industry_id: industryId || undefined,
        industry_name: (industries.find(i => i.id === industryId)?.name) || undefined,
        organisation_category: (categories.find(c => c.id === orgCategory)?.name) || undefined,
        organisation_type: orgType,
        constitution_type: constitutionType,
        remarks: remarks,
        is_active: isActive,
        
        mailing_name: mailingName || name,
        primary_contact_phone: mobileNo,
        primary_contact_email: email || undefined,
        website: website || undefined,
        contact_person: contactPerson || undefined,
        contact_person_designation: contactPersonDesignation || undefined,

        tax_number: taxNumber || undefined,
        gst_date: gstDate || undefined,
        registration_number: registrationNumber || undefined,
        registration_type: regType,
        place_of_supply: placeOfSupply,

        billing_address: {
          type: "BILLING",
          address_line1: address || undefined,
          address_line2: district || undefined,
          state: state || undefined,
          city: city || undefined,
          postal_code: pinCode || undefined,
          country: "India"
        }
      };

      if (isEditingOrg && selectedOrg) {
        await updateOrganisation(selectedOrg.id, payload);
        showToast('Organisation updated successfully', 'success');
        logActivity(selectedOrg.id, 'Updated', `Organisation details modified.`);
      } else {
        const res = await createOrganisation(payload);
        showToast('Organisation created successfully', 'success');
        const newOrgId = res?.id || res?.ID;
        logActivity(newOrgId || 'new_org', 'Created', `Organisation '${name}' was initialized.`);
        setShowOrgDrawer(false);
        if (newOrgId && newOrgId !== 'new_org') {
          navigate(`/contacts-organisations/${newOrgId}/360`);
          return;
        }
      }

      setShowOrgDrawer(false);
      fetchData();
    } catch (err: any) {
      const errMsg = err?.response?.data?.message || err?.message || 'Failed to save organisation';
      showToast(errMsg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddContactMapping = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrg) return;
    if (!conFullName.trim() || !conMobile.trim()) {
      showToast('Name and Mobile Number are required', 'error');
      return;
    }

    const newContact: Contact = {
      id: `c_${selectedOrg.id}_${conMobile || Date.now()}`,
      orgId: selectedOrg.id,
      salutation: conSalutation,
      fullName: conFullName,
      parentContact: conParent,
      pinCode: conPin,
      address: conAddr,
      contactType: conType,
      profession: conProfession,
      contactGroup: conGroup,
      religion: conReligion,
      optOutWA: conOptOutWA,
      gender: conGender,
      mobileNo: conMobile,
      secondaryPhone: conSecPhone,
      officePhone: conOffPhone,
      primaryEmail: conEmail,
      optOutEmail: conOptOutEmail,
      secondaryEmail: conSecEmail,
      optOutSecEmail: conOptOutSecEmail,
      dob: conDOB,
      anniversary: conAnniversary,
      status: conStatus,
      statusDate: new Date().toISOString().split('T')[0],
      createdBy: 'User Account',
      assignedTo: conAssignedTo,
      aadharNo: conAadhar,
      panNo: conPan,
      pointBalance: Number(conPoints),
      designation: conMapDesignation,
      department: conMapDept,
      pointOfContact: conMapPOC
    };

    setContactsMap(prev => ({
      ...prev,
      [selectedOrg.id]: [...(prev[selectedOrg.id] || []), newContact]
    }));

    logActivity(selectedOrg.id, 'Contact Added', `Mapped contact '${conFullName}' with role ${conMapDesignation}.`);
    showToast('Contact successfully mapped', 'success');
    setShowContactDrawer(false);

    setConFullName('');
    setConMobile('');
    setConEmail('');
  };

  const handleAssignProduct = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedOrg) return;
    window.location.hash = `/subscriptions/new?customerId=${selectedOrg.id}&customerName=${encodeURIComponent(selectedOrg.name || '')}`;
  };

  const handleCreateLicense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrg) return;
    const newLic: any = {
      id: `l_${selectedOrg.id}_${licNumber || Date.now()}`,
      orgId: selectedOrg.id,
      licenseType: licType,
      licenseHeading: licHeading,
      licenseNumber: licNumber || 'LIC-' + selectedOrg.code + '-' + Date.now().toString().slice(-4),
      assignedProduct: licProduct,
      validUpto: licValidUpto || new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
      issueDate: licIssueDate || new Date().toISOString().split('T')[0],
      status: licStatus as any
    };
    setLicensesMap((prev: any) => ({ ...prev, [selectedOrg.id]: [...(prev[selectedOrg.id] || []), newLic] }));
    logActivity(selectedOrg.id, 'License Renewed', `Created license number: ${newLic.licenseNumber}`);
    showToast('License key registered successfully', 'success');
    setShowLicenseDrawer(false);
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrg) return;
    if (!addrLine.trim() || !addrCity.trim()) {
      showToast('Address and City are required', 'error');
      return;
    }

    const newAddr: Address = {
      id: `a_${selectedOrg.id}_${addrPin || Date.now()}`,
      orgId: selectedOrg.id,
      type: addrType,
      addressLine: addrLine,
      area: addrArea,
      pin: addrPin,
      city: addrCity,
      state: addrState,
      phone: addrPhone,
      email: addrEmail
    };

    setAddressesMap(prev => ({
      ...prev,
      [selectedOrg.id]: [...(prev[selectedOrg.id] || []), newAddr]
    }));

    logActivity(selectedOrg.id, 'Address Changed', `Added address card (${addrType}).`);
    showToast('Address saved', 'success');
    setShowAddressDrawer(false);
  };

  const handleSaveBasicAccordion = () => {
    if (!selectedOrg) return;
    const updated = { ...selectedOrg, ...tempBasic };
    setSelectedOrg(updated);
    setOrganisations(prev => prev.map(o => o.id === selectedOrg.id ? updated : o));
    setIsBasicEditing(false);
    logActivity(selectedOrg.id, 'Updated', `Updated Basic Info via accordion.`);
    showToast('Basic info updated successfully', 'success');
  };

  const handleSaveMailingAccordion = () => {
    if (!selectedOrg) return;
    const updated = {
      ...selectedOrg,
      mailing_name: tempMailing.mailing_name,
      primary_contact_phone: tempMailing.phone,
      primary_contact_email: tempMailing.email,
      website: tempMailing.website,
      contact_person: tempMailing.contact_person,
      contact_person_designation: tempMailing.contact_person_designation,
      billing_address: {
        ...selectedOrg.billing_address,
        type: 'BILLING',
        address_line1: tempMailing.address,
        address_line2: tempMailing.area,
        postal_code: tempMailing.pin,
        city: tempMailing.city,
        state: tempMailing.state,
      }
    };
    setSelectedOrg(updated);
    setOrganisations(prev => prev.map(o => o.id === selectedOrg.id ? updated : o));
    setIsMailingEditing(false);
    logActivity(selectedOrg.id, 'Updated', `Updated Mailing details via accordion.`);
    showToast('Mailing info updated successfully', 'success');
  };

  const handleSaveStatutoryAccordion = async () => {
    if (!selectedOrg) return;
    try {
      await updateOrganisation(selectedOrg.id, {
        name: selectedOrg.name,
        tax_number: tempStatutory.tax_number || undefined,
        registration_number: tempStatutory.registration_number || undefined,
        gst_date: tempStatutory.gst_date || undefined,
        registration_type: tempStatutory.registration_type,
        reg_type: tempStatutory.registration_type,
        place_of_supply: tempStatutory.place_of_supply,
      });
      const updated = {
        ...selectedOrg,
        tax_number: tempStatutory.tax_number,
        registration_number: tempStatutory.registration_number,
        gst_date: tempStatutory.gst_date,
        registration_type: tempStatutory.registration_type,
        reg_type: tempStatutory.registration_type,
        place_of_supply: tempStatutory.place_of_supply,
      };
      setSelectedOrg(updated);
      setOrganisations(prev => prev.map(o => o.id === selectedOrg.id ? updated : o));
      setIsStatutoryEditing(false);
      logActivity(selectedOrg.id, 'GST Updated', `Updated Statutory Tax details via accordion.`);
      showToast('Statutory details saved', 'success');
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to save statutory details', 'error');
    }
  };

  const handleExportData = (title: string, headers: string[], rows: any[][]) => {
    const csvContent = [headers.join(','), ...rows.map(e => e.map(val => `"${val || ''}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${title.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getRenewalAmount = (orgId: string) => {
    const subs = productsMap[orgId] || [];
    return subs.reduce((total, sub) => total + (sub.status === 'Active' ? 15000 : 0), 0);
  };

  const handleSelectOrg = (org: Organisation) => {
    const parsed = parseOrg(org);
    setSelectedOrg(parsed);
    setActiveTab('summary');
    navigate(`/contacts-organisations/${org.id}/360`);
    // Fetch enriched contacts with designation & department from junction table
    fetchOrganisationContacts(org.id)
      .then(contactsData => {
        const list = Array.isArray(contactsData) ? contactsData : [];
        const enriched = list.map((c: any) => ({
          id: c.id,
          orgId: org.id,
          salutation: c.salutation || '',
          fullName: c.display_name || ((c.first_name || '') + ' ' + (c.last_name || '')).trim() || '',
          parentContact: '',
          pinCode: '',
          address: '',
          contactType: 'Mobile' as const,
          profession: c.profession || '',
          contactGroup: '',
          religion: c.religion || '',
          optOutWA: false,
          gender: c.gender || '',
          mobileNo: c.mobile || c.phone || '',
          secondaryPhone: '',
          officePhone: '',
          primaryEmail: c.email || '',
          optOutEmail: false,
          secondaryEmail: '',
          optOutSecEmail: false,
          dob: c.date_of_birth || '',
          anniversary: c.anniversary || '',
          status: (c.status === 'ACTIVE' || c.status === 'Active' ? 'Active' : 'Inactive') as 'Active' | 'Inactive',
          statusDate: '',
          createdBy: c.created_by || '',
          assignedTo: '',
          aadharNo: '',
          panNo: '',
          pointBalance: 0,
          designation: c.designation || c.contact_person_designation || '',
          department: c.department || '',
          pointOfContact: c.is_poc || c.is_primary || false,
        }));
        setContactsMap(prev => ({ ...prev, [org.id]: enriched }));
      })
      .catch(() => {/* silently fall back to embedded contacts */});
    setTempBasic({
      name: org.name,
      code: org.code,
      internal_code: org.internal_code,
      organisation_type: org.organisation_type,
      constitution_type: org.constitution_type,
      remarks: org.remarks,
      organisation_group_name: org.organisation_group_name,
      parent_organisation_name: org.parent_organisation_name,
      industry_name: org.industry_name,
      organisation_category: org.organisation_category,
      business_category_name: org.business_category_name
    });
    
    const rawState = org.billing_address?.state || '';
    const resolvedState = Object.keys(STATES_MAP).find(k => k.toLowerCase() === rawState.toLowerCase()) || rawState;

    setTempMailing({
      mailing_name: org.mailing_name || org.name,
      address: org.billing_address?.address_line1 || '',
      area: org.billing_address?.address_line2 || '',
      pin: org.billing_address?.postal_code || '',
      city: org.billing_address?.city || '',
      state: resolvedState,
      phone: org.primary_contact_phone || '',
      email: org.primary_contact_email || '',
      website: org.website || '',
      contact_person: org.contact_person || '',
      contact_person_designation: org.contact_person_designation || ''
    });
    setTempStatutory({
      tax_number: org.tax_number || '',
      registration_number: org.registration_number || '',
      gst_date: org.gst_date || '',
      registration_type: org.registration_type || 'Regular Dealer',
      place_of_supply: org.place_of_supply || 'Delhi (07)',
    });
  };


  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { props, deleteOrgModal, setDeleteOrgModal, executeDeleteOrg } = useOrganisationList();

  return (
    <>
      {isDesktop ? <OrganisationListDesktop {...props} sub={sub} /> : <OrganisationListMobile {...props} />}

      {deleteOrgModal.isOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.45)',
          backdropFilter: 'blur(3px)',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem',
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '520px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            border: '1px solid #e2e8f0',
            overflow: 'hidden',
          }}>
            {/* Modal Header */}
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div style={{
                width: '42px',
                height: '42px',
                borderRadius: '10px',
                backgroundColor: '#fee2e2',
                color: '#dc2626',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                <Trash2 size={22} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
                  Delete Organisation
                </h3>
                <p style={{ margin: '0.15rem 0 0 0', fontSize: '0.82rem', color: '#64748b' }}>
                  {deleteOrgModal.orgName} {deleteOrgModal.orgCode ? `(${deleteOrgModal.orgCode})` : ''}
                </p>
              </div>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '1.5rem' }}>
              {deleteOrgModal.loading ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#64748b', fontSize: '0.9rem' }}>
                  <div style={{ width: '16px', height: '16px', border: '2px solid #cbd5e1', borderTopColor: '#3b82f6', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                  Checking linked contacts...
                </div>
              ) : deleteOrgModal.contacts.length > 0 ? (
                <div>
                  <div style={{
                    backgroundColor: '#fffbeb',
                    border: '1px solid #fef3c7',
                    borderRadius: '10px',
                    padding: '0.85rem 1rem',
                    marginBottom: '1rem',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: '#b45309', fontSize: '0.875rem' }}>
                      <AlertTriangle size={18} />
                      <span>{deleteOrgModal.contacts.length} Linked Contact{deleteOrgModal.contacts.length > 1 ? 's' : ''} Found</span>
                    </div>
                    <p style={{ margin: '0.4rem 0 0 0', fontSize: '0.82rem', color: '#92400e', lineHeight: 1.4 }}>
                      This organisation has {deleteOrgModal.contacts.length} linked contact{deleteOrgModal.contacts.length > 1 ? 's' : ''}:{' '}
                      <strong>
                        {deleteOrgModal.contacts.map((c: any) => c.display_name || c.name || c.full_name || c.fullName || 'Contact').slice(0, 4).join(', ')}
                        {deleteOrgModal.contacts.length > 4 ? ` and ${deleteOrgModal.contacts.length - 4} more` : ''}
                      </strong>.
                    </p>
                  </div>

                  <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem', color: '#334155', fontWeight: 600 }}>
                    When deleting this organisation, what would you like to do with the linked contacts?
                  </p>
                  <ul style={{ margin: '0 0 1rem 0', paddingLeft: '1.25rem', fontSize: '0.82rem', color: '#64748b', lineHeight: 1.5 }}>
                    <li><strong>Keep Contacts:</strong> Deletes only the organisation. Contacts will remain in your contacts directory unlinked.</li>
                    <li><strong>Delete All:</strong> Permanently deletes the organisation AND all {deleteOrgModal.contacts.length} linked contacts.</li>
                  </ul>
                </div>
              ) : (
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#334155', lineHeight: 1.5 }}>
                  Are you sure you want to delete <strong>{deleteOrgModal.orgName}</strong>? This action cannot be undone.
                </p>
              )}
            </div>

            {/* Modal Footer */}
            <div style={{
              padding: '1rem 1.5rem',
              backgroundColor: '#f8fafc',
              borderTop: '1px solid #f1f5f9',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '0.75rem',
              flexWrap: 'wrap',
            }}>
              <button
                disabled={deleteOrgModal.submitting}
                onClick={() => setDeleteOrgModal(prev => ({ ...prev, isOpen: false }))}
                style={{
                  padding: '0.55rem 1rem',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: '#475569',
                  backgroundColor: '#ffffff',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>

              {!deleteOrgModal.loading && (
                deleteOrgModal.contacts.length > 0 ? (
                  <>
                    <button
                      disabled={deleteOrgModal.submitting}
                      onClick={() => executeDeleteOrg(false)}
                      style={{
                        padding: '0.55rem 1rem',
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        color: '#1e293b',
                        backgroundColor: '#e2e8f0',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        cursor: deleteOrgModal.submitting ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {deleteOrgModal.submitting ? 'Processing...' : 'Keep Contacts & Delete Org'}
                    </button>
                    <button
                      disabled={deleteOrgModal.submitting}
                      onClick={() => executeDeleteOrg(true)}
                      style={{
                        padding: '0.55rem 1.1rem',
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        color: '#ffffff',
                        backgroundColor: '#dc2626',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: deleteOrgModal.submitting ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {deleteOrgModal.submitting ? 'Deleting...' : 'Delete Org & All Contacts'}
                    </button>
                  </>
                ) : (
                  <button
                    disabled={deleteOrgModal.submitting}
                    onClick={() => executeDeleteOrg(false)}
                    style={{
                      padding: '0.55rem 1.1rem',
                      fontSize: '0.875rem',
                      fontWeight: 600,
                      color: '#ffffff',
                      backgroundColor: '#dc2626',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: deleteOrgModal.submitting ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {deleteOrgModal.submitting ? 'Deleting...' : 'Delete Organisation'}
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
