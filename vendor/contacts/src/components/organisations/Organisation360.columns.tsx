import React from 'react';
import { styles } from './OrganisationList.desktop.styles';
import {
  Plus, Eye, Edit2, Trash2, Mail, Phone, ExternalLink, Download, ShieldCheck, Key
} from 'lucide-react';
import type {
  Organisation, Contact, ProductSubscription, License, Address, Lead, AgencyRelation
} from './OrganisationList.types';

export const getOrganisation360Columns = (ctx: any) => {
  const {
    selectedOrg,
    setSelectedContactDetail,
    handleDeleteContact,
    setSelectedSubscriptionDetail,
    setSelectedProductOrgId,
    setEditingProductId,
    setProductId,
    setProductPlan,
    setProductBillingCycle,
    setProductAmount,
    setProductPurchaseDate,
    setProductExpiryDate,
    setProductIsActive,
    setShowAssignProductDrawer,
    handleDeleteSubscription,
    setSelectedLicenseOrgId,
    setEditingLicenseId,
    setLicProductId,
    setLicKey,
    setLicSeats,
    setLicExpiresAt,
    setLicNotes,
    setShowCreateLicenseDrawer,
    handleDeleteLicense,
    setSelectedAddressOrgId,
    setEditingAddressId,
    setAddrType,
    setAddrLine1,
    setAddrLine2,
    setAddrCity,
    setAddrState,
    setAddrPincode,
    setAddrCountry,
    setAddrIsPrimary,
    setShowAddAddressDrawer,
    handleDeleteAddress,
    subscriptionsMap,
    onNavigate,
  } = ctx;


  return {
    contactsColumns,
    productsColumns,
    licensesColumns,
    addressesColumns,
    leadsColumns,
    agenciesColumns,
    salesOrdersColumns,
    salesChallansColumns,
    salesInvoicesColumns,
    ledgerColumns,
    stockLedgerColumns,
  };
};
