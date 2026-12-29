import React, { useState } from 'react';
import { styles } from './OrganisationList.desktop.styles';
import type {
  Organisation, Contact, ProductSubscription, License, Address, Lead, AgencyRelation, ActivityLog, OrganisationListProps
} from './OrganisationList.types';
import { getOrganisation360Columns } from './Organisation360.columns';
import { Organisation360ProfileTab } from './Organisation360ProfileTab';
import { Organisation360SubTables } from './Organisation360SubTables';
import { OrganisationRewardsTab } from './OrganisationRewardsTab';
import { BankAccountSectionDesktop } from '../common/BankAccountSection';
import {
  Plus, Search, Building2, Eye, ShieldAlert, CheckCircle, HelpCircle,
  MapPin, CreditCard, Users, Check, Edit2, Archive, RefreshCw,
  MoreVertical, Globe, FileText, Activity, ChevronDown, ChevronUp,
  Trash2, Settings, Key, Mail, Phone, ExternalLink, Calendar, Info,
  MessageSquare, User, ArrowLeft, Download, ShieldCheck, UserCheck, AlertTriangle, Paperclip, Upload, PhoneCall,
  Award
} from 'lucide-react';

export const Organisation360Workspace: React.FC<OrganisationListProps> = (props) => {
  const navigate = useNavigate();
  const {
    selectedOrg, setSelectedOrg,
    routeOrgId, routeOrgLoading,
    activeBranch, availableBranches, isMultiBranch,
    childrenMap, loadingChildren,
    activeTab, setActiveTab,
    organisations, setOrganisations,
    rootOrganisations,
    columnFilters, setColumnFilters,
    sortConfig, setSortConfig,
    loading, setLoading,
    search, setSearch,
    openAccordions, setOpenAccordions,
    showOrgDrawer, setShowOrgDrawer,
    isEditingOrg, setIsEditingOrg,
    showContactDrawer, setShowContactDrawer,
    showProductDrawer, setShowProductDrawer,
    showLicenseDrawer, setShowLicenseDrawer,
    showAddressDrawer, setShowAddressDrawer,
    code, setCode,
    autoGenerateCode, setAutoGenerateCode,
    name, setName,
    groups, setGroups,
    industries, setIndustries,
    categories, setCategories,
    organisationGroupId, setOrganisationGroupId,
    organisationGroupName, setOrganisationGroupName,
    parentOrgId, setParentOrgId,
    parentOrgName, setParentOrgName,
    industryId, setIndustryId,
    industryName, setIndustryName,
    businessCategoryId, setBusinessCategoryId,
    businessCategoryName, setBusinessCategoryName,
    orgCategory, setOrgCategory,
    orgType, setOrgType,
    constitutionType, setConstitutionType,
    remarks, setRemarks,
    isActive, setIsActive,
    mailingName, setMailingName,
    address, setAddress,
    state, setState,
    district, setDistrict,
    city, setCity,
    pinCode, setPinCode,
    mobileNo, setMobileNo,
    email, setEmail,
    website, setWebsite,
    contactPerson, setContactPerson,
    contactPersonDesignation, setContactPersonDesignation,
    taxNumber, setTaxNumber,
    gstDate, setGstDate,
    registrationNumber, setRegistrationNumber,
    regType, setRegType,
    placeOfSupply, setPlaceOfSupply,
    submitting, setSubmitting,

    conSalutation, setConSalutation,
    conFullName, setConFullName,
    conParent, setConParent,
    conPin, setConPin,
    conAddr, setConAddr,
    conType, setConType,
    conProfession, setConProfession,
    conGroup, setConGroup,
    conReligion, setConReligion,
    conOptOutWA, setConOptOutWA,
    conGender, setConGender,
    conMobile, setConMobile,
    conSecPhone, setConSecPhone,
    conOffPhone, setConOffPhone,
    conEmail, setConEmail,
    conOptOutEmail, setConOptOutEmail,
    conSecEmail, setConSecEmail,
    conOptOutSecEmail, setConOptOutSecEmail,
    conDOB, setConDOB,
    conAnniversary, setConAnniversary,
    conStatus, setConStatus,
    conAssignedTo, setConAssignedTo,
    conAadhar, setConAadhar,
    conPan, setConPan,
    conPoints, setConPoints,
    conMapDesignation, setConMapDesignation,
    conMapDept, setConMapDept,
    conMapPOC, setConMapPOC,

    prodCustId, setProdCustId,
    prodCompetitor, setProdCompetitor,
    prodServiceProvider, setProdServiceProvider,
    prodAssignedTeam, setProdAssignedTeam,
    prodBrand, setProdBrand,
    prodName, setProdName,
    prodGroup, setProdGroup,
    prodQty, setProdQty,
    prodActiveQty, setProdActiveQty,
    prodActDate, setProdActDate,
    prodValidUpto, setProdValidUpto,
    prodStatus, setProdStatus,
    prodRemark, setProdRemark,

    licType, setLicType,
    licHeading, setLicHeading,
    licNumber, setLicNumber,
    licProduct, setLicProduct,
    licValidUpto, setLicValidUpto,
    licIssueDate, setLicIssueDate,
    licStatus, setLicStatus,

    addrType, setAddrType,
    addrLine, setAddrLine,
    addrArea, setAddrArea,
    addrPin, setAddrPin,
    addrCity, setAddrCity,
    addrState, setAddrState,
    addrPhone, setAddrPhone,
    addrEmail, setAddrEmail,

    isBasicEditing, setIsBasicEditing,
    isMailingEditing, setIsMailingEditing,
    isStatutoryEditing, setIsStatutoryEditing,
    tempBasic, setTempBasic,
    tempMailing, setTempMailing,
    tempStatutory, setTempStatutory,

    contactMappingToggle, setContactMappingToggle,
    contactSearchQuery, setContactSearchQuery,
    selectedContactDetail, setSelectedContactDetail,
    selectedSubscriptionDetail, setSelectedSubscriptionDetail,

    contactsMap, setContactsMap,
    productsMap, setProductsMap,
    licensesMap, setLicensesMap,
    addressesMap, setAddressesMap,
    leadsMap, setLeadsMap,
    agenciesMap, setAgenciesMap,
    activitiesMap, setActivitiesMap,

    salesOrders = [],
    salesInvoices = [],
    salesChallans = [],
    ledgerLines = [],
    salesOrdersLoading = false,
    salesInvoicesLoading = false,
    salesChallansLoading = false,
    ledgerLoading = false,
    stockLedgerEntries = [],
    stockLedgerSummary = {},
    stockLedgerLoading = false,
    fetchStockLedger,
    fetchSalesChallans,

    editingContactId, setEditingContactId,
    editingProductId, setEditingProductId,
    editingLicenseId, setEditingLicenseId,
    editingAddressId, setEditingAddressId,

    fetchData,
    fetchOrgSubscriptions,
    handleNameChange,
    handleOpenEditOrg,
    handleSaveOrganisation,
    handleAddContactMapping,
    handleAssignProduct,
    handleCreateLicense,
    handleAddAddress,
    handleDeleteOrg,
    handleDeleteContact,
    handleDeleteSubscription,
    handleDeleteLicense,
    handleDeleteAddress,
    handleExportData,
    getRenewalAmount,
    handleSelectOrg,
    handleSaveBasicAccordion,
    handleSaveMailingAccordion,
    handleSaveStatutoryAccordion,
    logActivity,
    showToast,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalItems,
    onExportAll,
    fetchSalesOrders,
    fetchSalesInvoices,
    fetchLedgerLines,
    onNavigate,
    cacheOrgName,
  } = props;


  const [contactsSearch, setContactsSearch] = useState('');
  const [contactsPage, setContactsPage] = useState(1);
  const [contactsPageSize, setContactsPageSize] = useState(10);

  // Tab: Products pagination/filter states
  const [productsSearch, setProductsSearch] = useState('');
  const [productsPage, setProductsPage] = useState(1);
  const [productsPageSize, setProductsPageSize] = useState(10);

  // Tab: Licenses pagination/filter states
  const [licensesSearch, setLicensesSearch] = useState('');
  const [licensesPage, setLicensesPage] = useState(1);
  const [licensesPageSize, setLicensesPageSize] = useState(10);

  // Tab: Addresses pagination/filter states
  const [addressesSearch, setAddressesSearch] = useState('');
  const [addressesPage, setAddressesPage] = useState(1);
  const [addressesPageSize, setAddressesPageSize] = useState(10);

  // Tab: Leads pagination/filter states
  const [leadsSearch, setLeadsSearch] = useState('');
  const [leadsPage, setLeadsPage] = useState(1);
  const [leadsPageSize, setLeadsPageSize] = useState(10);

  // Tab: Agencies pagination/filter states
  const [agenciesSearch, setAgenciesSearch] = useState('');
  const [agenciesPage, setAgenciesPage] = useState(1);
  const [agenciesPageSize, setAgenciesPageSize] = useState(10);

  // Tab: Sales Orders pagination/filter states
  const [salesOrdersSearch, setSalesOrdersSearch] = useState('');
  const [salesOrdersPage, setSalesOrdersPage] = useState(1);
  const [salesOrdersPageSize, setSalesOrdersPageSize] = useState(10);

  // Tab: Sales Invoices pagination/filter states
  const [salesInvoicesSearch, setSalesInvoicesSearch] = useState('');
  const [salesInvoicesPage, setSalesInvoicesPage] = useState(1);
  const [salesInvoicesPageSize, setSalesInvoicesPageSize] = useState(10);

  // Tab: Sales Challans pagination/filter states
  const [salesChallansSearch, setSalesChallansSearch] = useState('');
  const [salesChallansPage, setSalesChallansPage] = useState(1);
  const [salesChallansPageSize, setSalesChallansPageSize] = useState(10);

  // Tab: Party Ledger pagination/filter states
  const [ledgerSearch, setLedgerSearch] = useState('');
  const [ledgerPage, setLedgerPage] = useState(1);
  const [ledgerPageSize, setLedgerPageSize] = useState(10);

  // Tab: Stock Ledger pagination/filter states
  const [stockLedgerSearch, setStockLedgerSearch] = useState('');
  const [stockLedgerPage, setStockLedgerPage] = useState(1);
  const [stockLedgerPageSize, setStockLedgerPageSize] = useState(10);


  // Define columns for each workspace tab
  const {
    contactsColumns, productsColumns, licensesColumns, addressesColumns,
    leadsColumns, agenciesColumns, salesOrdersColumns, salesChallansColumns,
    salesInvoicesColumns, ledgerColumns, stockLedgerColumns,
  } = getOrganisation360Columns(props);

  return (
        /* 2. Split Workspace Layout */
        <div className="fade-in" style={styles.fullWidth}>
          <div style={styles.rightWorkspace}>
            
            {/* Header toolbar */}
            <div style={styles.workspaceHeader}>
              <div style={styles.headerTitleGroup}>
                <button onClick={() => { setSelectedOrg(null); onNavigate?.('/contacts-organisations'); }} style={styles.backBtn} title="Back to Directory">
                  <ArrowLeft size={16} />
                </button>
                <div>
                  <div style={styles.breadcrumb}>
                    <span>Dashboard</span> &gt; <span>Organizations</span> &gt; <span style={styles.breadcrumbActive}>{selectedOrg.name}</span>
                  </div>
                  <h2 style={styles.workspaceTitle}>{selectedOrg.name}</h2>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={styles.headerActionsGroup}>
                <button
                  onClick={() => {
                    try {
                      cacheOrgName?.(selectedOrg.id, selectedOrg?.name);
                    } catch (_) {}
                    const nameParam = selectedOrg?.name ? `?name=${encodeURIComponent(selectedOrg.name)}` : '';
                    onNavigate?.(`/contacts-organisations/${selectedOrg.id}/edit${nameParam}`);
                  }}
                  style={styles.secondaryBtn}
                >
                  <Edit2 size={16} /> <span>Edit</span>
                </button>

                <button onClick={() => { fetchData(); showToast('Data refreshed', 'success'); }} style={styles.secondaryBtn}>
                  <RefreshCw size={16} /> <span>Refresh</span>
                </button>
                <button onClick={() => handleDeleteOrg(selectedOrg.id)} style={styles.deleteSecondaryBtn}>
                  <Trash2 size={16} /> <span>Delete</span>
                </button>
                <button style={styles.secondaryBtn}>
                  <MoreVertical size={16} />
                </button>
              </div>
            </div>

            {/* Horizontal Navigation Tabs */}
            <div style={styles.tabsContainer}>
              {[
                { id: 'summary', label: 'Summary' },
                { id: 'products', label: 'Subscriptions' },
                { id: 'rewards', label: 'Reward Points' },
                { id: 'sales_orders', label: 'Orders' },
                { id: 'sales_challans', label: 'Challans' },
                { id: 'sales_invoices', label: 'Invoices' },
                { id: 'party_ledger', label: 'Party Ledger' },
                { id: 'stock_ledger', label: 'Stock & Container Ledger' },
                { id: 'leads', label: 'Leads' },
                { id: 'agencies', label: 'Company / Agency' },
                { id: 'updates', label: 'Updates' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={activeTab === tab.id ? styles.tabBtnActive : styles.tabBtnInactive}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Workspace */}
            <div style={styles.tabWorkspaceBody}>

              {/* SUMMARY TAB */}
              <Organisation360ProfileTab {...props} />
              <Organisation360SubTables {...props} activeTab={activeTab} filterBySearch={filterBySearch} productsSearch={productsSearch} setProductsSearch={setProductsSearch} productsPage={productsPage} setProductsPage={setProductsPage} productsPageSize={productsPageSize} setProductsPageSize={setProductsPageSize} productsColumns={productsColumns} leadsSearch={leadsSearch} setLeadsSearch={setLeadsSearch} leadsPage={leadsPage} setLeadsPage={setLeadsPage} leadsPageSize={leadsPageSize} setLeadsPageSize={setLeadsPageSize} leadsColumns={leadsColumns} agenciesSearch={agenciesSearch} setAgenciesSearch={setAgenciesSearch} agenciesPage={agenciesPage} setAgenciesPage={setAgenciesPage} agenciesPageSize={agenciesPageSize} setAgenciesPageSize={setAgenciesPageSize} agenciesColumns={agenciesColumns} salesOrdersSearch={salesOrdersSearch} setSalesOrdersSearch={setSalesOrdersSearch} salesOrdersPage={salesOrdersPage} setSalesOrdersPage={setSalesOrdersPage} salesOrdersPageSize={salesOrdersPageSize} setSalesOrdersPageSize={setSalesOrdersPageSize} salesOrdersColumns={salesOrdersColumns} salesChallansSearch={salesChallansSearch} setSalesChallansSearch={setSalesChallansSearch} salesChallansPage={salesChallansPage} setSalesChallansPage={setSalesChallansPage} salesChallansPageSize={salesChallansPageSize} setSalesChallansPageSize={setSalesChallansPageSize} salesChallansColumns={salesChallansColumns} salesInvoicesSearch={salesInvoicesSearch} setSalesInvoicesSearch={setSalesInvoicesSearch} salesInvoicesPage={salesInvoicesPage} setSalesInvoicesPage={setSalesInvoicesPage} salesInvoicesPageSize={salesInvoicesPageSize} setSalesInvoicesPageSize={setSalesInvoicesPageSize} salesInvoicesColumns={salesInvoicesColumns} ledgerSearch={ledgerSearch} setLedgerSearch={setLedgerSearch} ledgerPage={ledgerPage} setLedgerPage={setLedgerPage} ledgerPageSize={ledgerPageSize} setLedgerPageSize={setLedgerPageSize} ledgerColumns={ledgerColumns} stockLedgerSearch={stockLedgerSearch} setStockLedgerSearch={setStockLedgerSearch} stockLedgerPage={stockLedgerPage} setStockLedgerPage={setStockLedgerPage} stockLedgerPageSize={stockLedgerPageSize} setStockLedgerPageSize={setStockLedgerPageSize} stockLedgerColumns={stockLedgerColumns} />
              {activeTab === 'updates' && (
                <div style={styles.infoCard} className="fade-in">
                  <h4 style={styles.cardHeaderTitle}>Audit Timeline Updates Log</h4>
                  
                  <div style={styles.timelineStack}>
                    {(activitiesMap[selectedOrg.id] || []).map((act, index) => (
                      <div key={act.id} style={styles.timelineItemRow}>
                        <div style={styles.timelineLeftCol}>
                          <div style={styles.timelineIconWrap}>
                            <Activity size={14} />
                          </div>
                          {index !== (activitiesMap[selectedOrg.id] || []).length - 1 && (
                            <div style={styles.timelineConnectorLine} />
                          )}
                        </div>

                        <div style={styles.timelineBodyCard}>
                          <div style={styles.timelineBodyHeader}>
                            <span style={styles.timelineTypeTitle}>{act.type}</span>
                            <span style={styles.timelineTimestamp}>{act.date} {act.time}</span>
                          </div>
                          <p style={styles.timelineDescText}>{act.description}</p>
                          <span style={styles.timelineUserText}>Modified by: {act.user}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              )}

            </div>
          </div>
        </div>
  );
};
