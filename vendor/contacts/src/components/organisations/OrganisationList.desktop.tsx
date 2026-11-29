import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { styles } from './OrganisationList.desktop.styles';
import { OrganisationListProps } from './OrganisationList';
import { Organisation360Skeleton } from './Organisation360Skeleton';
import { DataTable, STATES_MAP, ImportWizard, Select, apiClient } from '@geeksman/core-ui';
import { OrganisationListDrawers } from './OrganisationListDrawers';
import { OrganisationImportDialog } from './OrganisationImportDialog';
import { OrganisationRewardsTab } from './OrganisationRewardsTab';
import { MaxxSyncButton } from '../MaxxSyncButton';
import { AutoLinkByPhoneModal } from '../contacts/AutoLinkByPhoneModal';
import { BankAccountSectionDesktop } from '../common/BankAccountSection';
import { 
  Plus, Search, Building2, Eye, ShieldAlert, CheckCircle, HelpCircle, 
  MapPin, CreditCard, Users, Check, Edit2, Archive, RefreshCw, 
  MoreVertical, Globe, FileText, Activity, ChevronDown, ChevronUp, 
  Trash2, Settings, Key, Mail, Phone, ExternalLink, Calendar, Info, 
  MessageSquare, User, ArrowLeft, Download, ShieldCheck, UserCheck, AlertTriangle, Paperclip, Upload, PhoneCall,
  Award
} from 'lucide-react';

interface Organisation {
  id: string;
  code: string;
  internal_code?: string;
  name: string;
  tax_number?: string; // GST
  registration_number?: string; // PAN
  status: string;
  is_active: boolean;
  organisation_group_id?: string;
  organisation_group_name?: string;
  parent_organisation_id?: string;
  parent_organisation_name?: string;
  industry_id?: string;
  industry_name?: string;
  business_category_id?: string;
  business_category_name?: string;
  organisation_category?: string;
  organisation_type?: string;
  constitution_type?: string;
  remarks?: string;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
  primary_contact_phone?: string;
  primary_contact_email?: string;
  website?: string;
  
  // Mailing Info
  mailing_name?: string;
  contact_person?: string;
  contact_person_designation?: string;

  // Statutory Info
  gst_date?: string;
  registration_type?: string;
  reg_type?: string;
  place_of_supply?: string;

  // Address info
  billing_address?: {
    type: string;
    address_line1?: string;
    address_line2?: string;
    city?: string;
    state?: string;
    postal_code?: string;
    country?: string;
  };
}

interface Contact {
  id: string;
  orgId: string;
  salutation: string;
  fullName: string;
  parentContact: string;
  pinCode: string;
  address: string;
  contactType: 'Mobile' | 'Phone' | 'Email';
  profession: string;
  contactGroup: string;
  religion: string;
  optOutWA: boolean;
  gender: string;
  mobileNo: string;
  secondaryPhone: string;
  officePhone: string;
  primaryEmail: string;
  optOutEmail: boolean;
  secondaryEmail: string;
  optOutSecEmail: boolean;
  dob: string;
  anniversary: string;
  status: 'Active' | 'Inactive';
  statusDate: string;
  createdBy: string;
  assignedTo: string;
  aadharNo: string;
  panNo: string;
  pointBalance: number;

  // Mapping
  designation: string;
  department: string;
  pointOfContact: boolean;
}

interface ProductSubscription {
  id: string;
  orgId: string;
  customerId: string;
  competitor: string;
  serviceProvider: string;
  assignedTeam: string;
  brand: string;
  productName: string;
  group: string;
  totalQuantity: number;
  activeQuantity: number;
  activationDate: string;
  validUpto: string;
  status: 'Active' | 'Inactive' | 'Stop';
  remark: string;
}

interface License {
  id: string;
  orgId: string;
  licenseType: string;
  licenseHeading: string;
  licenseNumber: string;
  assignedProduct: string;
  validUpto: string;
  issueDate: string;
  status: 'Active' | 'Expired' | 'Suspended';
  attachmentName?: string;
}

interface Address {
  id: string;
  orgId: string;
  type: 'Primary' | 'Billing' | 'Shipping';
  addressLine: string;
  area: string;
  pin: string;
  city: string;
  state: string;
  phone: string;
  email: string;
}

interface Lead {
  id: string;
  orgId: string;
  leadName: string;
  leadSource: string;
  assignedTo: string;
  stage: string;
  probability: number;
  amount: number;
  nextFollowUp: string;
  status: string;
}

interface AgencyRelation {
  id: string;
  orgId: string;
  companyName: string;
  agencyName: string;
  relationship: string;
  isPrimary: boolean;
  status: 'Active' | 'Inactive';
}

interface ActivityLog {
  id: string;
  orgId: string;
  type: 'Created' | 'Updated' | 'GST Updated' | 'Contact Added' | 'Product Assigned' | 'License Renewed' | 'Address Changed' | 'User Login';
  user: string;
  date: string;
  time: string;
  description: string;
}



export const OrganisationListDesktop: React.FC<OrganisationListProps> = (props) => {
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
    fetchSalesOrders,
    fetchSalesInvoices,
    fetchLedgerLines,
  } = props;

  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);
  const [licAttachmentName, setLicAttachmentName] = useState<string>('');
  const [showAutoLinkModal, setShowAutoLinkModal] = useState(false);


  const renderField = (label: string, value: any, isLongText: boolean = false, copyable: boolean = false, highlightType?: 'active' | 'inactive' | 'currency' | 'none') => {
    const isEmpty = !value || value === 'N/A' || value === 'None' || value === 'N/A, ' || value === 'N/A, N/A' || value === '';
    
    let displayVal = value;
    if (label === 'Org ID' && value) {
      displayVal = `${value.slice(0, 8)}...${value.slice(-8)}`;
    }

    let valueStyle: React.CSSProperties = {
      fontSize: '0.85rem',
      fontWeight: 600,
      color: isEmpty ? '#94a3b8' : '#1e293b',
    };

    if (highlightType === 'active') {
      valueStyle = {
        ...valueStyle,
        color: '#16a34a',
        backgroundColor: '#f0fdf4',
        padding: '2px 8px',
        borderRadius: '6px',
        display: 'inline-block',
        fontSize: '0.75rem',
        fontWeight: 700,
      };
    } else if (highlightType === 'inactive') {
      valueStyle = {
        ...valueStyle,
        color: '#dc2626',
        backgroundColor: '#fef2f2',
        padding: '2px 8px',
        borderRadius: '6px',
        display: 'inline-block',
        fontSize: '0.75rem',
        fontWeight: 700,
      };
    } else if (highlightType === 'currency') {
      valueStyle = {
        ...valueStyle,
        color: '#4f46e5',
        fontWeight: 700,
      };
    }

    return (
      <div style={isEmpty ? (isLongText ? styles.fieldItemCardEmptySpan2 : styles.fieldItemCardEmptySpan1) : (isLongText ? styles.fieldItemCardSpan2 : styles.fieldItemCardSpan1)}>
        <label style={styles.fieldItemLabel}>
          {label}
        </label>
        <div style={styles.fieldItemValueRow}>
          <span style={valueStyle} title={value}>{isEmpty ? 'Not Provided' : displayVal}</span>
          {copyable && !isEmpty && (
            <button
              onClick={() => {
                navigator.clipboard.writeText(value);
                showToast('Copied to clipboard', 'success');
              }}
              style={styles.fieldCopyBtn}
              title={`Copy ${label}`}
            >
              <svg style={styles.copyIconSvg} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
              </svg>
            </button>
          )}
        </div>
      </div>
    );
  };

  // Tab: Contacts pagination/filter states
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
  const contactsColumns = [
    {
      key: 'fullName',
      label: 'Full Name',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any, row: any) => (
        <span
          style={styles.contactNameLink}
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/crm/customer/${row.id}/360`);
          }}
        >
          {val || 'N/A'}
        </span>
      )
    },
    {
      key: 'designation',
      label: 'Designation',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'department',
      label: 'Department',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'mobileNo',
      label: 'Phone number',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => {
        if (!val) return '—';
        return (
          <div style={styles.phoneCellWrapper}>
            <span style={styles.phoneBold}>{val}</span>
            <a
              href={`tel:${val}`}
              title="Call Contact"
              style={styles.callIconBtn}
              onClick={e => e.stopPropagation()}
            >
              <Phone size={12} />
            </a>
            <a
              href={`https://wa.me/${val.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              title="WhatsApp Contact"
              style={styles.waIconBtn}
              onClick={e => e.stopPropagation()}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.455 5.703 1.456h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413"/>
              </svg>
            </a>
          </div>
        );
      }
    }
  ];

  const productsColumns = [
    {
      key: 'productName',
      label: 'Product / Subscription',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any, row: any) => (
        <div
          onClick={(e) => {
            e.stopPropagation();
            if (row?.id) window.location.hash = `/subscriptions/${row.id}/edit`;
          }}
          style={styles.productNameWrap}
        >
          <Award size={15} style={styles.productIcon} />
          <span style={styles.productNameText}>{val}</span>
        </div>
      )
    },
    {
      key: 'licenseNumber',
      label: 'License Key',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any, row: any) => (
        <span style={styles.licenseBadge}>
          {val || row?.license_number || row?.licenseNumber || row?.license_key || 'N/A'}
        </span>
      )
    },
    {
      key: 'group',
      label: 'Group',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'totalQuantity',
      label: 'Total Qty',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'activeQuantity',
      label: 'Active Qty',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'activationDate',
      label: 'Activation Date',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'validUpto',
      label: 'Valid Upto',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Active', value: 'Active' },
        { label: 'Inactive', value: 'Inactive' },
        { label: 'Stop', value: 'Stop' }
      ],
      render: (val: any) => (
        <span style={val === 'Active' ? styles.badgeActive : styles.badgeInactive}>
          {(val || '').toUpperCase()}
        </span>
      )
    },
    {
      key: 'remark',
      label: 'Remark',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val || 'N/A'
    },
    {
      key: 'action',
      label: 'Actions',
      align: 'right' as const,
      render: (_val: any, sub: any) => (
        <div style={styles.tableActionRowRight}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (sub?.id) window.location.hash = `/subscriptions/${sub.id}/edit`;
            }}
            style={styles.iconBtn}
            title="View Complete Subscription Details"
          >
            <Eye size={14} />
          </button>
        </div>
      )
    }
  ];

  const licensesColumns = [
    {
      key: 'orgId',
      label: 'Org ID',
      sortable: true,
      filterType: 'text' as const,
      render: () => selectedOrg?.code || ''
    },
    {
      key: 'orgName',
      label: 'Organization Name',
      sortable: true,
      filterType: 'text' as const,
      render: () => selectedOrg?.name || ''
    },
    {
      key: 'licenseType',
      label: 'License Type',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'licenseHeading',
      label: 'License Heading',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => <span style={styles.textBold}>{val}</span>
    },
    {
      key: 'licenseNumber',
      label: 'License No.',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => <span style={styles.textMono}>{val}</span>
    },
    {
      key: 'assignedProduct',
      label: 'Assigned Product',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'issueDate',
      label: 'Issue Date',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'validUpto',
      label: 'Valid Upto',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'attachmentName',
      label: 'Attachment',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val ? (
        <a href="#" onClick={(e) => { e.preventDefault(); showToast(`Opening attachment: ${val}`, 'info'); }} style={styles.attachmentLink}>
          <Paperclip size={12} /> {val}
        </a>
      ) : (
        <span style={styles.textMuted}>N/A</span>
      )
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Active', value: 'Active' },
        { label: 'Expired', value: 'Expired' },
        { label: 'Suspended', value: 'Suspended' }
      ],
      render: (val: any) => (
        <span style={val === 'Active' ? styles.badgeActive : styles.badgeInactive}>
          {(val || '').toUpperCase()}
        </span>
      )
    },
    {
      key: 'action',
      label: 'Actions',
      align: 'right' as const,
      render: () => (
        <button onClick={() => showToast(`License copy triggered`, 'success')} style={styles.iconBtn} title="Download Key">
          <Download size={14} />
        </button>
      )
    }
  ];

  const addressesColumns = [
    {
      key: 'type',
      label: 'Address Type',
      sortable: true,
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Primary', value: 'Primary' },
        { label: 'Billing', value: 'Billing' },
        { label: 'Shipping', value: 'Shipping' }
      ]
    },
    {
      key: 'addressLine',
      label: 'Address Line',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'area',
      label: 'Area',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'city',
      label: 'City',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'state',
      label: 'State',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'pin',
      label: 'PIN Code',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'action',
      label: 'Actions',
      align: 'right' as const,
      render: (_val: any, addr: any) => (
        <button onClick={() => {
          setAddressesMap(prev => ({ ...prev, [selectedOrg.id]: prev[selectedOrg.id].filter(a => a.id !== addr.id) }));
          showToast('Address removed', 'success');
        }} style={{ ...styles.iconBtn, color: '#ef4444' }} title="Delete Address">
          <Trash2 size={14} />
        </button>
      )
    }
  ];

  const leadsColumns = [
    {
      key: 'orgId',
      label: 'Org ID',
      sortable: true,
      filterType: 'text' as const,
      render: () => selectedOrg?.code || ''
    },
    {
      key: 'leadName',
      label: 'Opportunity Name',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => <span style={{ fontWeight: 700 }}>{val}</span>
    },
    {
      key: 'leadSource',
      label: 'Source',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'assignedTo',
      label: 'Assigned To',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'stage',
      label: 'Stage',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => (
        <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem', borderRadius: '4px', backgroundColor: '#e0e7ff', color: '#4f46e5', fontWeight: 700 }}>
          {val}
        </span>
      )
    },
    {
      key: 'probability',
      label: 'Probability',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => `${val}%`
    },
    {
      key: 'amount',
      label: 'Est. Value',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => `₹${val.toLocaleString()}`
    },
    {
      key: 'nextFollowUp',
      label: 'Next Follow Up',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      filterType: 'text' as const
    }
  ];

  const agenciesColumns = [
    {
      key: 'orgId',
      label: 'Org ID',
      sortable: true,
      filterType: 'text' as const,
      render: () => selectedOrg?.code || ''
    },
    {
      key: 'companyName',
      label: 'Company Name',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => <span style={{ fontWeight: 700 }}>{val}</span>
    },
    {
      key: 'agencyName',
      label: 'Agency Name',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'relationship',
      label: 'Relationship',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'isPrimary',
      label: 'Primary Default',
      sortable: true,
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Yes', value: 'true' },
        { label: 'No', value: 'false' }
      ],
      render: (val: any) => val ? 'Yes' : 'No'
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Active', value: 'Active' },
        { label: 'Inactive', value: 'Inactive' }
      ],
      render: (val: any) => (
        <span style={{ ...styles.badge, backgroundColor: '#ecfdf5', color: '#10b981' }}>{val}</span>
      )
    }
  ];

  const salesOrdersColumns = [
    {
      key: 'order_number',
      label: 'Order Number',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any, row: any) => (
        <span
          style={{
            fontWeight: 700,
            color: '#2563eb',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px'
          }}
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/sales-orders/${row.id}`);
          }}
          onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
          onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
          title={`View order details for ${val || 'SO-' + row.id}`}
        >
          {val || `SO-${row.id}`}
        </span>
      )
    },
    {
      key: 'order_date',
      label: 'Date',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val ? new Date(val).toLocaleDateString() : 'N/A'
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => (
        <span style={{
          ...styles.badge,
          backgroundColor: val === 'Completed' ? '#ecfdf5' : '#fef9c3',
          color: val === 'Completed' ? '#10b981' : '#ca8a04'
        }}>
          {val}
        </span>
      )
    },
    {
      key: 'total_amount',
      label: 'Total Amount',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => `₹${val?.toLocaleString() || 0}`
    },
    {
      key: 'channel',
      label: 'Channel',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'remarks',
      label: 'Remarks',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val || 'N/A'
    },
    {
      key: 'action',
      label: 'Actions',
      align: 'right' as const,
      render: (_val: any, row: any) => (
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/sales-orders/${row.id}`);
            }}
            style={{
              padding: '4px 10px',
              borderRadius: '6px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#ffffff',
              color: '#1e293b',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            View Details
          </button>
        </div>
      )
    }
  ];

  const salesChallansColumns = [
    {
      key: 'orgId',
      label: 'Org ID',
      sortable: true,
      filterType: 'text' as const,
      render: () => selectedOrg?.code || ''
    },
    {
      key: 'challan_number',
      label: 'Challan Number',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any, row: any) => (
        <span 
          style={{ fontWeight: 700, color: '#2563eb', cursor: 'pointer' }}
          onClick={() => navigate(`/sales-challans/${row.id}`)}
        >
          {val || `CH-${row.id}`}
        </span>
      )
    },
    {
      key: 'challan_date',
      label: 'Date',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val ? new Date(val).toLocaleDateString() : 'N/A'
    },
    {
      key: 'sales_order_id',
      label: 'Order Ref',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any, row: any) => row.sales_order_number || (val ? `Order #${val}` : 'Direct / Manual')
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Draft', value: 'DRAFT' },
        { label: 'Dispatched', value: 'DISPATCHED' },
        { label: 'Delivered', value: 'DELIVERED' },
        { label: 'Cancelled', value: 'CANCELLED' }
      ],
      render: (val: any) => {
        let bg = '#eff6ff';
        let color = '#1d4ed8';
        let border = '#bfdbfe';
        if (val === 'DISPATCHED') { bg = '#fffbeb'; color = '#b45309'; border = '#fde68a'; }
        else if (val === 'DELIVERED') { bg = '#ecfdf5'; color = '#047857'; border = '#a7f3d0'; }
        else if (val === 'CANCELLED') { bg = '#fef2f2'; color = '#b91c1c'; border = '#fecaca'; }
        return (
          <span style={{
            ...styles.badge,
            backgroundColor: bg,
            color: color,
            border: `1px solid ${border}`
          }}>
            {val || 'DRAFT'}
          </span>
        );
      }
    },
    {
      key: 'lines_count',
      label: 'Items Count',
      sortable: true,
      filterType: 'text' as const,
      render: (_v: any, row: any) => Array.isArray(row.lines) ? `${row.lines.length} Items` : '—'
    },
    {
      key: 'action',
      label: 'Actions',
      render: (_v: any, row: any) => (
        <button
          onClick={() => navigate(`/sales-challans/${row.id}/edit`)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '4px 8px',
            fontSize: '0.75rem',
            fontWeight: 600,
            borderRadius: '6px',
            border: '1px solid #cbd5e1',
            backgroundColor: '#ffffff',
            color: '#1e293b',
            cursor: 'pointer'
          }}
        >
          View / Edit
        </button>
      )
    }
  ];

  const salesInvoicesColumns = [
    {
      key: 'orgId',
      label: 'Org ID',
      sortable: true,
      filterType: 'text' as const,
      render: () => selectedOrg?.code || ''
    },
    {
      key: 'invoice_number',
      label: 'Invoice Number',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => <span style={{ fontWeight: 700 }}>{val}</span>
    },
    {
      key: 'invoice_date',
      label: 'Date',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val ? new Date(val).toLocaleDateString() : 'N/A'
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => (
        <span style={{
          ...styles.badge,
          backgroundColor: val === 'Paid' ? '#ecfdf5' : '#fef2f2',
          color: val === 'Paid' ? '#10b981' : '#ef4444'
        }}>
          {val}
        </span>
      )
    },
    {
      key: 'total_amount',
      label: 'Total Amount',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => `₹${val?.toLocaleString() || 0}`
    },
    {
      key: 'outstanding_amount',
      label: 'Outstanding',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => (
        <span style={{ color: val > 0 ? '#ef4444' : '#10b981' }}>
          ₹{val?.toLocaleString() || 0}
        </span>
      )
    },
    {
      key: 'due_date',
      label: 'Due Date',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val ? new Date(val).toLocaleDateString() : 'N/A'
    }
  ];

  const ledgerColumns = [
    {
      key: 'orgId',
      label: 'Org ID',
      sortable: true,
      filterType: 'text' as const,
      render: () => selectedOrg?.code || ''
    },
    {
      key: 'posting_date',
      label: 'Date',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val ? new Date(val).toLocaleDateString() : 'N/A'
    },
    {
      key: 'voucher_number',
      label: 'Voucher No / Ref',
      sortable: true,
      filterType: 'text' as const,
      render: (_val: any, line: any) => <span style={{ fontFamily: 'monospace' }}>{line.voucher_number || line.reference_number || 'N/A'}</span>
    },
    {
      key: 'account_code',
      label: 'Account Code',
      sortable: true,
      filterType: 'text' as const
    },
    {
      key: 'description',
      label: 'Description',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val || 'N/A'
    },
    {
      key: 'debit_amount',
      label: 'Debit (Dr)',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val > 0 ? `₹${val.toLocaleString()}` : '-'
    },
    {
      key: 'credit_amount',
      label: 'Credit (Cr)',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val > 0 ? `₹${val.toLocaleString()}` : '-'
    }
  ];

  const stockLedgerColumns = [
    {
      key: 'transaction_date',
      label: 'Date',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any, r: any) => {
        const d = val || r.date;
        return d ? new Date(d).toLocaleDateString() : 'N/A';
      }
    },
    {
      key: 'voucher_type',
      label: 'Voucher Type',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => (
        <span style={{
          padding: '2px 8px',
          borderRadius: '6px',
          fontSize: '0.75rem',
          fontWeight: 700,
          backgroundColor: '#eff6ff',
          color: '#1e40af',
          border: '1px solid #bfdbfe'
        }}>
          {val || 'CHALLAN'}
        </span>
      )
    },
    {
      key: 'voucher_id',
      label: 'Voucher Ref',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => <span style={styles.textMonoBoldDark}>{val}</span>
    },
    {
      key: 'variant_id',
      label: 'SKU / Variant',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any, record: any) => {
        const displayName = record?.variant_name || record?.product_name || record?.metadata?.variant_name || record?.metadata?.product_name || record?.narration || val || 'Standard Item';
        return (
          <div style={styles.itemSkuCol}>
            <span style={styles.itemSkuName}>{displayName}</span>
            {val && displayName !== val && (
              <span style={styles.itemSkuCode}>{val}</span>
            )}
          </div>
        );
      }
    },
    {
      key: 'debit_qty',
      label: 'Issued (Dr)',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val > 0 ? <span style={styles.qtyIssuedDebit}>+{val}</span> : '-'
    },
    {
      key: 'credit_qty',
      label: 'Returned (Cr)',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => val > 0 ? <span style={styles.qtyReturnedCredit}>-{val}</span> : '-'
    },
    {
      key: 'balance_qty',
      label: 'Net Holding (Balance)',
      sortable: true,
      filterType: 'text' as const,
      render: (val: any) => <span style={styles.balanceNetQty}>{val ?? 0}</span>
    },
    {
      key: 'unit',
      label: 'Unit',
      render: (val: any) => val || 'PCS'
    },
    {
      key: 'narration',
      label: 'Narration',
      render: (val: any) => val || '—'
    }
  ];

  const columns = [
    {
      key: 'name',
      label: 'Display Name',
      sortable: true,
      filterType: 'text' as const,
      render: (_val: any, org: any) => (
        <div style={styles.orgCellFlex}>
          <div style={styles.orgAvatarSquare}>
            {org.name ? org.name.slice(0,2).toUpperCase() : 'OR'}
          </div>
          <div>
            <div style={styles.orgCellTextWrap}>
              <span style={styles.orgNameBold}>{org.name}</span>
            </div>
          </div>
        </div>
      )
    },
    ...(activeBranch === 'ALL' || isMultiBranch ? [{
      key: 'business_code',
      label: 'Branch',
      sortable: true,
      filterType: 'select' as const,
      filterOptions: [
        { label: 'All Branches', value: '' },
        ...(availableBranches || []).map((b: any) => ({ label: `[${b.code}] ${b.name}`, value: b.code }))
      ],
      render: (_val: any, org: any) => (
        <span style={org.is_shared ? styles.badgePillGreen : styles.badgePill}>
          {org.is_shared ? 'Shared' : `[${org.business_code || 'HQ'}]`}
        </span>
      )
    }] : []),
    { key: 'primary_contact_name', label: 'Contact Name', sortable: true, filterType: 'text' as const },
    {
      key: 'primary_contact_phone',
      label: 'Contact Phone',
      sortable: true,
      filterType: 'text' as const,
      render: (_val: any, org: any) => {
        const phone = org.primary_contact_phone;
        if (!phone) return '-';
        const cleanPhone = phone.replace(/[^0-9+]/g, '');
        return (
          <div style={styles.phoneCellFlex}>
            <span style={styles.phoneTextGray}>{phone}</span>
            <a href={`tel:${cleanPhone}`} title="Call mobile" style={styles.phoneCallLink}>
              <Phone size={14} />
            </a>
            <a href={`https://wa.me/${cleanPhone}`} target="_blank" rel="noopener noreferrer" title="Chat on WhatsApp" style={styles.phoneWaLink}>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.458 5.704 1.459h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
            </a>
          </div>
        );
      }
    },
    { key: 'registration_number', label: 'PAN', sortable: true, filterType: 'text' as const },
    { key: 'tax_number', label: 'GSTIN', sortable: true, filterType: 'text' as const },
    {
      key: 'status',
      label: 'Status',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Active', value: 'true' },
        { label: 'Inactive', value: 'false' }
      ],
      render: (_val: any, org: any) => (
        <span style={org.is_active ? styles.statusActiveGreen : styles.statusInactiveRed}>
          {org.is_active ? 'Active' : 'Inactive'}
        </span>
      )
    },
    {
      key: 'action',
      label: 'Actions',
      align: 'right' as const,
      render: (_val: any, org: any) => (
        <div style={styles.tableRowActions} onClick={(e) => e.stopPropagation()}>
          <button onClick={() => handleSelectOrg(org)} style={styles.iconBtn} title="View Details">
            <Eye size={16} />
          </button>
          <button onClick={() => handleOpenEditOrg(org)} style={styles.iconBtn} title="Edit Account">
            <Edit2 size={16} />
          </button>
          <button onClick={() => handleDeleteOrg(org.id)} style={styles.deleteIconBtn} title="Delete Organisation">
            <Trash2 size={16} />
          </button>
        </div>
      )
    }
  ];

  return (
    <div style={styles.container}>
      
      {/* 0. Route 360 Loading Skeleton */}
      {routeOrgId && (routeOrgLoading || !selectedOrg) ? (
        <Organisation360Skeleton />
      ) : !selectedOrg ? (
        <div className="fade-in" style={styles.fullWidth}>
          <div style={styles.tableCardPad}>
            <DataTable
              columns={columns}
              data={organisations}
              searchVal={search}
              setSearchVal={setSearch}
              columnFilters={columnFilters}
              setColumnFilters={setColumnFilters}
              sortConfig={sortConfig}
              setSortConfig={setSortConfig}
              pageSize={pageSize}
              setPageSize={setPageSize}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              totalItems={totalItems}
              loading={loading}
              onRefresh={fetchData}
              onRowClick={handleSelectOrg}
              actionButton={
                <div style={styles.tableActionGroup}>
                  <MaxxSyncButton 
                    onSyncTriggered={fetchData} 
                    buttonLabel="Maxx Sync / Import" 
                    style={styles.maxxSyncBtn} 
                  />
                  <button
                    onClick={() => setShowAutoLinkModal(true)}
                    style={styles.linkByMobileBtn}
                    title="Search by mobile number and auto-link organisation & contact"
                  >
                    <PhoneCall size={18} color="#0284c7" />
                    <span>Link by Mobile</span>
                  </button>
                  <button 
                    onClick={() => navigate('/contacts-organisations/import')} 
                    style={styles.importBtn}
                  >
                    <Upload size={18} />
                    <span>Import</span>
                  </button>
                  <button onClick={() => navigate('/contacts-organisations/new')} style={styles.createBtn}>
                    <Plus size={18} />
                    <span>New Organisation</span>
                  </button>
                </div>
              }
            />
          </div>
        </div>
      ) : (
        
        /* 2. Split Workspace Layout */
        <div className="fade-in" style={styles.fullWidth}>
          <div style={styles.rightWorkspace}>
            
            {/* Header toolbar */}
            <div style={styles.workspaceHeader}>
              <div style={styles.headerTitleGroup}>
                <button onClick={() => { setSelectedOrg(null); navigate('/contacts-organisations'); }} style={styles.backBtn} title="Back to Directory">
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
                      if (selectedOrg?.name) sessionStorage.setItem('org_name_' + selectedOrg.id, selectedOrg.name);
                    } catch (_) {}
                    const nameParam = selectedOrg?.name ? `?name=${encodeURIComponent(selectedOrg.name)}` : '';
                    navigate(`/contacts-organisations/${selectedOrg.id}/edit${nameParam}`);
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
              {(activeTab === 'summary' || activeTab === 'details') && (
                <div style={styles.tabSummaryContainer} className="fade-in">
                  
                  {/* Compact Info Grid — Basic + Statutory merged */}
                  <div style={styles.compactInfoCard}>
                    <div style={styles.compactInfoGrid}>
                      {/* Row 1 */}
                      <div><label style={styles.infoFieldLabel}>Name</label><span style={styles.infoFieldValueBold}>{selectedOrg.name || '—'}</span></div>
                      <div><label style={styles.infoFieldLabel}>Constitution</label><span style={styles.infoFieldValue}>{selectedOrg.constitution_type || '—'}</span></div>
                      <div><label style={styles.infoFieldLabel}>Org Group</label><span style={styles.infoFieldValue}>{selectedOrg.organisation_group_name || '—'}</span></div>
                      <div><label style={styles.infoFieldLabel}>Parent Org</label>
                        {selectedOrg.parent_organisation_name && selectedOrg.parent_organisation_name !== 'Primary' ? (
                          <a href={`#/contacts-organisations/${selectedOrg.parent_organisation_id || ''}/360`}
                            onClick={(e) => {
                              e.preventDefault();
                              if (selectedOrg.parent_organisation_id) {
                                navigate(`/contacts-organisations/${selectedOrg.parent_organisation_id}/360`);
                              }
                            }}
                            style={styles.parentOrgLink}
                            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f1f5f9'; e.currentTarget.style.borderColor = '#cbd5e1'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#fff'; e.currentTarget.style.borderColor = '#e2e8f0'; }}>
                            <Building2 size={12} /><span>{selectedOrg.parent_organisation_name}</span><ExternalLink size={10} style={styles.opacityHalf} />
                          </a>
                        ) : <span style={styles.infoFieldValue}>Primary</span>}
                      </div>
                      {/* Row 2 */}
                      <div><label style={styles.infoFieldLabel}>Industry</label><span style={styles.infoFieldValue}>{selectedOrg.industry_name || selectedOrg.industry || '—'}</span></div>
                      <div>
                        <label style={styles.infoFieldLabel}>Categories</label>
                        {(() => {
                          const rawCats = selectedOrg.organisation_categories || selectedOrg.organisation_category_names;
                          const cats = Array.isArray(rawCats) && rawCats.length > 0
                            ? rawCats
                            : (typeof selectedOrg.organisation_category === 'string' && selectedOrg.organisation_category !== 'N/A' && selectedOrg.organisation_category !== '—')
                              ? selectedOrg.organisation_category.split(',').map((s: string) => s.trim()).filter(Boolean)
                              : [];
                          if (cats.length === 0) {
                            return <span style={styles.infoFieldValueEmpty}>—</span>;
                          }
                          return (
                            <div style={styles.categoriesFlexWrap}>
                              {cats.map((cat: string, idx: number) => (
                                <span
                                  key={idx}
                                  style={styles.categoryPill}
                                >
                                  {cat}
                                </span>
                              ))}
                            </div>
                          );
                        })()}
                      </div>
                      <div><label style={styles.infoFieldLabel}>Business Categories</label><span style={styles.infoFieldValue}>{(Array.isArray(selectedOrg.business_categories) && selectedOrg.business_categories.length > 0) ? selectedOrg.business_categories.join(', ') : (selectedOrg.business_category_name || selectedOrg.business_category || '—')}</span></div>
                      <div><label style={styles.infoFieldLabel}>Org Type</label><span style={styles.infoFieldValue}>{selectedOrg.organisation_type_name || selectedOrg.organisation_type || '—'}</span></div>
                      {/* Row 3 */}
                      <div><label style={styles.infoFieldLabel}>GSTIN</label><span style={styles.infoFieldValueMono}>{selectedOrg.tax_number || '—'}</span></div>
                      <div><label style={styles.infoFieldLabel}>PAN</label><span style={styles.infoFieldValueMono}>{selectedOrg.registration_number || '—'}</span></div>
                      <div><label style={styles.infoFieldLabel}>Reg. Type</label>
                        <span style={styles.badgePill}>
                          {(() => { const rt = selectedOrg.reg_type || selectedOrg.registration_type; return rt && rt !== 'N/A' ? rt : 'Unregistered'; })()}
                        </span>
                      </div>
                      <div><label style={styles.infoFieldLabel}>Status</label>
                        <span style={selectedOrg.is_active ? styles.badgePillGreen : styles.badgePillRed}>
                          {selectedOrg.status || (selectedOrg.is_active ? 'Active' : 'Inactive')}
                        </span>
                      </div>
                      {/* Row 4 */}
                      <div style={styles.gridFullSpan}><label style={styles.infoFieldLabel}>Remarks</label><span style={styles.infoFieldValue}>{selectedOrg.remarks || selectedOrg.remark || '—'}</span></div>
                    </div>
                  </div>

                  {/* Contacts — clean cards */}
                  <div style={styles.contactsCardWrap}>
                    <div style={styles.contactsCardHeader}>
                      <UserCheck size={15} color="#475569" />
                      <span style={styles.contactsCardTitle}>
                        Contacts ({(contactsMap[selectedOrg.id] || []).length})
                      </span>
                    </div>
                    {!(contactsMap[selectedOrg.id] || []).length ? (
                       <div style={styles.emptyListText}>No contacts linked.</div>
                    ) : (
                      <div style={styles.contactsGrid2Col}>
                        {(contactsMap[selectedOrg.id] || []).map((contact) => (
                          <div key={contact.id} style={styles.contactCardItem} onMouseEnter={e => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.backgroundColor = '#ffffff'; }} onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.backgroundColor = '#f8fafc'; }}>
                            {/* Line 1: Name Badge */}
                            <div>
                              <a href={`#/crm/customer/${contact.id}/360`}
                                style={styles.contactNameLinkSummary}
                                onMouseEnter={(e) => { e.currentTarget.style.color = '#4f46e5'; }}
                                onMouseLeave={(e) => { e.currentTarget.style.color = '#1e293b'; }}>
                                <UserCheck size={13} color="#64748b" />
                                <span>{contact.fullName || 'N/A'}</span>
                                <ExternalLink size={10} style={styles.opacityHalf} />
                              </a>
                            </div>

                            {/* Line 2: Designation & Dept */}
                            {(contact.designation || contact.department) && (
                              <div style={styles.contactMetaRow}>
                                {contact.designation && (
                                  <span style={styles.contactDesignationText}>
                                    {contact.designation}
                                  </span>
                                )}
                                {contact.designation && contact.department && <span style={styles.contactBulletMuted}>•</span>}
                                {contact.department && (
                                  <span style={styles.contactDeptBadge}>
                                    {contact.department}
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Line 3: Phone & Quick Actions */}
                            {contact.mobileNo && (
                              <div style={styles.contactPhoneRow}>
                                <span style={styles.contactPhoneMono}>{contact.mobileNo}</span>
                                <div style={styles.contactActionsRow}>
                                  <a href={`tel:${contact.mobileNo}`} onClick={e => e.stopPropagation()} style={styles.callIconBtnSmall} onMouseEnter={e => e.currentTarget.style.backgroundColor = '#dbeafe'} onMouseLeave={e => e.currentTarget.style.backgroundColor = '#eff6ff'} title="Call Contact">
                                    <Phone size={10} />
                                  </a>
                                  <a href={`https://wa.me/${contact.mobileNo.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} style={styles.waIconBtnSmall} onMouseEnter={e => e.currentTarget.style.backgroundColor = '#dcfce7'} onMouseLeave={e => e.currentTarget.style.backgroundColor = '#f0fdf4'} title="WhatsApp Contact">
                                    <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.455 5.703 1.456h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413"/></svg>
                                  </a>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Child Organisations — clean cards */}
                  <div style={styles.contactsCardWrap}>
                    <style>{`
                      @keyframes childOrgSpin {
                        0% { transform: rotate(0deg); }
                        100% { transform: rotate(360deg); }
                      }
                      @keyframes childOrgPulse {
                        0%, 100% { opacity: 0.45; }
                        50% { opacity: 0.9; }
                      }
                    `}</style>
                    <div style={styles.cardHeaderFlexBetween}>
                      <div style={styles.flexAlignCenterGap8}>
                        <Building2 size={15} color="#475569" />
                        <span style={styles.contactsCardTitle}>
                          Child Organisations ({(childrenMap?.[selectedOrg.id] || []).length})
                        </span>
                      </div>
                      {loadingChildren && (
                        <span
                          style={styles.childOrgSpinner}
                          title="Loading..."
                        />
                      )}
                    </div>
                    {loadingChildren && !(childrenMap?.[selectedOrg.id] || []).length ? (
                      <div style={styles.contactsGrid2Col}>
                        {[1, 2].map(k => (
                          <div
                            key={k}
                            style={styles.skeletonChildCard}
                          >
                            <div style={styles.flexBetweenAlignCenter}>
                              <div style={styles.skeletonBar1} />
                              <div style={styles.skeletonBar2} />
                            </div>
                            <div style={styles.flexGap6}>
                              <div style={styles.skeletonBar3} />
                              <div style={styles.skeletonBar4} />
                            </div>
                            <div style={styles.skeletonBar5} />
                          </div>
                        ))}
                      </div>
                    ) : !(childrenMap?.[selectedOrg.id] || []).length ? (
                      <div style={styles.emptyListText}>No child organisations linked.</div>
                    ) : (
                      <div style={styles.contactsGrid2Col}>
                        {(childrenMap?.[selectedOrg.id] || []).map((child: any) => (
                          <div
                            key={child.id}
                            style={styles.childOrgCard}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleSelectOrg(child);
                            }}
                            onMouseEnter={e => {
                              e.currentTarget.style.borderColor = '#93c5fd';
                              e.currentTarget.style.backgroundColor = '#ffffff';
                              e.currentTarget.style.boxShadow = '0 2px 4px rgba(59,130,246,0.08)';
                            }}
                            onMouseLeave={e => {
                              e.currentTarget.style.borderColor = '#e2e8f0';
                              e.currentTarget.style.backgroundColor = '#f8fafc';
                              e.currentTarget.style.boxShadow = 'none';
                            }}
                            title="Click to view this child organisation"
                          >
                            {/* Line 1: Child Name & Code */}
                            <div style={styles.flexBetweenAlignCenter}>
                              <div style={styles.childOrgNameWrap}>
                                <Building2 size={13} color="#3b82f6" />
                                <span style={styles.childOrgNameText}>{child.name || 'Unnamed Organisation'}</span>
                              </div>
                              <div style={styles.flexAlignCenterGap6}>
                                {(child.code || child.organisation_code) && (
                                  <span style={styles.childOrgBadgeCode}>
                                    #{child.code || child.organisation_code}
                                  </span>
                                )}
                                <a
                                  href={`#/contacts-organisations/${child.id}/edit${child.name ? `?name=${encodeURIComponent(child.name)}` : ''}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    try {
                                      if (child.name) sessionStorage.setItem('org_name_' + child.id, child.name);
                                    } catch (_) {}
                                  }}
                                  title="Edit Child Organisation"
                                  style={styles.childOrgActionLink}
                                >
                                  <ExternalLink size={12} />
                                </a>
                              </div>
                            </div>

                            {/* Line 2: Type, Business Category, Status */}
                            <div style={styles.childOrgTagsRow}>
                              {(child.organisation_type_name || child.organisation_type) && (
                                <span style={styles.childOrgGroupBadge}>
                                  {child.organisation_type_name || child.organisation_type}
                                </span>
                              )}
                              {((Array.isArray(child.business_categories) && child.business_categories.length > 0) || child.business_category_name || child.business_category) && (
                                <span style={styles.childOrgTypeBadge}>
                                  {(Array.isArray(child.business_categories) && child.business_categories.length > 0) ? child.business_categories.join(', ') : (child.business_category_name || child.business_category)}
                                </span>
                              )}
                              <span style={child.is_active ? styles.badgePillGreen : styles.badgePillRed}>
                                {child.status || (child.is_active !== false ? 'Active' : 'Inactive')}
                              </span>
                            </div>

                            {/* Line 3: GSTIN / Primary Contact if available */}
                            {(child.tax_number || child.gstin || child.primary_contact_name || child.primary_contact_phone) && (
                              <div style={styles.childOrgMetaRow}>
                                {(child.tax_number || child.gstin) && (
                                  <span>GST: <strong style={styles.strongMutedDark}>{child.tax_number || child.gstin}</strong></span>
                                )}
                                {(child.primary_contact_name || child.primary_contact_phone) && (
                                  <span>• Contact: <strong style={styles.strongMutedDark}>{child.primary_contact_name || child.primary_contact_phone}</strong></span>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Addresses Card */}
                  <div style={styles.accordionItem}>
                    <div style={styles.accordionHeader}>
                      <h4 style={styles.accordionTitle}>Addresses</h4>
                    </div>
                    <div style={styles.accordionContent}>
                      {!(addressesMap[selectedOrg.id] || []).length ? (
                        <div style={styles.emptyListText}>No addresses linked to this organisation.</div>
                      ) : (
                        <div style={styles.grid2Col}>
                          {(addressesMap[selectedOrg.id] || []).map(addr => (
                            <div key={addr.id} style={styles.addressCard}>
                              <span style={styles.addressTypeBadge}>
                                {addr.type || 'Address'}
                              </span>
                              <span style={styles.addressLineText}>{addr.addressLine}</span>
                              {addr.area && <span style={styles.addressSubText}>{addr.area}</span>}
                              <span style={styles.addressSubText}>
                                {addr.city}, {addr.state} - {addr.pin}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Bank Information Section */}
                  <div style={styles.marginTop1rem}>
                    <BankAccountSectionDesktop
                      entityType="ORGANISATION"
                      entityId={selectedOrg.id}
                      defaultAccountHolderName={selectedOrg.name}
                    />
                  </div>

                </div>
              )}

              {/* PRODUCT SUBSCRIPTION TAB */}
              {activeTab === 'products' && (
                <div style={styles.flexColGap15} className="fade-in">
                  <div style={styles.tableCard}>
                    <div style={styles.innerPadBox}>
                      <DataTable
                        columns={productsColumns}
                        data={productsMap[selectedOrg.id] || []}
                        searchVal={productsSearch}
                        setSearchVal={setProductsSearch}
                        pageSize={productsPageSize}
                        setPageSize={setProductsPageSize}
                        currentPage={productsPage}
                        setCurrentPage={setProductsPage}
                        totalItems={(productsMap[selectedOrg.id] || []).length}
                        loading={loading}
                        onRowClick={(row) => {
                          if (row?.id) window.location.hash = `/subscriptions/${row.id}/edit`;
                        }}
                        onRefresh={() => {
                          fetchData();
                          if (selectedOrg?.id && fetchOrgSubscriptions) {
                            fetchOrgSubscriptions(selectedOrg.id);
                          }
                        }}
                        actionButton={
                          <button
                            onClick={() => {
                              window.location.hash = `/subscriptions/new?customerId=${selectedOrg.id}&customerName=${encodeURIComponent(selectedOrg.name || '')}`;
                            }}
                            style={styles.tabActionBtn}
                          >
                            <Plus size={16} /> Assign Product
                          </button>
                        }
                      />
                    </div>
                  </div>

                </div>
              )}

              {/* REWARD POINTS TAB */}
              {activeTab === 'rewards' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    <OrganisationRewardsTab
                      organisationId={selectedOrg.id}
                      organisationName={selectedOrg.name}
                    />
                  </div>
                </div>
              )}

              {/* LEADS TAB */}
              {activeTab === 'leads' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    <DataTable
                      columns={leadsColumns}
                      data={leadsMap[selectedOrg.id] || []}
                      searchVal={leadsSearch}
                      setSearchVal={setLeadsSearch}
                      pageSize={leadsPageSize}
                      setPageSize={setLeadsPageSize}
                      currentPage={leadsPage}
                      setCurrentPage={setLeadsPage}
                      totalItems={(leadsMap[selectedOrg.id] || []).length}
                      loading={loading}
                      onRefresh={fetchData}
                    />
                  </div>
                </div>
              )}

              {/* COMPANY / AGENCY TAB */}
              {activeTab === 'agencies' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    <DataTable
                      columns={agenciesColumns}
                      data={agenciesMap[selectedOrg.id] || []}
                      searchVal={agenciesSearch}
                      setSearchVal={setAgenciesSearch}
                      pageSize={agenciesPageSize}
                      setPageSize={setAgenciesPageSize}
                      currentPage={agenciesPage}
                      setCurrentPage={setAgenciesPage}
                      totalItems={(agenciesMap[selectedOrg.id] || []).length}
                      loading={loading}
                      onRefresh={fetchData}
                    />
                  </div>
                </div>
              )}

              {/* SALES ORDERS TAB */}
              {activeTab === 'sales_orders' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    <DataTable
                      columns={salesOrdersColumns}
                      data={salesOrders}
                      searchVal={salesOrdersSearch}
                      setSearchVal={setSalesOrdersSearch}
                      pageSize={salesOrdersPageSize}
                      setPageSize={setSalesOrdersPageSize}
                      currentPage={salesOrdersPage}
                      setCurrentPage={setSalesOrdersPage}
                      totalItems={salesOrders.length}
                      loading={salesOrdersLoading}
                      onRefresh={fetchSalesOrders}
                      onRowClick={(row) => navigate(`/sales-orders/${row.id}`)}
                      actionButton={
                        <MaxxSyncButton
                          accountId={selectedOrg?.internal_code || selectedOrg?.code || selectedOrg?.id}
                          onSyncTriggered={fetchSalesOrders}
                        />
                      }
                    />
                  </div>
                </div>
              )}

              {/* SALES CHALLANS TAB */}
              {activeTab === 'sales_challans' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    <DataTable
                      columns={salesChallansColumns}
                      data={salesChallans}
                      searchVal={salesChallansSearch}
                      setSearchVal={setSalesChallansSearch}
                      pageSize={salesChallansPageSize}
                      setPageSize={setSalesChallansPageSize}
                      currentPage={salesChallansPage}
                      setCurrentPage={setSalesChallansPage}
                      totalItems={salesChallans.length}
                      loading={salesChallansLoading}
                      onRefresh={fetchSalesChallans}
                    />
                  </div>
                </div>
              )}

              {/* SALES INVOICES TAB */}
              {activeTab === 'sales_invoices' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    <DataTable
                      columns={salesInvoicesColumns}
                      data={salesInvoices}
                      searchVal={salesInvoicesSearch}
                      setSearchVal={setSalesInvoicesSearch}
                      pageSize={salesInvoicesPageSize}
                      setPageSize={setSalesInvoicesPageSize}
                      currentPage={salesInvoicesPage}
                      setCurrentPage={setSalesInvoicesPage}
                      totalItems={salesInvoices.length}
                      loading={salesInvoicesLoading}
                      onRefresh={fetchSalesInvoices}
                    />
                  </div>
                </div>
              )}

              {/* PARTY LEDGER TAB */}
              {activeTab === 'party_ledger' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    <DataTable
                      columns={ledgerColumns}
                      data={ledgerLines}
                      searchVal={ledgerSearch}
                      setSearchVal={setLedgerSearch}
                      pageSize={ledgerPageSize}
                      setPageSize={setLedgerPageSize}
                      currentPage={ledgerPage}
                      setCurrentPage={setLedgerPage}
                      totalItems={ledgerLines.length}
                      loading={ledgerLoading}
                      onRefresh={fetchLedgerLines}
                    />
                  </div>
                </div>
              )}

              {/* STOCK / CONTAINER LEDGER TAB */}
              {activeTab === 'stock_ledger' && (
                <div style={styles.tableCard} className="fade-in">
                  <div style={styles.innerPadBox}>
                    {/* Summary KPI Cards */}
                    <div style={styles.kpiGrid4Col}>
                      <div style={styles.kpiBoxGray}>
                        <div style={styles.kpiLabelGray}>OPENING HOLDING</div>
                        <div style={styles.kpiValDark}>
                          {stockLedgerSummary?.opening_balance_qty || 0} <span style={styles.kpiUnitText}>Containers</span>
                        </div>
                      </div>
                      <div style={styles.kpiBoxRed}>
                        <div style={styles.kpiLabelRed}>TOTAL ISSUED (DR)</div>
                        <div style={styles.kpiValRed}>
                          +{stockLedgerSummary?.total_debit_qty || 0}
                        </div>
                      </div>
                      <div style={styles.kpiBoxGreen}>
                        <div style={styles.kpiLabelGreen}>TOTAL RETURNED (CR)</div>
                        <div style={styles.kpiValGreen}>
                          -{stockLedgerSummary?.total_credit_qty || 0}
                        </div>
                      </div>
                      <div style={styles.kpiBoxBlue}>
                        <div style={styles.kpiLabelBlue}>NET HOLDING BALANCE</div>
                        <div style={styles.kpiValBlue}>
                          {stockLedgerSummary?.closing_balance_qty || 0} <span style={styles.kpiUnitText}>Containers</span>
                        </div>
                      </div>
                    </div>

                    <DataTable
                      columns={stockLedgerColumns}
                      data={stockLedgerEntries}
                      searchVal={stockLedgerSearch}
                      setSearchVal={setStockLedgerSearch}
                      pageSize={stockLedgerPageSize}
                      setPageSize={setStockLedgerPageSize}
                      currentPage={stockLedgerPage}
                      setCurrentPage={setStockLedgerPage}
                      totalItems={stockLedgerEntries.length}
                      loading={stockLedgerLoading}
                      onRefresh={fetchStockLedger}
                    />
                  </div>
                </div>
              )}

              {/* UPDATES TAB */}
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
      )}

      {/* DRAWERS */}
      <OrganisationListDrawers
        {...props}
        selectedContactDetail={selectedContactDetail}
        setSelectedContactDetail={setSelectedContactDetail}
        selectedSubscriptionDetail={selectedSubscriptionDetail}
        setSelectedSubscriptionDetail={setSelectedSubscriptionDetail}
        licAttachmentName={licAttachmentName}
        setLicAttachmentName={setLicAttachmentName}
        setLicensesMap={props.setLicensesMap}
        styles={styles}
      />

      <AutoLinkByPhoneModal
        isOpen={showAutoLinkModal}
        onClose={() => setShowAutoLinkModal(false)}
        onLinked={fetchData}
      />
    </div>
  );
};

