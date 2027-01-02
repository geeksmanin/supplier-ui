import React, { useState } from 'react';
import { styles } from './OrganisationList.desktop.styles';
import type { OrganisationListProps } from './OrganisationList.types';
import { Organisation360Skeleton } from './Organisation360Skeleton';
import { Organisation360Workspace } from './Organisation360Workspace';
import { DataTable } from '@geeksman/core-ui';
import { WhatsAppIcon } from '@geeksman/core-ui';
import { OrganisationListDrawers } from './OrganisationListDrawers';
import { AutoLinkByPhoneModal } from '../contacts/AutoLinkByPhoneModal';
import { MaxxSyncButton } from '../MaxxSyncButton';
import { Plus, Eye, Edit2, Trash2, Phone, Upload, PhoneCall } from 'lucide-react';

export const OrganisationListDesktop: React.FC<OrganisationListProps> = (props) => {
  const {
    organisations,
    selectedOrg,
    loading,
    search,
    setSearch,
    columnFilters,
    setColumnFilters,
    sortConfig,
    setSortConfig,
    fetchData,
    handleOpenEditOrg,
    handleDeleteOrg,
    handleSelectOrg,
    selectedContactDetail,
    setSelectedContactDetail,
    selectedSubscriptionDetail,
    setSelectedSubscriptionDetail,
    routeOrgId,
    routeOrgLoading,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalItems,
    onExportAll,
    onNavigate,
    activeBranch,
    isMultiBranch,
    availableBranches,
  } = props;

  const [licAttachmentName, setLicAttachmentName] = useState<string>('');
  const [showAutoLinkModal, setShowAutoLinkModal] = useState(false);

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
    {
      key: 'primary_contact_name',
      label: 'Contact Name',
      sortable: true,
      filterType: 'text' as const,
      render: (val: unknown, org: { primary_contact_id?: string; contacts?: unknown[] }) => {
        const hasContacts = Array.isArray(org.contacts) && org.contacts.length > 0;
        const missingPrimary = hasContacts && !org.primary_contact_id;
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span>{String(val || '-')}</span>
            {missingPrimary && (
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  padding: '2px 6px',
                  borderRadius: '999px',
                  backgroundColor: 'var(--bg-warning)',
                  color: 'var(--color-warning)',
                  border: '1px solid var(--border-warning)',
                }}
              >
                No Primary
              </span>
            )}
          </div>
        );
      }
    },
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
                  <button
                    type="button"
                    data-testid="btn-filter-missing-primary"
                    onClick={() =>
                      setColumnFilters({
                        ...columnFilters,
                        missing_primary: columnFilters.missing_primary === 'true' ? '' : 'true',
                      })
                    }
                    style={{
                      ...styles.linkByMobileBtn,
                      backgroundColor: columnFilters.missing_primary === 'true' ? 'var(--bg-warning)' : undefined,
                      borderColor: columnFilters.missing_primary === 'true' ? 'var(--border-warning)' : undefined,
                      color: columnFilters.missing_primary === 'true' ? 'var(--color-warning)' : undefined,
                    }}
                    title="Filter organisations that have linked contacts without an active Primary Contact"
                  >
                    <span>Missing Primary</span>
                  </button>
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
        <Organisation360Workspace {...props} />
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
