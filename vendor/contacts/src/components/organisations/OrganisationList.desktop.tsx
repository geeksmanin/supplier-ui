import React from 'react';
import { styles } from './OrganisationList.desktop.styles';
import type { OrganisationListProps } from './OrganisationList.types';
import { Organisation360Skeleton } from './Organisation360Skeleton';
import { DataTable, CopyIcon, WhatsAppIcon } from '@geeksman/core-ui';
import { OrganisationListDrawers } from './OrganisationListDrawers';
import { MaxxSyncButton } from '../MaxxSyncButton';
import { AutoLinkByPhoneModal } from '../contacts/AutoLinkByPhoneModal';
import { Plus, Phone, PhoneCall, Upload, Eye, Edit2, Trash2 } from 'lucide-react';
import { getOrganisationCoreSubColumns } from './OrganisationSubTabColumnsA';
import { getOrganisationSalesSubColumns } from './OrganisationSubTabColumnsB';
import { getOrganisationLeadAgencyColumns } from './OrganisationSubTabColumnsC';
import { Organisation360HeaderAndSummary } from './Organisation360SummaryTab';
import { Organisation360DataTabs } from './Organisation360DataTabs';

export const OrganisationListDesktop: React.FC<OrganisationListProps & { sub?: any }> = (props) => {
  const sub = props.sub || {};
  const { navigate, licAttachmentName, setLicAttachmentName, showAutoLinkModal, setShowAutoLinkModal } = sub;
  const {
    selectedOrg, setSelectedOrg, routeOrgId, routeOrgLoading,
    childrenMap, loadingChildren, activeTab, setActiveTab,
    organisations, columnFilters, setColumnFilters, sortConfig, setSortConfig,
    loading, search, setSearch, openAccordions, setOpenAccordions,
    setShowContactDrawer, setShowLicenseDrawer, setShowAddressDrawer,
    groups, industries, categories,
    isBasicEditing, setIsBasicEditing, isMailingEditing, setIsMailingEditing,
    isStatutoryEditing, setIsStatutoryEditing, tempBasic, setTempBasic, tempMailing, setTempMailing, tempStatutory, setTempStatutory,
    selectedContactDetail, setSelectedContactDetail, selectedSubscriptionDetail, setSelectedSubscriptionDetail,
    contactsMap, productsMap, licensesMap, addressesMap, leadsMap, agenciesMap, activitiesMap,
    salesOrders = [], salesInvoices = [], salesChallans = [], ledgerLines = [],
    salesOrdersLoading = false, salesInvoicesLoading = false, salesChallansLoading = false, ledgerLoading = false,
    stockLedgerEntries = [], stockLedgerSummary = {}, stockLedgerLoading = false,
    fetchStockLedger, fetchSalesChallans,
    setEditingLicenseId, setLicType, setLicHeading, setLicNumber, setLicProduct, setLicValidUpto, setLicIssueDate, setLicStatus,
    setEditingAddressId, setAddrType, setAddrLine, setAddrArea, setAddrPin, setAddrCity, setAddrState, setAddrPhone, setAddrEmail,
    fetchData, fetchOrgSubscriptions, handleDeleteOrg, handleDeleteContact, handleDeleteSubscription,
    handleDeleteLicense, handleDeleteAddress, getRenewalAmount, handleSelectOrg,
    handleSaveBasicAccordion, handleSaveMailingAccordion, handleSaveStatutoryAccordion,
    showToast, currentPage, setCurrentPage, pageSize, setPageSize, totalItems,
    fetchSalesOrders, fetchSalesInvoices, fetchLedgerLines,
    activeBranch, availableBranches, isMultiBranch, handleOpenEditOrg, setAddressesMap,
  } = props;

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
              <CopyIcon size={13} />
            </button>
          )}
        </div>
      </div>
    );
  };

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
              <WhatsAppIcon size={14} />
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

  const coreCols = selectedOrg
    ? getOrganisationCoreSubColumns({
        selectedOrg, setSelectedContactDetail, setSelectedSubscriptionDetail,
        handleDeleteContact, handleDeleteSubscription, handleDeleteLicense, handleDeleteAddress,
        setEditingLicenseId, setLicType, setLicHeading, setLicNumber, setLicProduct,
        setLicValidUpto, setLicIssueDate, setLicStatus, setShowLicenseDrawer,
        setEditingAddressId, setAddrType, setAddrLine, setAddrArea, setAddrPin,
        setAddrCity, setAddrState, setAddrPhone, setAddrEmail, setShowAddressDrawer,
        setAddressesMap, showToast,
        onNavigate: navigate,
      })
    : { contactsColumns: [], productsColumns: [], licensesColumns: [], addressesColumns: [] };

  const salesCols = getOrganisationSalesSubColumns(navigate);
  const leadAgencyCols = getOrganisationLeadAgencyColumns(selectedOrg);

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
              onExportAll={onExportAll}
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
                    onClick={() => onNavigate?.('/contacts-organisations/import')} 
                    style={styles.importBtn}
                  >
                    <Upload size={18} />
                    <span>Import</span>
                  </button>
                  <button onClick={() => onNavigate?.('/contacts-organisations/new')} style={styles.createBtn}>
                    <Plus size={18} />
                    <span>New Organisation</span>
                  </button>
                </div>
              }
            />
          </div>
        </div>
      ) : (
        <Organisation360HeaderAndSummary
          selectedOrg={selectedOrg} setSelectedOrg={setSelectedOrg} activeTab={activeTab} setActiveTab={setActiveTab}
          organisations={organisations} childrenMap={childrenMap} loadingChildren={loadingChildren}
          openAccordions={openAccordions} setOpenAccordions={setOpenAccordions}
          isBasicEditing={isBasicEditing} setIsBasicEditing={setIsBasicEditing}
          isMailingEditing={isMailingEditing} setIsMailingEditing={setIsMailingEditing}
          isStatutoryEditing={isStatutoryEditing} setIsStatutoryEditing={setIsStatutoryEditing}
          tempBasic={tempBasic} setTempBasic={setTempBasic} tempMailing={tempMailing} setTempMailing={setTempMailing}
          tempStatutory={tempStatutory} setTempStatutory={setTempStatutory}
          contactsMap={contactsMap} licensesMap={licensesMap} addressesMap={addressesMap}
          groups={groups} industries={industries} categories={categories}
          setShowContactDrawer={setShowContactDrawer} setShowLicenseDrawer={setShowLicenseDrawer} setShowAddressDrawer={setShowAddressDrawer}
          handleDeleteOrg={handleDeleteOrg} handleSaveBasicAccordion={handleSaveBasicAccordion}
          handleSaveMailingAccordion={handleSaveMailingAccordion} handleSaveStatutoryAccordion={handleSaveStatutoryAccordion}
          handleSelectOrg={handleSelectOrg} getRenewalAmount={getRenewalAmount}
          fetchData={fetchData} showToast={showToast} renderField={renderField}
          onNavigate={navigate} saveOrgNameToSession={sub.saveOrgNameToSession} isPlatformTenant={sub.isPlatformTenant}
        >
          <Organisation360DataTabs
            selectedOrg={selectedOrg} activeTab={activeTab} loading={loading}
            fetchData={fetchData} fetchOrgSubscriptions={fetchOrgSubscriptions}
            productsMap={productsMap} leadsMap={leadsMap} agenciesMap={agenciesMap} activitiesMap={activitiesMap}
            salesOrders={salesOrders} salesOrdersLoading={salesOrdersLoading} fetchSalesOrders={fetchSalesOrders}
            salesChallans={salesChallans} salesChallansLoading={salesChallansLoading} fetchSalesChallans={fetchSalesChallans}
            salesInvoices={salesInvoices} salesInvoicesLoading={salesInvoicesLoading} fetchSalesInvoices={fetchSalesInvoices}
            ledgerLines={ledgerLines} ledgerLoading={ledgerLoading} fetchLedgerLines={fetchLedgerLines}
            stockLedgerEntries={stockLedgerEntries} stockLedgerSummary={stockLedgerSummary} stockLedgerLoading={stockLedgerLoading} fetchStockLedger={fetchStockLedger}
            {...coreCols} {...salesCols} {...leadAgencyCols} {...sub} onNavigate={navigate}
          />
        </Organisation360HeaderAndSummary>
      )}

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
