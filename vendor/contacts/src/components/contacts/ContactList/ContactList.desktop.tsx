import React from 'react';
import { Upload, Download, PhoneCall, Phone } from 'lucide-react';
import { Button, DataTable } from '@geeksman/core-ui';
import { Contact, formatContactPhones, formatContactEmails } from './useContactList';
import { AutoLinkByPhoneModal } from '../AutoLinkByPhoneModal';
import { ContactListRowActions } from './ContactListRowActions';
import { ContactListEditDrawerDesktop } from './ContactListEditDrawer.desktop';
import { contactListStyles } from './ContactList.styles';

interface Props {
  role: 'CUSTOMER' | 'SUPPLIER' | 'VENDOR' | 'EMPLOYEE';
  label: string;
  endpoint: string;
  data: Contact[];
  total: number;
  loading: boolean;
  currentPage: number;
  setCurrentPage: (p: number) => void;
  pageSize: number;
  setPageSize: (size: number) => void;
  searchVal: string;
  setSearchVal: (val: string) => void;
  onRefresh: () => void;
  handleOpenCreate: () => void;
  handleOpenEdit: (item: Contact) => void;
  handleOpenView: (item: Contact) => void;
  handleDelete: (id: string) => void;
  handleExportAll?: () => void;
  onExportAll?: () => Promise<any[]>;
  isExporting?: boolean;
  showModal: boolean;
  setShowModal: (show: boolean) => void;
  selectedItem: Contact | null;
  formData: any;
  setFormData: (data: any) => void;
  codeExists: boolean;
  isValidatingCode: boolean;
  hasValidatedCode: boolean;
  isViewOnly: boolean;
  handleSubmit: (e: React.FormEvent) => void;
  columnFilters: Record<string, string>;
  setColumnFilters: (filters: Record<string, string>) => void;
  documentTypes: any[];
  triggerCreateMaster: (type: string, label: string, onSuccess: (newId: string) => void, initialName?: string) => void;
  contactTypes: any[];
  isMasterDrawerOpen?: boolean;
  isOrgDrawerOpen?: boolean;
  onResetAll?: () => void;
  showAutoLinkModal: boolean;
  setShowAutoLinkModal: (show: boolean) => void;
  onOpenPortalLogin: (row: Contact) => void;
  onNavigateImport: () => void;
  onUploadPhoto: (file: File) => void;
  onUploadDocumentFile: (idx: number, file: File) => void;
  resolveDocumentUrl: (doc: any) => string;
  onSelectMasterContactType: (newId: string) => void;
  onSelectMasterDocType: (idx: number, newId: string) => void;
}

const getSingular = (val: string) => (val.toLowerCase().endsWith('s') ? val.slice(0, -1) : val);

export const ContactListDesktop: React.FC<Props> = ({
  role,
  label,
  data,
  total,
  loading,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  handleExportAll,
  onExportAll,
  isExporting,
  searchVal,
  setSearchVal,
  onRefresh,
  handleOpenCreate,
  handleOpenEdit,
  handleOpenView,
  handleDelete,
  showModal,
  setShowModal,
  selectedItem,
  formData,
  setFormData,
  codeExists,
  isValidatingCode,
  hasValidatedCode,
  isViewOnly,
  handleSubmit,
  columnFilters,
  setColumnFilters,
  documentTypes,
  triggerCreateMaster,
  contactTypes = [],
  isMasterDrawerOpen = false,
  isOrgDrawerOpen = false,
  onResetAll,
  showAutoLinkModal,
  setShowAutoLinkModal,
  onOpenPortalLogin,
  onNavigateImport,
  onUploadPhoto,
  onUploadDocumentFile,
  resolveDocumentUrl,
  onSelectMasterContactType,
  onSelectMasterDocType,
}) => {
  const columns = [
    {
      key: 'sno',
      label: 'S.No.',
      width: '60px',
      render: (_: any, __: any, idx: number) => <span>{(currentPage - 1) * pageSize + idx + 1}</span>,
    },
    { key: 'display_name', label: 'Display Name', sortable: true, filterType: 'text' as const },
    {
      key: 'organisation',
      label: 'Organisation',
      filterType: 'text' as const,
      render: (_: any, row: any) => {
        const mappings = row.organisation_contacts || row.organisationContacts || [];
        if (mappings.length > 0) {
          const names = mappings.map((m: any) => m.organisation?.name || m.organisationName || '').filter(Boolean);
          if (names.length > 0) return names.join(', ');
        }
        return row.organisation ? row.organisation.name : '-';
      },
    },
    {
      key: 'phone',
      label: 'Phone',
      filterType: 'text' as const,
      render: (_: any, row: Contact) => {
        const phone = formatContactPhones(row);
        if (!phone) return '-';
        const phoneList = phone.split(',').map((p) => p.trim()).filter(Boolean);
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
            <span style={{ fontSize: '0.85rem' }}>{phone}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
              {phoneList.map((p) => {
                const cleanPhone = p.replace(/[^0-9+]/g, '');
                return (
                  <span key={p} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                    <a
                      href={`tel:${cleanPhone}`}
                      title={`Call ${p}`}
                      onClick={(e) => e.stopPropagation()}
                      style={{ display: 'inline-flex', color: 'var(--color-primary, royalblue)', padding: '1px' }}
                    >
                      <Phone size={13} />
                    </a>
                    <a
                      href={`https://wa.me/${cleanPhone}`}
                      target="_blank"
                      rel="noreferrer"
                      title={`WhatsApp ${p}`}
                      onClick={(e) => e.stopPropagation()}
                      style={{ display: 'inline-flex', alignItems: 'center', color: '#25D366', padding: '1px' }}
                    >
                      <svg viewBox="0 0 24 24" width="13" height="13" fill="#25D366" aria-hidden="true">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.458 5.704 1.459h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                      </svg>
                    </a>
                  </span>
                );
              })}
            </div>
          </div>
        );
      },
    },
    {
      key: 'contact_type',
      label: 'Contact Type',
      filterType: 'select' as const,
      filterOptions: contactTypes.map((t: any) => ({ label: t.name, value: t.code })),
      render: (val: any, row: Contact) => {
        const displayVal = val || row.contact_type || '';
        const found = contactTypes.find((t: any) => t.code === displayVal);
        return <span style={{ fontWeight: 500 }}>{found ? found.name : displayVal}</span>;
      },
    },
    {
      key: 'status',
      label: 'Status',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Active', value: 'ACTIVE' },
        { label: 'Inactive', value: 'INACTIVE' },
      ],
      render: (val: string) => {
        const displayVal = val === 'ACTIVE' ? 'Active' : val === 'INACTIVE' ? 'Inactive' : val || 'Active';
        return (
          <span style={{ color: displayVal === 'Active' ? 'var(--color-success, green)' : 'var(--color-danger, crimson)', fontWeight: 600, fontSize: '0.85rem' }}>
            {displayVal}
          </span>
        );
      },
    },
    { key: 'code', label: 'Code', sortable: true, filterType: 'text' as const },
    {
      key: 'email',
      label: 'Email',
      filterType: 'text' as const,
      render: (_: any, row: Contact) => {
        const email = formatContactEmails(row);
        return email ? <span>{email}</span> : '-';
      },
    },
    {
      key: 'action',
      label: 'Actions',
      width: '110px',
      render: (_: any, row: Contact) => (
        <ContactListRowActions
          row={row}
          onView={handleOpenView}
          onEdit={handleOpenEdit}
          onDelete={handleDelete}
          onOpenPortalLogin={onOpenPortalLogin}
        />
      ),
    },
  ];

  return (
    <div style={contactListStyles.desktopContainer}>
      <div style={contactListStyles.desktopCard}>
        <DataTable
          columns={columns}
          data={data}
          searchVal={searchVal}
          setSearchVal={setSearchVal}
          pageSize={pageSize}
          setPageSize={setPageSize}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalItems={total}
          loading={loading}
          onRefresh={onRefresh}
          columnFilters={columnFilters}
          setColumnFilters={setColumnFilters}
          onResetAll={onResetAll}
          onRowClick={handleOpenView}
          onExportAll={onExportAll}
          actionButton={
            <div style={contactListStyles.desktopHeaderActions}>
              {handleExportAll && (
                <Button
                  variant="secondary"
                  onClick={handleExportAll}
                  disabled={isExporting}
                  style={contactListStyles.desktopExportBtn}
                  title="Export all contacts to Excel (.xlsx)"
                >
                  <Download size={16} />
                  <span>{isExporting ? 'Exporting...' : 'Export All'}</span>
                </Button>
              )}
              <Button
                variant="secondary"
                onClick={() => setShowAutoLinkModal(true)}
                style={contactListStyles.desktopLinkBtn}
                title="Search by mobile number and auto-link organisation & contact"
              >
                <PhoneCall size={16} />
                <span>Link by Mobile</span>
              </Button>
              <Button variant="primary" onClick={onNavigateImport} style={contactListStyles.desktopImportBtn}>
                <Upload size={16} />
                <span>Import</span>
              </Button>
              <Button variant="primary" onClick={handleOpenCreate} style={contactListStyles.desktopAddBtn}>
                + Add {getSingular(label)}
              </Button>
            </div>
          }
        />
      </div>

      <ContactListEditDrawerDesktop
        showModal={showModal}
        setShowModal={setShowModal}
        role={role}
        label={label}
        selectedItem={selectedItem}
        formData={formData}
        setFormData={setFormData}
        codeExists={codeExists}
        isValidatingCode={isValidatingCode}
        hasValidatedCode={hasValidatedCode}
        isViewOnly={isViewOnly}
        handleSubmit={handleSubmit}
        documentTypes={documentTypes}
        contactTypes={contactTypes}
        triggerCreateMaster={triggerCreateMaster}
        isOrgDrawerOpen={isOrgDrawerOpen}
        isMasterDrawerOpen={isMasterDrawerOpen}
        onUploadPhoto={onUploadPhoto}
        onUploadDocumentFile={onUploadDocumentFile}
        resolveDocumentUrl={resolveDocumentUrl}
        onSelectMasterContactType={onSelectMasterContactType}
        onSelectMasterDocType={onSelectMasterDocType}
      />

      <AutoLinkByPhoneModal
        isOpen={showAutoLinkModal}
        onClose={() => setShowAutoLinkModal(false)}
        onLinked={() => onRefresh()}
      />
    </div>
  );
};
