import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function useOrganisationListSubTabs() {
  const navigate = useNavigate();
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);
  const [licAttachmentName, setLicAttachmentName] = useState<string>('');
  const [showAutoLinkModal, setShowAutoLinkModal] = useState(false);

  const [contactsSearch, setContactsSearch] = useState('');
  const [contactsPage, setContactsPage] = useState(1);
  const [contactsPageSize, setContactsPageSize] = useState(10);

  const [productsSearch, setProductsSearch] = useState('');
  const [productsPage, setProductsPage] = useState(1);
  const [productsPageSize, setProductsPageSize] = useState(10);

  const [licensesSearch, setLicensesSearch] = useState('');
  const [licensesPage, setLicensesPage] = useState(1);
  const [licensesPageSize, setLicensesPageSize] = useState(10);

  const [addressesSearch, setAddressesSearch] = useState('');
  const [addressesPage, setAddressesPage] = useState(1);
  const [addressesPageSize, setAddressesPageSize] = useState(10);

  const [leadsSearch, setLeadsSearch] = useState('');
  const [leadsPage, setLeadsPage] = useState(1);
  const [leadsPageSize, setLeadsPageSize] = useState(10);

  const [agenciesSearch, setAgenciesSearch] = useState('');
  const [agenciesPage, setAgenciesPage] = useState(1);
  const [agenciesPageSize, setAgenciesPageSize] = useState(10);

  const [salesOrdersSearch, setSalesOrdersSearch] = useState('');
  const [salesOrdersPage, setSalesOrdersPage] = useState(1);
  const [salesOrdersPageSize, setSalesOrdersPageSize] = useState(10);

  const [salesInvoicesSearch, setSalesInvoicesSearch] = useState('');
  const [salesInvoicesPage, setSalesInvoicesPage] = useState(1);
  const [salesInvoicesPageSize, setSalesInvoicesPageSize] = useState(10);

  const [salesChallansSearch, setSalesChallansSearch] = useState('');
  const [salesChallansPage, setSalesChallansPage] = useState(1);
  const [salesChallansPageSize, setSalesChallansPageSize] = useState(10);

  const [ledgerSearch, setLedgerSearch] = useState('');
  const [ledgerPage, setLedgerPage] = useState(1);
  const [ledgerPageSize, setLedgerPageSize] = useState(10);

  const [stockLedgerSearch, setStockLedgerSearch] = useState('');
  const [stockLedgerPage, setStockLedgerPage] = useState(1);
  const [stockLedgerPageSize, setStockLedgerPageSize] = useState(10);

  const saveOrgNameToSession = (id: string, orgName?: string) => {
    try {
      if (orgName) sessionStorage.setItem('org_name_' + id, orgName);
    } catch {
      // ignore storage errors
    }
  };

  const isPlatformTenant = () => {
    try {
      return localStorage.getItem('tenant_code') === 'platform';
    } catch {
      return false;
    }
  };

  return {
    navigate,
    selectedOrgId, setSelectedOrgId,
    licAttachmentName, setLicAttachmentName,
    showAutoLinkModal, setShowAutoLinkModal,
    contactsSearch, setContactsSearch, contactsPage, setContactsPage, contactsPageSize, setContactsPageSize,
    productsSearch, setProductsSearch, productsPage, setProductsPage, productsPageSize, setProductsPageSize,
    licensesSearch, setLicensesSearch, licensesPage, setLicensesPage, licensesPageSize, setLicensesPageSize,
    addressesSearch, setAddressesSearch, addressesPage, setAddressesPage, addressesPageSize, setAddressesPageSize,
    leadsSearch, setLeadsSearch, leadsPage, setLeadsPage, leadsPageSize, setLeadsPageSize,
    agenciesSearch, setAgenciesSearch, agenciesPage, setAgenciesPage, agenciesPageSize, setAgenciesPageSize,
    salesOrdersSearch, setSalesOrdersSearch, salesOrdersPage, setSalesOrdersPage, salesOrdersPageSize, setSalesOrdersPageSize,
    salesInvoicesSearch, setSalesInvoicesSearch, salesInvoicesPage, setSalesInvoicesPage, salesInvoicesPageSize, setSalesInvoicesPageSize,
    salesChallansSearch, setSalesChallansSearch, salesChallansPage, setSalesChallansPage, salesChallansPageSize, setSalesChallansPageSize,
    ledgerSearch, setLedgerSearch, ledgerPage, setLedgerPage, ledgerPageSize, setLedgerPageSize,
    stockLedgerSearch, setStockLedgerSearch, stockLedgerPage, setStockLedgerPage, stockLedgerPageSize, setStockLedgerPageSize,
    saveOrgNameToSession,
    isPlatformTenant,
  };
}
