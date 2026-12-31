export { registerContactsModule, loadDynamicContactTypes } from './register';
export { CustomerList } from './components/customers/CustomerList';
export { Customer360 } from './components/customers/Customer360';
export { LeadPipeline } from './components/leads/LeadPipeline';
export { OrganisationList } from './components/organisations/OrganisationList';
export { OrganisationFormPage } from './components/organisations/OrganisationFormPage';
export { OrganisationFormPageDesktop } from './components/organisations/OrganisationFormPage.desktop';
export { OrganisationFormPageMobile } from './components/organisations/OrganisationFormPage.mobile';
export { OrganisationLogoUpload } from './components/organisations/OrganisationLogoUpload';
export type { OrganisationFormPageProps, OrganisationFormPageDesktopProps } from './components/organisations/OrganisationFormPage.types';
export { SupplierList, VendorList, StaffList } from './components/contacts/ContactWrappers';
export { OrganisationCreateDrawer } from './components/organisations/OrganisationCreateDrawer';
export { EnterpriseProfile } from './components/organisations/EnterpriseProfile';
export { TenantProfile } from './components/organisations/TenantProfile';
export { OrganisationImportDialog } from './components/organisations/OrganisationImportDialog';
export { OrganisationImportPage } from './components/organisations/OrganisationImportPage';
export { ContactsMastersPage } from './components/picklist/ContactsMastersPage';
export { MaxxSyncButton } from './components/MaxxSyncButton';
export { Organisation360Skeleton } from './components/organisations/Organisation360Skeleton';
export { ContactImportPage } from './components/contacts/ContactImportPage';
export { ContactImportPageDesktop } from './components/contacts/ContactImportPage.desktop';
export { ContactImportPageMobile } from './components/contacts/ContactImportPage.mobile';
export * from './components/contacts/ContactImportTables';
export { AutoLinkByPhoneModal } from './components/contacts/AutoLinkByPhoneModal';
export { OrganisationRewardsTab } from './components/organisations/OrganisationRewardsTab';
export { BankAccountSection, BankAccountSectionDesktop, BankAccountSectionMobile } from './components/common/BankAccountSection';
export type { BankAccountItem, BankAccountSectionProps } from './components/common/BankAccount.types';
export { OrganisationSelect, formatOrganisationLocation, getOrganisationPrimaryContact } from './components/organisations/OrganisationSelect';
export type { OrganisationSelectProps } from './components/organisations/OrganisationSelect';
export { useOrganisations } from './components/organisations/useOrganisationsView';
export type { UseOrganisationsOptions, UseOrganisationsReturn } from './components/organisations/useOrganisationsView';
export type { Organisation, OrganisationAddress, OrganisationContact, OrganisationBaseFilter, UpsertOrganisationOptions } from './components/organisations/types';
export * from './components/organisations';
export { useCustomerContacts } from './hooks/useCustomerContacts';
export { useContacts } from './hooks/useContacts';
export { useMaxxERP } from './hooks/useMaxxERP';
export { fetchPostalCodeDetails, fetchPostalStates } from './services/postalService';
export type { PostalCodeDetails, PostalArea, PostalCodeQueryOptions } from './services/postalService';
export { usePostalCode } from './hooks/usePostalCode';
export type { UsePostalCodeOptions, UsePostalCodeReturn } from './hooks/usePostalCode';
export { useCustomerOrganisations } from './hooks/useCustomerOrganisations';
export type {
  CustomerAddress,
  CustomerLoginPayload,
  CustomerProfileData,
  CustomerProfileUpdatePayload,
} from './hooks/useCustomerContacts';
export * from './components/contacts/CustomerSelfProfileAgent';
export { UnifiedAuthCard } from './components/auth/UnifiedAuthCard';
export type {
  CustomerLoginViewProps,
  CustomerAuthMode,
  CustomerFlowStep,
  CustomerLoginMethod,
} from './components/auth/UnifiedAuthCard.types';
export {
  CustomerPasswordStep,
  CustomerSwitchToPasswordBtn,
  type CustomerPasswordStepProps,
  type CustomerSwitchToPasswordBtnProps,
} from './components/auth/CustomerPasswordStep';
export {
  useContactsAuth,
  identifyCustomer,
  loginCustomer,
  logoutCustomer,
  loginVendor,
  logoutVendor,
  loginSupplier,
  logoutSupplier,
} from './hooks/useContactsAuth';
export type {
  ContactsLoginPayload,
  ContactsLoginResult,
  CustomerIdentifyPayload,
  CustomerIdentifyResult,
  CustomerAuthPolicy,
} from './hooks/useContactsAuth';
export * from './components/gst/GstCaptchaModal';
export * from './agents';
export { usePartyLedger } from './hooks/usePartyLedger';
export {
  useOrganisationBankAccounts,
  type OrganisationBankAccount,
  type UseOrganisationBankAccountsReturn,
} from './hooks/useOrganisationBankAccounts';
export { PartyLedgerList } from './components/ledger/PartyLedgerList';
export { PartyLedgerStatementPage } from './components/ledger/PartyLedgerStatementPage';
export { PartyEntryFormPage } from './components/ledger/PartyEntryFormPage';
export { VoucherEntriesDrawer } from './components/ledger/VoucherEntriesDrawer';
export * from './components/ledger/partyLedger.types';
export {
  useQuickCustomer,
  useQuickCustomerForm,
  type QuickCustomerPartyOption,
  type QuickCustomerCreatePayload,
} from './hooks/useQuickCustomer';
export { QuickCustomerModal } from './components/quick-customer/QuickCustomerModal';
export type {
  QuickCustomerFieldConfig,
  QuickCustomerModalProps,
} from './components/quick-customer/QuickCustomerModal.types';


export {
  useServiceBranch,
  resolvePortalServiceBranch,
  type ServiceBranchSource,
  type ServiceBranchInput,
  type ServiceBranchResult,
} from './hooks/useServiceBranch';
export { QuickOrganisationModal } from './components/quick-organisation/QuickOrganisationModal';
export type {
  QuickOrganisationModalProps,
  QuickOrganisationFieldConfig,
  QuickOrganisationInitialValues,
  QuickOrganisationLockedContext,
} from './components/quick-organisation/QuickOrganisationModal.types';
export { useQuickOrganisationForm, resolveQuickOrganisationFieldConfig } from './hooks/useQuickOrganisationForm';
export { QuickContactModal } from './components/quick-contact/QuickContactModal';
export type {
  QuickContactModalProps,
  QuickContactFieldConfig,
  QuickContactInitialValues,
  QuickContactLockedContext,
} from './components/quick-contact/QuickContactModal.types';
export { useQuickContactForm } from './hooks/useQuickContactForm';
export { useCRMLeads } from './hooks/useCRMLeads';

import { registerQuickModalRenderer } from '@geeksman/core-ui';
import { QuickOrganisationModal } from './components/quick-organisation/QuickOrganisationModal';
import { QuickContactModal } from './components/quick-contact/QuickContactModal';

try {
  registerQuickModalRenderer('organisation', QuickOrganisationModal as any);
  registerQuickModalRenderer('contact', QuickContactModal as any);
} catch {
  // Graceful no-op in isolated test contexts
}
