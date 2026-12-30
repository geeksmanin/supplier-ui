import React from 'react';
import { UIRegistry, registerOperationalCard, registerAgent, Contacts3DIcon, Tenant3DIcon, Masters3DIcon, Settings3DIcon, CRM3DIcon } from '@geeksman/core-ui';
import { customerProfileAgentConfig, customerSelfProfileAgentConfig, staffProfileAgentConfig } from './agents';
import { fetchContactTypes, fetchContactsList } from './hooks/useContacts';
import {
  QuickGstOnboardingCard,
  BusinessOverviewCard,
  StatutoryLicenseCard,
  AddressListCard,
  ContactPersonsCard,
  BankAccountsCard,
} from './components/organisations/cards';
const lazyComp = (loader: () => Promise<Record<string, any>>, name: string) =>
  React.lazy(() => loader().then((m) => ({ default: m[name] as React.ComponentType<any> })));

const CustomerList = lazyComp(() => import('./components/customers/CustomerList'), 'CustomerList');
const Customer360 = lazyComp(() => import('./components/customers/Customer360'), 'Customer360');
const LeadPipeline = lazyComp(() => import('./components/leads/LeadPipeline'), 'LeadPipeline');
const CRMAnalyticsDashboard = lazyComp(() => import('./components/crm/CRMAnalyticsDashboard'), 'CRMAnalyticsDashboard');
const OrganisationList = lazyComp(() => import('./components/organisations/OrganisationList'), 'OrganisationList');
const OrganisationFormPage = lazyComp(() => import('./components/organisations/OrganisationFormPage'), 'OrganisationFormPage');
const OrganisationImportPage = lazyComp(() => import('./components/organisations/OrganisationImportPage'), 'OrganisationImportPage');
const ContactList = lazyComp(() => import('./components/contacts/ContactList'), 'ContactList');
const ContactFormPage = lazyComp(() => import('./components/contacts/ContactFormPage'), 'ContactFormPage');
const SupplierList = lazyComp(() => import('./components/contacts/ContactWrappers'), 'SupplierList');
const VendorList = lazyComp(() => import('./components/contacts/ContactWrappers'), 'VendorList');
const StaffList = lazyComp(() => import('./components/contacts/ContactWrappers'), 'StaffList');
const TenantProfile = lazyComp(() => import('./components/organisations/TenantProfile'), 'TenantProfile');
const EnterpriseProfile = lazyComp(() => import('./components/organisations/EnterpriseProfile'), 'EnterpriseProfile');
const OrganisationGroupsManager = lazyComp(() => import('./components/picklist/MasterManagers'), 'OrganisationGroupsManager');
const IndustriesManager = lazyComp(() => import('./components/picklist/MasterManagers'), 'IndustriesManager');
const BusinessCategoriesManager = lazyComp(() => import('./components/picklist/MasterManagers'), 'BusinessCategoriesManager');
const ConstitutionTypesManager = lazyComp(() => import('./components/picklist/MasterManagers'), 'ConstitutionTypesManager');
const OrganisationCategoriesManager = lazyComp(() => import('./components/picklist/MasterManagers'), 'OrganisationCategoriesManager');
const OrganisationTypesManager = lazyComp(() => import('./components/picklist/MasterManagers'), 'OrganisationTypesManager');
const AddressTypesManager = lazyComp(() => import('./components/picklist/MasterManagers'), 'AddressTypesManager');
const DocumentTypesManager = lazyComp(() => import('./components/picklist/MasterManagers'), 'DocumentTypesManager');
const ContactTypesManager = lazyComp(() => import('./components/picklist/MasterManagers'), 'ContactTypesManager');
const ContactsMastersPage = lazyComp(() => import('./components/picklist/ContactsMastersPage'), 'ContactsMastersPage');
const ContactsSettingsPage = lazyComp(() => import('./components/settings/ContactsSettingsPage'), 'ContactsSettingsPage');
const ContactImportPage = lazyComp(() => import('./components/contacts/ContactImportPage'), 'ContactImportPage');
const PartyLedgerList = lazyComp(() => import('./components/ledger/PartyLedgerList'), 'PartyLedgerList');
const PartyLedgerStatementPage = lazyComp(() => import('./components/ledger/PartyLedgerStatementPage'), 'PartyLedgerStatementPage');
const PartyEntryFormPage = lazyComp(() => import('./components/ledger/PartyEntryFormPage'), 'PartyEntryFormPage');

export function registerContactsModule() {
  // 1. Static Organisation Route & Aliases
  UIRegistry.registerRoute({
    path: '/contacts-organisations',
    element: React.createElement(OrganisationList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/organisations',
    element: React.createElement(OrganisationList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/organisations/:id',
    title: 'Organisation Workspace',
    element: React.createElement(OrganisationList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/organisations/:id/360',
    title: 'Organisation Workspace',
    element: React.createElement(OrganisationList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/contacts/organisations/:id',
    title: 'Organisation Workspace',
    element: React.createElement(OrganisationList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/contacts/organisations/:id/360',
    title: 'Organisation Workspace',
    element: React.createElement(OrganisationList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/organisations/:id/edit',
    element: React.createElement(OrganisationFormPage),
    isProtected: true
  });

  // Global Contacts Directory Route
  UIRegistry.registerRoute({
    path: '/contacts',
    element: React.createElement(ContactList, { role: 'ALL' as any, label: 'Contacts', endpoint: '/contacts', codePrefix: 'CNT' }),
    isProtected: true
  });

  // Contacts Import Route
  UIRegistry.registerRoute({
    path: '/contacts/import',
    title: 'Import Contacts',
    element: React.createElement(ContactImportPage),
    isProtected: true
  });

  UIRegistry.registerSearchItem({
    id: 'contacts-import',
    title: 'Import Contacts',
    description: 'Bulk import contacts and phone numbers from CSV or Excel',
    category: 'Contacts',
    keywords: ['import', 'contacts', 'csv', 'excel', 'upload', 'google contacts', 'bulk'],
    action: (navigate) => navigate('/contacts/import')
  });

  // Unified Contacts Masters Route
  UIRegistry.registerRoute({
    path: '/contacts-masters',
    title: 'Contacts Masters',
    element: React.createElement(ContactsMastersPage),
    isProtected: true
  });

  // Contacts Settings Route
  UIRegistry.registerRoute({
    path: '/contacts/settings',
    title: 'Contacts Settings',
    element: React.createElement(ContactsSettingsPage),
    isProtected: true
  });

  // Company-Wide Party Ledgers Routes (Issue #92)
  UIRegistry.registerRoute({
    path: '/contacts/party-ledgers',
    title: 'Party Ledgers',
    element: React.createElement(PartyLedgerList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/contacts/party-ledgers/new',
    title: 'Record Party Ledger Entry',
    element: React.createElement(PartyEntryFormPage, { initialMode: 'entry' }),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/contacts/party-ledgers/:organisationId',
    title: 'Party Ledger Statement',
    element: React.createElement(PartyLedgerStatementPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/contacts/party-ledgers/:organisationId/opening-balance',
    title: 'Post Party Opening Balance',
    element: React.createElement(PartyEntryFormPage, { initialMode: 'opening-balance' }),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/settings/enterprise-profile',
    title: 'Enterprise Profile',
    element: React.createElement(EnterpriseProfile),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/settings/tenant-profile',
    title: 'Enterprise Profile',
    element: React.createElement(EnterpriseProfile),
    isProtected: true
  });

  UIRegistry.registerNavItem({
    id: 'enterprise-profile',
    label: 'Enterprise Profile',
    path: '/settings/enterprise-profile',
    icon: React.createElement('svg', {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
      React.createElement('rect', { x: '4', y: '2', width: '16', height: '20', rx: '2', ry: '2' }),
      React.createElement('line', { x1: '9', y1: '22', x2: '9', y2: '16' }),
      React.createElement('line', { x1: '15', y1: '22', x2: '15', y2: '16' }),
      React.createElement('line', { x1: '9', y1: '16', x2: '15', y2: '16' }),
      React.createElement('path', { d: 'M8 6h.01' }),
      React.createElement('path', { d: 'M16 6h.01' }),
      React.createElement('path', { d: 'M8 10h.01' }),
      React.createElement('path', { d: 'M16 10h.01' })
    ),
    section: 'extended',
    parentId: 'tenant-settings'
  });

  UIRegistry.registerRoute({
    path: '/contacts-organisations/new',
    title: 'New Organisation',
    element: React.createElement(OrganisationFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/contacts-organisations/import',
    title: 'Bulk Import Organisations',
    element: React.createElement(OrganisationImportPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/contacts-organisations/:id/edit',
    title: (path, searchParams) => {
      const nameParam = searchParams?.get('name');
      if (nameParam && nameParam.trim()) {
        return nameParam.trim();
      }
      const parts = path.split('?')[0].split('/');
      const editIdx = parts.indexOf('edit');
      const id = editIdx > 0 ? parts[editIdx - 1] : '';
      if (id) {
        try {
          const cached = sessionStorage.getItem('org_name_' + id);
          if (cached && cached.trim()) return cached.trim();
        } catch (_) {}
      }
      return 'Edit Organisation';
    },
    element: React.createElement(OrganisationFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/contacts-organisations/:id',
    title: 'Organisation Workspace',
    element: React.createElement(OrganisationList),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/contacts-organisations/:id/360',
    title: 'Organisation Workspace',
    element: React.createElement(OrganisationList),
    isProtected: true
  });

  // CRM Customer 360 Route
  UIRegistry.registerRoute({
    path: '/crm/customer/:id/360',
    title: 'Customer Workspace',
    element: React.createElement(Customer360),
    isProtected: true
  });



  // CRM Analytics Route
  UIRegistry.registerRoute({
    path: '/crm/analytics',
    element: React.createElement(CRMAnalyticsDashboard),
    isProtected: true
  });



  // 2. Picklist master routes — unified ContactsMastersPage hub
  UIRegistry.registerRoute({
    path: '/contacts-masters/org-groups',
    title: 'Organisation Groups',
    element: React.createElement(ContactsMastersPage),
    isProtected: true
  });
  UIRegistry.registerRoute({
    path: '/contacts-masters/industries',
    title: 'Industries',
    element: React.createElement(ContactsMastersPage),
    isProtected: true
  });
  UIRegistry.registerRoute({
    path: '/contacts-masters/business-categories',
    title: 'Business Categories',
    element: React.createElement(ContactsMastersPage),
    isProtected: true
  });
  UIRegistry.registerRoute({
    path: '/contacts-masters/constitution-types',
    title: 'Constitution Types',
    element: React.createElement(ContactsMastersPage),
    isProtected: true
  });
  UIRegistry.registerRoute({
    path: '/contacts-masters/org-categories',
    title: 'Organisation Categories',
    element: React.createElement(ContactsMastersPage),
    isProtected: true
  });
  UIRegistry.registerRoute({
    path: '/contacts-masters/org-types',
    title: 'Organisation Types',
    element: React.createElement(ContactsMastersPage),
    isProtected: true
  });
  UIRegistry.registerRoute({
    path: '/contacts-masters/address-types',
    title: 'Address Types',
    element: React.createElement(ContactsMastersPage),
    isProtected: true
  });
  UIRegistry.registerRoute({
    path: '/contacts-masters/document-types',
    title: 'Document Types',
    element: React.createElement(ContactsMastersPage),
    isProtected: true
  });
  UIRegistry.registerRoute({
    path: '/contacts-masters/contact-types',
    title: 'Contact Types',
    element: React.createElement(ContactsMastersPage),
    isProtected: true
  });


  // 3. Static Navigation Items
  UIRegistry.registerNavItem({
    id: 'contacts-main',
    label: 'Contacts',
    path: '/contacts-organisations',
    icon: React.createElement(Contacts3DIcon),
    section: 'main',
    bgGradient: 'transparent',
    sublabel: 'People & Parties'
  });

  UIRegistry.registerNavItem({
    id: 'contacts-organisations-nav',
    label: 'Organisations',
    path: '/contacts-organisations',
    icon: React.createElement(Tenant3DIcon),
    section: 'extended',
    parentId: 'contacts-main'
  });

  UIRegistry.registerNavItem({
    id: 'contacts-directory-nav',
    label: 'Contacts',
    path: '/contacts',
    icon: React.createElement(Contacts3DIcon),
    section: 'extended',
    parentId: 'contacts-main'
  });

  // Contacts Masters Navigation Item
  UIRegistry.registerNavItem({
    id: 'contacts-masters-nav',
    label: 'Master',
    path: '/contacts-masters',
    icon: React.createElement(Masters3DIcon),
    section: 'extended',
    parentId: 'contacts-main'
  });

  // Contacts Settings Navigation Item
  UIRegistry.registerNavItem({
    id: 'contacts-settings-nav',
    label: 'Settings',
    path: '/contacts/settings',
    icon: React.createElement(Settings3DIcon),
    section: 'extended',
    parentId: 'contacts-main'
  });

  // Company-Wide Party Ledgers Navigation Items (Contacts & Accounts)
  const partyLedgerIcon = React.createElement(
    'svg',
    { width: '16', height: '16', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round' },
    React.createElement('path', { d: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20' }),
    React.createElement('path', { d: 'M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z' }),
    React.createElement('line', { x1: '8', y1: '7', x2: '16', y2: '7' }),
    React.createElement('line', { x1: '8', y1: '11', x2: '16', y2: '11' })
  );

  UIRegistry.registerNavItem({
    id: 'contacts-party-ledgers-nav',
    label: 'Party Ledgers',
    path: '/contacts/party-ledgers',
    icon: partyLedgerIcon,
    section: 'extended',
    parentId: 'contacts-main'
  });

  UIRegistry.registerNavItem({
    id: 'accounts-party-ledgers-nav',
    label: 'Party Ledgers',
    path: '/contacts/party-ledgers',
    icon: partyLedgerIcon,
    section: 'extended',
    parentId: 'accounts-main'
  });

  UIRegistry.registerSearchItem({
    id: 'search-contacts-party-ledgers',
    title: 'Party Ledgers (Company-Wide)',
    description: 'View receivable/payable balances, statements, double-entry drilldowns, and reversals across all branches',
    category: 'Contacts',
    keywords: ['party ledger', 'ledgers', 'receivable', 'payable', 'statement', 'opening balance', 'khata'],
    action: (navigate) => navigate('/contacts/party-ledgers')
  });

  UIRegistry.registerSearchItem({
    id: 'search-create-party-ledger-entry',
    title: 'Record Party Ledger Entry',
    description: 'Post a company-wide party invoice, bill, receipt, payment, or adjustment entry',
    category: 'Actions',
    keywords: ['party ledger entry', 'opening balance', 'record entry', 'debit note', 'credit note'],
    action: (navigate) => navigate('/contacts/party-ledgers/new')
  });


  // 4. Static Search Items
  UIRegistry.registerSearchItem({
    id: 'search-contacts-organisations',
    title: 'Organisations Directory',
    description: 'Manage corporate organizations, hierarchies, and statutory parameters',
    category: 'Contacts',
    keywords: ['organisations', 'organizations', 'companies', 'groups'],
    action: (navigate) => navigate('/contacts-organisations')
  });

  UIRegistry.registerSearchItem({
    id: 'search-contacts-settings',
    title: 'Contacts Settings & Defaults',
    description: 'Configure form defaults and operational settings for organisations and contacts',
    category: 'Contacts',
    keywords: ['settings', 'form defaults', 'configurations', 'defaults', 'contacts'],
    action: (navigate) => navigate('/contacts/settings')
  });

  UIRegistry.registerSearchItem({
    id: 'search-contacts-organisations-import',
    title: 'Bulk Import Organisations',
    description: 'Bulk import organisations, contacts, and addresses from Excel spreadsheet template',
    category: 'Contacts',
    keywords: ['import organisations', 'bulk import', 'excel import', 'organisations import', 'csv import'],
    action: (navigate) => navigate('/contacts-organisations/import')
  });

  UIRegistry.registerSearchItem({
    id: 'search-contacts-maxx-import',
    title: 'Import Maxx Organisations',
    description: 'Bulk import and synchronize organizations from MaxxERP export archive file',
    category: 'Integrations',
    keywords: ['maxx', 'maxxerp', 'import', 'sync', 'organisations', 'parties', 'bulk import', 'accounts'],
    action: (navigate) => navigate('/contacts-organisations?openMaxxImport=true')
  });

  UIRegistry.registerSearchItem({
    id: 'search-contacts-masters-org-groups',
    title: 'Organisation Groups',
    description: 'Configure organization group classifications',
    category: 'Contacts',
    keywords: ['organisation groups', 'groups', 'masters'],
    action: (navigate) => navigate('/contacts-masters/org-groups')
  });

  UIRegistry.registerSearchItem({
    id: 'search-contacts-masters-industries',
    title: 'Industries',
    description: 'Configure industry classifications',
    category: 'Contacts',
    keywords: ['industries', 'industry', 'masters'],
    action: (navigate) => navigate('/contacts-masters/industries')
  });

  UIRegistry.registerSearchItem({
    id: 'search-contacts-masters-business-categories',
    title: 'Business Categories',
    description: 'Configure business sector classifications',
    category: 'Contacts',
    keywords: ['business categories', 'sector', 'masters'],
    action: (navigate) => navigate('/contacts-masters/business-categories')
  });

  UIRegistry.registerSearchItem({
    id: 'search-contacts-masters-constitution-types',
    title: 'Constitution Types',
    description: 'Configure legal constitution classification masters',
    category: 'Contacts',
    keywords: ['constitution', 'legal', 'masters'],
    action: (navigate) => navigate('/contacts-masters/constitution-types')
  });

  UIRegistry.registerSearchItem({
    id: 'search-contacts-masters-org-categories',
    title: 'Organisation Categories',
    description: 'Configure corporate category masters',
    category: 'Contacts',
    keywords: ['organisation categories', 'categories', 'masters'],
    action: (navigate) => navigate('/contacts-masters/org-categories')
  });

  UIRegistry.registerSearchItem({
    id: 'search-contacts-masters-org-types',
    title: 'Organisation Types',
    description: 'Configure corporate types masters',
    category: 'Contacts',
    keywords: ['organisation types', 'types', 'masters'],
    action: (navigate) => navigate('/contacts-masters/org-types')
  });

  UIRegistry.registerSearchItem({
    id: 'search-contacts-masters-address-types',
    title: 'Address Types',
    description: 'Configure address types classification masters',
    category: 'Contacts',
    keywords: ['address types', 'address', 'masters'],
    action: (navigate) => navigate('/contacts-masters/address-types')
  });

  UIRegistry.registerSearchItem({
    id: 'search-contacts-masters-document-types',
    title: 'Document Types',
    description: 'Configure file attachment and mandatory document classification masters',
    category: 'Contacts',
    keywords: ['document types', 'documents', 'attachments', 'masters'],
    action: (navigate) => navigate('/contacts-masters/document-types')
  });

  UIRegistry.registerSearchItem({
    id: 'search-contacts-masters-contact-types',
    title: 'Contact Types',
    description: 'Configure contact type classification masters',
    category: 'Contacts',
    keywords: ['contact types', 'masters', 'roles'],
    action: (navigate) => navigate('/contacts-masters/contact-types')
  });


  // Attempt to load dynamic contact types in background if token already available
  setTimeout(loadDynamicContactTypes, 0);

  // Re-trigger dynamic nav loading right after login (token becomes available)
  window.addEventListener('storage', (e) => {
    if (e.key === 'app_login_event') {
      loadDynamicContactTypes(true);
    }
  });

  UIRegistry.registerRoute({
    path: '/contacts/new',
    title: (_path, searchParams) => {
      const role = (searchParams.get('role') || 'CUSTOMER').toUpperCase();
      const label = role === 'CUSTOMER' ? 'Customer' : role === 'SUPPLIER' ? 'Supplier' : role === 'VENDOR' ? 'Vendor' : role === 'EMPLOYEE' ? 'Staff' : 'Contact';
      return `New ${label}`;
    },
    element: React.createElement(ContactFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/contacts/employees/new',
    title: 'New Staff Contact',
    element: React.createElement(ContactFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/contacts/staff/new',
    title: 'New Staff Contact',
    element: React.createElement(ContactFormPage),
    isProtected: true
  });

  UIRegistry.registerRoute({
    path: '/contacts/:id/edit',
    title: (path, searchParams) => {
      const role = (searchParams.get('role') || 'CUSTOMER').toUpperCase();
      const label = role === 'CUSTOMER' ? 'Customer' : role === 'SUPPLIER' ? 'Supplier' : role === 'VENDOR' ? 'Vendor' : role === 'EMPLOYEE' ? 'Staff' : 'Contact';
      const parts = path.split('?')[0].split('/');
      const editIdx = parts.indexOf('edit');
      const id = editIdx > 0 ? parts[editIdx - 1] : '';
      return `Edit ${label} #${id}`;
    },
    element: React.createElement(ContactFormPage),
    isProtected: true
  });

  // Register static main CRM navigation item
  UIRegistry.registerNavItem({
    id: 'crm-main',
    label: 'CRM',
    path: '/crm/leads',
    icon: React.createElement(CRM3DIcon),
    section: 'main',
    bgGradient: 'transparent',
    sublabel: 'Customer Relations'
  });

  // Register static sidebar nav item for CRM Leads
  UIRegistry.registerNavItem({
    id: 'crm-leads-nav',
    label: 'Lead Pipeline',
    path: '/crm/leads',
    icon: React.createElement('svg', {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
      React.createElement('path', { d: 'M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' }),
      React.createElement('circle', { cx: '9', cy: '7', r: '4' }),
      React.createElement('polyline', { points: '16 11 18 13 22 9' })
    ),
    section: 'extended',
    parentId: 'crm-main'
  });

  // Register static sidebar nav item for CRM Enquiries
  UIRegistry.registerNavItem({
    id: 'crm-enquiries-nav',
    label: 'Enquiries',
    path: '/sales-enquiries',
    icon: React.createElement('svg', {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
      React.createElement('path', { d: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' })
    ),
    section: 'extended',
    parentId: 'crm-main'
  });

  // Register static sidebar nav item for CRM Analytics
  UIRegistry.registerNavItem({
    id: 'crm-analytics-nav',
    label: 'CRM Analytics',
    path: '/crm/analytics',
    icon: React.createElement('svg', {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
      React.createElement('line', { x1: '18', y1: '20', x2: '18', y2: '10' }),
      React.createElement('line', { x1: '12', y1: '20', x2: '12', y2: '4' }),
      React.createElement('line', { x1: '6', y1: '20', x2: '6', y2: '14' })
    ),
    section: 'extended',
    parentId: 'crm-main'
  });

  // Register static search item for Contacts
  UIRegistry.registerSearchItem({
    id: 'search-contacts-directory',
    title: 'Contacts Directory',
    description: 'Manage all contacts including customers, vendors, staff, and custom types',
    category: 'Contacts',
    keywords: ['contacts', 'directory', 'customers', 'vendors', 'employees', 'staff', 'agents', 'drivers'],
    action: (navigate) => navigate('/contacts')
  });

  // Register static search item for CRM Leads
  UIRegistry.registerSearchItem({
    id: 'search-crm-leads',
    title: 'Lead Pipeline',
    description: 'Track CRM sales leads, pipeline stages, and customer conversions',
    category: 'CRM',
    keywords: ['leads', 'pipeline', 'deals', 'opportunities', 'conversions'],
    action: (navigate) => navigate('/crm/leads')
  });

  // Register static search item for CRM Enquiries
  UIRegistry.registerSearchItem({
    id: 'search-crm-enquiries',
    title: 'Enquiries',
    description: 'Manage sales enquiries and prospect requests',
    category: 'CRM',
    keywords: ['enquiries', 'enquiry', 'sales', 'prospects', 'leads'],
    action: (navigate) => navigate('/sales-enquiries')
  });

  // Register static search item for CRM Analytics
  UIRegistry.registerSearchItem({
    id: 'search-crm-analytics',
    title: 'CRM Analytics',
    description: 'View CRM relationship performance metrics and system live telemetry',
    category: 'CRM',
    keywords: ['analytics', 'observatory', 'dashboard', 'logs', 'metrics', 'sla'],
    action: (navigate) => navigate('/crm/analytics')
  });


  // Register creation quick action items
  UIRegistry.registerSearchItem({
    id: 'search-create-organisation',
    title: 'New Organisation',
    description: 'Register a new organisation with statutory, contact, and address details',
    category: 'Actions',
    keywords: ['create organisation', 'add organisation', 'new organisation', 'create organization', 'new organization', 'register organisation'],
    action: (navigate) => navigate('/contacts-organisations/new')
  });

  UIRegistry.registerSearchItem({
    id: 'search-create-contact',
    title: 'New Contact / Customer',
    description: 'Add a new customer, vendor, or contact person',
    category: 'Actions',
    keywords: ['create customer', 'new customer', 'create contact', 'new contact', 'add customer', 'add contact'],
    action: (navigate) => navigate('/contacts/new')
  });

  UIRegistry.registerSearchItem({
    id: 'search-create-address-type',
    title: 'Create Address Type',
    description: 'Manage address type master configurations',
    category: 'Contacts',
    keywords: ['create address type', 'new address type', 'address types', 'create address', 'new address'],
    action: (navigate) => navigate('/contacts-masters/address-types')
  });

  UIRegistry.registerSearchItem({
    id: 'search-create-organisation-group',
    title: 'Create Organisation Group',
    description: 'Manage organisation group classifications',
    category: 'Contacts',
    keywords: ['create organisation group', 'new organisation group', 'organisation groups'],
    action: (navigate) => navigate('/contacts-masters/org-groups')
  });

  UIRegistry.registerSearchItem({
    id: 'search-create-industry',
    title: 'Create Industry',
    description: 'Manage industry classifications',
    category: 'Contacts',
    keywords: ['create industry', 'new industry', 'industries'],
    action: (navigate) => navigate('/contacts-masters/industries')
  });

  UIRegistry.registerSearchItem({
    id: 'search-create-business-category',
    title: 'Create Business Category',
    description: 'Manage business sector classifications',
    category: 'Contacts',
    keywords: ['create business category', 'new business category', 'business categories'],
    action: (navigate) => navigate('/contacts-masters/business-categories')
  });

  UIRegistry.registerSearchItem({
    id: 'search-create-constitution-type',
    title: 'Create Constitution Type',
    description: 'Manage legal constitution classification masters',
    category: 'Contacts',
    keywords: ['create constitution type', 'new constitution type', 'constitution types', 'create constitution', 'new constitution'],
    action: (navigate) => navigate('/contacts-masters/constitution-types')
  });

  UIRegistry.registerSearchItem({
    id: 'search-create-document-type',
    title: 'Create Document Type',
    description: 'Configure file attachment and mandatory document classification masters',
    category: 'Contacts',
    keywords: ['create document type', 'new document type', 'document types', 'create document', 'new document'],
    action: (navigate) => navigate('/contacts-masters/document-types')
  });

  // Pluggable Business Profile Operational Cards (Rule 15 & AGENTS.md Agent System)
  registerOperationalCard('quick_gst_onboarding', QuickGstOnboardingCard as any);
  registerOperationalCard('business_overview', BusinessOverviewCard as any);
  registerOperationalCard('statutory_licenses', StatutoryLicenseCard as any);
  registerOperationalCard('address_list', AddressListCard as any);
  registerOperationalCard('contact_persons', ContactPersonsCard as any);
  registerOperationalCard('bank_accounts', BankAccountsCard as any);

  // Pluggable Business & Self-Profile Management Agents
  registerAgent(customerProfileAgentConfig);
  registerAgent(customerSelfProfileAgentConfig);
  registerAgent(staffProfileAgentConfig);

  UIRegistry.registerCoreDataBridge({
    fetchContacts: async () => {
      const data = await fetchContactsList({ limit: 1000 });
      return Array.isArray(data) ? data : [];
    },
  });
}

let isLoaded = false;
let registeredNavIds: string[] = [];
export async function loadDynamicContactTypes(force = false) {
  if (isLoaded && !force) return;
  if (force) {
    isLoaded = false;
    registeredNavIds.forEach(id => UIRegistry.unregisterNavItem(id));
    registeredNavIds = [];
  }
  const token = localStorage.getItem('token');
  if (!token) return;
  try {
    const items = await fetchContactTypes({ status: 'ACTIVE', limit: 100 });
    if (!items || items.length === 0) return;

    // Unregister any previous static registration to prevent duplicate paths
    UIRegistry.unregisterRoute('/contacts/vendors');
    UIRegistry.unregisterNavItem('contacts-vendors-nav');

    items.forEach((item: any) => {
      const code = item.code.toUpperCase();
      const label = item.name;
      const path = `/contacts/${code.toLowerCase()}`;

      // Register route dynamically so direct URLs function without polluting the sidebar
      UIRegistry.registerRoute({
        path,
        element: React.createElement(ContactList, {
          role: code as any,
          label,
          endpoint: `/contacts/${code.toLowerCase()}s`,
          codePrefix: code.slice(0, 4),
          contactType: code
        }),
        isProtected: true
      });
    });

    isLoaded = true;
  } catch (err) {
    console.error('Failed to load dynamic contact types:', err);
  }
}
