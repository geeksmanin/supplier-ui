import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Download, PhoneCall } from 'lucide-react';
import { Button, DataTable, Input, Select, ViewIcon, EditIcon, DeleteIcon, resolveMediaUrl, uploadMediaFile } from '@geeksman/core-ui';
import { Contact, formatContactPhones, formatContactEmails } from './ContactList';
import { AutoLinkByPhoneModal } from '../AutoLinkByPhoneModal';
import { useContacts } from '../../../hooks/useContacts';
import { usePicklistMaster } from '../../../hooks/usePicklistMaster';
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
  organisations?: any[];
  contactTypes: any[];
  isMasterDrawerOpen?: boolean;
  isOrgDrawerOpen?: boolean;
  onResetAll?: () => void;
}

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
  organisations = [],
  contactTypes = [],
  isMasterDrawerOpen = false,
  isOrgDrawerOpen = false,
  onResetAll,
}) => {

  const navigate = useNavigate();
  const [selectedPerson, setSelectedPerson] = useState<any | null>(null);
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [credentialError, setCredentialError] = useState<string | null>(null);
  const [credentialSuccess, setCredentialSuccess] = useState<string | null>(null);
  const [showAutoLinkModal, setShowAutoLinkModal] = useState(false);

  const { updateCredentials } = useContacts();
  const { fetchPicklist } = usePicklistMaster();

  const handleSaveCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPerson) return;
    setIsSubmitting(true);
    setCredentialError(null);
    setCredentialSuccess(null);
    try {
      await updateCredentials(selectedPerson.id, {
        password: password
      });
      setCredentialSuccess('Credentials updated successfully!');
      setPassword('');
      setTimeout(() => {
        setSelectedPerson(null);
        setCredentialSuccess(null);
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setCredentialError(err.response?.data?.error || 'Failed to update credentials');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getSingular = (val: string) => {
    if (val.toLowerCase().endsWith('s')) {
      return val.slice(0, -1);
    }
    return val;
  };

  const renderFileIcon = (fileName: string) => {
    const ext = fileName?.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') {
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={contactListStyles.flexShrink0}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <text x="6" y="18" fill="#ef4444" fontSize="6" fontWeight="bold" fontFamily="sans-serif">PDF</text>
        </svg>
      );
    }
    if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(ext || '')) {
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={contactListStyles.flexShrink0}>
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      );
    }
    if (['doc', 'docx', 'txt', 'rtf'].includes(ext || '')) {
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={contactListStyles.flexShrink0}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      );
    }
    if (['zip', 'rar', 'tar', 'gz', '7z'].includes(ext || '')) {
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={contactListStyles.flexShrink0}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="12" y1="18" x2="12" y2="12" />
          <line x1="10" y1="15" x2="14" y2="15" />
        </svg>
      );
    }
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={contactListStyles.flexShrink0}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
      </svg>
    );
  };

  const downloadFile = (url: string, filename: string) => {
    try {
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Failed to download file, falling back to open in tab', error);
      window.open(url, '_blank');
    }
  };

  const getFileUrl = (doc: any) => {
    return resolveMediaUrl(doc.file_url || doc.file_id);
  };



  const columns = [
    {
      key: 'sno',
      label: 'S.No.',
      width: '60px',
      render: (_: any, __: any, idx: number) => (
        <span>{(currentPage - 1) * pageSize + idx + 1}</span>
      )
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
          if (names.length > 0) {
            return names.join(', ');
          }
        }
        return row.organisation ? row.organisation.name : '-';
      }
    },

    {
      key: 'phone',
      label: 'Phone',
      filterType: 'text' as const,
      render: (_: any, row: Contact) => {
        const phone = formatContactPhones(row);
        if (!phone) return '-';

        const phoneList = phone.split(',').map(p => p.trim()).filter(Boolean);

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
            <span style={{ fontSize: '0.85rem' }}>{phone}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
              {phoneList.map((p, pIdx) => {
                const cleanPhone = p.replace(/[^0-9+]/g, '');
                return (
                  <span key={pIdx} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                    <a
                      href={`tel:${cleanPhone}`}
                      title={`Call ${p}`}
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#2563eb',
                        cursor: 'pointer',
                        padding: '1px',
                        transition: 'color 0.15s ease'
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                      </svg>
                    </a>
                    <a
                      href={`https://wa.me/${cleanPhone}`}
                      target="_blank"
                      rel="noreferrer"
                      title={`WhatsApp ${p}`}
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#16a34a',
                        cursor: 'pointer',
                        padding: '1px',
                        transition: 'color 0.15s ease'
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" style={{ flexShrink: 0 }}>
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.455 5.703 1.456h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413"/>
                      </svg>
                    </a>
                  </span>
                );
              })}
            </div>
          </div>
        );
      }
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
      }
    },
    {
      key: 'status',
      label: 'Status',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Active', value: 'ACTIVE' },
        { label: 'Inactive', value: 'INACTIVE' }
      ],
      render: (val: string) => {
        const displayVal = val === 'ACTIVE' ? 'Active' : val === 'INACTIVE' ? 'Inactive' : val || 'Active';
        return (
          <span style={{
            color: displayVal === 'Active' ? '#16a34a' : '#dc2626',
            fontWeight: 600,
            fontSize: '0.85rem'
          }}>
            {displayVal}
          </span>
        );
      }
    },
    { key: 'code', label: 'Code', sortable: true, filterType: 'text' as const },
    {
      key: 'email',
      label: 'Email',
      filterType: 'text' as const,
      render: (_: any, row: Contact) => {
        const email = formatContactEmails(row);
        return email ? <span>{email}</span> : '-';
      }
    },
    {
      key: 'action',
      label: 'Actions',
      width: '160px',
      render: (_: any, row: Contact) => (
        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => handleOpenView(row)}
            style={{
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              cursor: 'pointer',
              color: '#64748b',
              padding: '0.35rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '8px',
              transition: 'all 0.15s ease',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = '#f1f5f9';
              e.currentTarget.style.color = '#0f172a';
              e.currentTarget.style.borderColor = '#cbd5e1';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = '#f8fafc';
              e.currentTarget.style.color = '#64748b';
              e.currentTarget.style.borderColor = '#e2e8f0';
            }}
            title="View Details"
          >
            <ViewIcon width="14" height="14" />
          </button>
          <button
            type="button"
            onClick={() => handleOpenEdit(row)}
            style={{
              backgroundColor: '#f5f3ff',
              border: '1px solid #ddd6fe',
              cursor: 'pointer',
              color: '#7c3aed',
              padding: '0.35rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '8px',
              transition: 'all 0.15s ease',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = '#7c3aed';
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.borderColor = '#7c3aed';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = '#f5f3ff';
              e.currentTarget.style.color = '#7c3aed';
              e.currentTarget.style.borderColor = '#ddd6fe';
            }}
            title="Edit"
          >
            <EditIcon width="14" height="14" />
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedPerson({
                id: row.id,
                first_name: row.display_name,
                last_name: '',
                email: row.email || ''
              });
              setPassword('');
              setCredentialError(null);
              setCredentialSuccess(null);
            }}
            style={{
              backgroundColor: '#eff6ff',
              border: '1px solid #bfdbfe',
              cursor: 'pointer',
              color: '#2563eb',
              padding: '0.35rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '8px',
              transition: 'all 0.15s ease',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = '#2563eb';
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.borderColor = '#2563eb';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = '#eff6ff';
              e.currentTarget.style.color = '#2563eb';
              e.currentTarget.style.borderColor = '#bfdbfe';
            }}
            title="Setup Portal Login"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => handleDelete(row.id)}
            style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              cursor: 'pointer',
              color: '#ef4444',
              padding: '0.35rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '8px',
              transition: 'all 0.15s ease',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = '#ef4444';
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.borderColor = '#ef4444';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = '#fef2f2';
              e.currentTarget.style.color = '#ef4444';
              e.currentTarget.style.borderColor = '#fecaca';
            }}
            title="Delete"
          >
            <DeleteIcon width="14" height="14" />
          </button>
        </div>
      )
    }
  ];

  const sidebarStyles: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    right: isOrgDrawerOpen ? '680px' : (isMasterDrawerOpen ? '460px' : 0),
    width: '680px',
    height: '100vh',
    backgroundColor: '#ffffff',
    boxShadow: '-4px 0 15px rgba(0, 0, 0, 0.1)',
    zIndex: 10000,
    display: 'flex',
    flexDirection: 'column',
    borderLeft: '1px solid #e5e7eb',
    transition: 'right 0.25s cubic-bezier(0.25, 1, 0.5, 1)',
    animation: 'slideInRight 0.25s cubic-bezier(0.25, 1, 0.5, 1)'
  };

  const backdropStyles: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    backdropFilter: 'blur(4px)',
    zIndex: 9999
  };

  const tabItemStyles = (isActive: boolean): React.CSSProperties => ({
    padding: '0.75rem 1.25rem',
    fontSize: '0.9rem',
    fontWeight: 600,
    color: isActive ? '#2563eb' : '#64748b',
    borderBottom: isActive ? '2px solid #2563eb' : '2px solid transparent',
    cursor: 'pointer',
    background: 'none',
    borderTop: 'none',
    borderLeft: 'none',
    borderRight: 'none',
    outline: 'none',
    transition: 'all 0.15s ease'
  });

  return (
    <div style={contactListStyles.desktopContainer}>
      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>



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
                <PhoneCall size={16} color="#0284c7" />
                <span>Link by Mobile</span>
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    window.location.hash = '#/contacts/import';
                  }
                  try {
                    navigate('/contacts/import');
                  } catch {}
                }}
                style={contactListStyles.desktopImportBtn}
              >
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

      {showModal && (
        <>
          <div style={backdropStyles} onClick={() => setShowModal(false)} />
          <div style={sidebarStyles}>
            <div style={contactListStyles.sidebarHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={contactListStyles.sidebarIconWrap}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#1f2937' }}>
                    {isViewOnly ? `View ${getSingular(label)}` : (selectedItem ? `Edit ${getSingular(label)}` : `Add ${getSingular(label)}`)}
                  </h3>
                </div>
              </div>
              <button 
                onClick={() => setShowModal(false)} 
                style={{ 
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: '#f3f4f6',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#4b5563',
                  fontSize: '0.9rem',
                  fontWeight: 'bold',
                  transition: 'background-color 0.15s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e5e7eb'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
              <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
                <div style={contactListStyles.sidebarFormCol}>
                    
                    {/* Profile Image Uploader */}
                    <div style={contactListStyles.photoUploadWrap}>
                      <div style={contactListStyles.photoCircleWrap}>
                        {formData.photo ? (
                          <img src={formData.photo} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <span style={{ fontSize: '2rem', color: '#94a3b8' }}>👤</span>
                        )}
                      </div>
                      <div>
                        <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '0.9rem', fontWeight: 600, color: '#334155' }}>Contact Photo</h4>
                        <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.75rem', color: '#64748b' }}>JPEG, PNG, or WEBP up to 2MB.</p>
                        {!isViewOnly && (
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <label style={{
                              padding: '0.35rem 0.75rem',
                              backgroundColor: '#2563eb',
                              color: '#ffffff',
                              borderRadius: '6px',
                              fontSize: '0.8rem',
                              fontWeight: 500,
                              cursor: 'pointer'
                            }}>
                              Upload Image
                              <input
                                type="file"
                                accept="image/*"
                                style={{ display: 'none' }}
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    try {
                                      const uploadedUrl = await uploadMediaFile(file, 'general');
                                      if (uploadedUrl) {
                                        setFormData({ ...formData, photo: uploadedUrl });
                                      }
                                    } catch (err) {
                                      console.error(err);
                                    }
                                  }
                                }}
                              />
                            </label>
                            {formData.photo && (
                              <Button variant="secondary" type="button" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }} onClick={() => setFormData({ ...formData, photo: '' })}>
                                Remove
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label style={contactListStyles.fieldLabelMedium}>Code</label>
                      <Input
                        value={formData.code}
                        onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                        placeholder={`e.g. ${role.slice(0, 4)}-1002`}
                        required
                        disabled={isViewOnly}
                      />
                      {isValidatingCode && (
                        <span style={contactListStyles.statusValidating}>
                          ⏳ Checking availability...
                        </span>
                      )}
                      {!isValidatingCode && hasValidatedCode && codeExists && (
                        <span style={contactListStyles.statusError}>
                          ❌ This code is already in use
                        </span>
                      )}
                      {!isValidatingCode && hasValidatedCode && !codeExists && (
                        <span style={contactListStyles.statusSuccess}>
                          ✓ Code is available
                        </span>
                      )}
                    </div>

                    <div>
                      <label style={contactListStyles.fieldLabelMedium}>Display Name</label>
                      <Input
                        value={formData.display_name}
                        onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                        placeholder="e.g. John Doe"
                        required
                        disabled={isViewOnly}
                      />
                    </div>


                    <div>
                      <label style={contactListStyles.fieldLabelMedium}>Organisation</label>
                      <Select
                        value={formData.organisation_id || ''}
                        onChange={(val) => setFormData({ ...formData, organisation_id: val as string })}
                        async={{
                          url: '/contacts/organisations',
                          searchParam: 'search',
                          transform: (res: any) => (res?.data || []).map((org: any) => ({
                            value: org.id,
                            label: `${org.name} (${org.code})`
                          }))
                        }}
                        options={[
                          { value: '', label: '-- None --' },
                          ...(selectedItem?.organisation ? [{
                            value: selectedItem.organisation.id,
                            label: `${selectedItem.organisation.name} (${selectedItem.organisation.code})`
                          }] : [])
                        ]}
                        placeholder="Select Organisation"
                        disabled={isViewOnly}
                        onCreateOption={(search) => {
                          triggerCreateMaster('organisations', 'Organisation', (newId) => {
                            setFormData({ ...formData, organisation_id: newId });
                          }, search);
                        }}
                        createOptionText={(search) => search ? `Create "${search}"` : 'Create new organisation'}
                      />
                    </div>

                    <div>
                      <label style={contactListStyles.fieldLabelMedium}>Contact Type</label>
                      <Select
                        value={formData.contact_type || ''}
                        onChange={(val) => setFormData({ ...formData, contact_type: val as string })}
                        options={contactTypes.map((t: any) => ({ label: t.name, value: t.code }))}
                        placeholder="Select Contact Type"
                        disabled={isViewOnly}
                        onCreateOption={(search) => {
                          triggerCreateMaster('contact-types', 'Contact Type', async (newId) => {
                            const list = await fetchPicklist('contact-types');
                            const found = list.find((item: any) => item.id === newId);
                            if (found) {
                              setFormData({ ...formData, contact_type: found.code });
                            }
                          }, search);
                        }}
                        createOptionText={(search) => search ? `Create "${search}"` : 'Create new contact type'}
                      />
                    </div>


                    <div>
                      <label style={contactListStyles.fieldLabelMedium}>Email Address</label>
                      <Input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="e.g. contact@example.com"
                        disabled={isViewOnly}
                      />
                    </div>

                    <div style={contactListStyles.twoColRow}>
                      <div style={contactListStyles.flex1Col}>
                        <label style={contactListStyles.fieldLabelMedium}>Phone</label>
                        <Input
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="+1 (555) 000-0000"
                          disabled={isViewOnly}
                        />
                      </div>
                      <div style={contactListStyles.flex1Col}>
                        <label style={contactListStyles.fieldLabelMedium}>Mobile</label>
                        <Input
                          value={formData.mobile}
                          onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                          placeholder="+1 (555) 999-9999"
                          disabled={isViewOnly}
                        />
                      </div>
                    </div>

                    <div>
                      <label style={contactListStyles.fieldLabelMedium}>Status</label>
                      <Select
                        value={formData.status}
                        onChange={(val) => setFormData({ ...formData, status: val as string })}
                        options={[
                          { value: 'ACTIVE', label: 'Active' },
                          { value: 'INACTIVE', label: 'Inactive' }
                        ]}
                        placeholder="Select Status"
                        disabled={isViewOnly}
                      />
                    </div>

                    <div>
                      <label style={contactListStyles.fieldLabelMedium}>Description / Notes</label>
                      <textarea
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        placeholder="Add description or notes here..."
                        disabled={isViewOnly}
                        style={{
                          width: '100%',
                          padding: '0.625rem 0.875rem',
                          borderRadius: '6px',
                          backgroundColor: '#ffffff',
                          border: '1px solid #cbd5e1',
                          color: '#1f2937',
                          fontSize: '0.9rem',
                          outline: 'none',
                          transition: 'border-color 0.15s ease',
                          minHeight: '85px',
                          resize: 'vertical',
                          fontFamily: 'inherit'
                        }}
                      />
                    </div>

                    {/* Role Specific Parameters */}
                    {role === 'CUSTOMER' && (
                      <div style={contactListStyles.sectionBorder}>
                        <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.9rem', fontWeight: 600, color: '#334155' }}>Customer Profile Terms</h4>
                        <div style={contactListStyles.sidebarFormCol}>
                          <div>
                            <label style={contactListStyles.fieldLabelMedium}>Credit Limit ($)</label>
                            <Input
                              type="number"
                              value={String(formData.credit_limit)}
                              onChange={(e) => setFormData({ ...formData, credit_limit: parseFloat(e.target.value) || 0 })}
                              disabled={isViewOnly}
                            />
                          </div>

                          <div>
                            <label style={contactListStyles.fieldLabelMedium}>Payment Terms</label>
                            <Input
                              value={formData.payment_terms}
                              onChange={(e) => setFormData({ ...formData, payment_terms: e.target.value })}
                              placeholder="e.g. NET30, NET15, COD"
                              disabled={isViewOnly}
                            />
                          </div>

                          <label style={{ ...contactListStyles.checkboxLabel, cursor: isViewOnly ? 'default' : 'pointer' }}>
                            <input
                              type="checkbox"
                              checked={formData.tax_exempt}
                              onChange={(e) => setFormData({ ...formData, tax_exempt: e.target.checked })}
                              disabled={isViewOnly}
                            />
                            Customer is Tax Exempt
                          </label>
                        </div>
                      </div>
                    )}

                    {role === 'SUPPLIER' && (
                      <div style={contactListStyles.sectionBorder}>
                        <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.9rem', fontWeight: 600, color: '#334155' }}>Supplier Parameters</h4>
                        <div style={contactListStyles.sidebarFormCol}>
                          <div>
                            <label style={contactListStyles.fieldLabelMedium}>Lead Time (Days)</label>
                            <Input
                              type="number"
                              value={String(formData.lead_time_days)}
                              onChange={(e) => setFormData({ ...formData, lead_time_days: parseInt(e.target.value) || 0 })}
                              disabled={isViewOnly}
                            />
                          </div>

                          <div>
                            <label style={contactListStyles.fieldLabelMedium}>Payment Terms</label>
                            <Input
                              value={formData.payment_terms}
                              onChange={(e) => setFormData({ ...formData, payment_terms: e.target.value })}
                              placeholder="e.g. NET30, NET15, COD"
                              disabled={isViewOnly}
                            />
                          </div>

                          <label style={{ ...contactListStyles.checkboxLabel, cursor: isViewOnly ? 'default' : 'pointer' }}>
                            <input
                              type="checkbox"
                              checked={formData.preferred_supplier}
                              onChange={(e) => setFormData({ ...formData, preferred_supplier: e.target.checked })}
                              disabled={isViewOnly}
                            />
                            Preferred Supplier
                          </label>
                        </div>
                      </div>
                    )}

                    {role === 'VENDOR' && (
                      <div style={contactListStyles.sectionBorder}>
                        <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.9rem', fontWeight: 600, color: '#334155' }}>Vendor Configuration</h4>
                        <div style={contactListStyles.sidebarFormCol}>
                          <div>
                            <label style={contactListStyles.fieldLabelMedium}>Service Category</label>
                            <Input
                              value={formData.service_category}
                              onChange={(e) => setFormData({ ...formData, service_category: e.target.value })}
                              placeholder="e.g. Logistics, IT Support"
                              disabled={isViewOnly}
                            />
                          </div>

                          <div style={contactListStyles.twoColRow}>
                            <div style={contactListStyles.flex1Col}>
                              <label style={contactListStyles.fieldLabelMedium}>Contract Start Date</label>
                              <Input
                                type="date"
                                value={formData.contract_start_date}
                                onChange={(e) => setFormData({ ...formData, contract_start_date: e.target.value })}
                                disabled={isViewOnly}
                              />
                            </div>
                            <div style={contactListStyles.flex1Col}>
                              <label style={contactListStyles.fieldLabelMedium}>Contract End Date</label>
                              <Input
                                type="date"
                                value={formData.contract_end_date}
                                onChange={(e) => setFormData({ ...formData, contract_end_date: e.target.value })}
                                disabled={isViewOnly}
                              />
                            </div>
                          </div>

                          <label style={{ ...contactListStyles.checkboxLabel, cursor: isViewOnly ? 'default' : 'pointer' }}>
                            <input
                              type="checkbox"
                              checked={formData.preferred_vendor}
                              onChange={(e) => setFormData({ ...formData, preferred_vendor: e.target.checked })}
                              disabled={isViewOnly}
                            />
                            Preferred Vendor
                          </label>
                        </div>
                      </div>
                    )}

                  </div>

                  <div style={contactListStyles.majorSection}>
                    <div style={contactListStyles.betweenRow}>
                      <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>Addresses List</h4>
                      {!isViewOnly && (
                        <Button
                          variant="primary"
                          type="button"
                          onClick={() => {
                            setFormData({
                              ...formData,
                              addresses: [
                                ...(formData.addresses || []),
                                {
                                  type: 'OFFICE',
                                  label: '',
                                  attention: '',
                                  address_line1: '',
                                  address_line2: '',
                                  city: '',
                                  state: '',
                                  postal_code: '',
                                  country: '',
                                  is_default: false
                                }
                              ]
                            });
                          }}
                        >
                          + Add Address
                        </Button>
                      )}
                    </div>

                    {(formData.addresses || []).length === 0 ? (
                      <div style={contactListStyles.emptyPlaceholder}>
                        No addresses added yet. Click "+ Add Address" to add one.
                      </div>
                    ) : (
                      <div style={contactListStyles.sidebarFormCol}>
                        {(formData.addresses || []).map((addr: any, idx: number) => (
                          <div key={idx} style={contactListStyles.cardItem}>
                            {!isViewOnly && (
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = formData.addresses.filter((_: any, i: number) => i !== idx);
                                  setFormData({ ...formData, addresses: updated });
                                }}
                                style={contactListStyles.deleteBtnAbsolute}
                              >
                                Delete
                              </button>
                            )}

                            <div style={contactListStyles.twoColGrid}>
                              <div>
                                <label style={contactListStyles.fieldLabelSmall}>Address Type</label>
                                <Select
                                  value={addr.type}
                                  onChange={(val) => {
                                    const updated = [...formData.addresses];
                                    updated[idx].type = val as string;
                                    setFormData({ ...formData, addresses: updated });
                                  }}
                                  options={[
                                    { value: 'BILLING', label: 'Billing' },
                                    { value: 'SHIPPING', label: 'Shipping' },
                                    { value: 'OFFICE', label: 'Office' },
                                    { value: 'WAREHOUSE', label: 'Warehouse' },
                                    { value: 'RETURN', label: 'Return' }
                                  ]}
                                  disabled={isViewOnly}
                                />
                              </div>
                              <div>
                                <label style={contactListStyles.fieldLabelSmall}>Label / Nickname</label>
                                <Input
                                  value={addr.label || ''}
                                  onChange={(e) => {
                                    const updated = [...formData.addresses];
                                    updated[idx].label = e.target.value;
                                    setFormData({ ...formData, addresses: updated });
                                  }}
                                  placeholder="e.g. Head Office, Branch"
                                  disabled={isViewOnly}
                                />
                              </div>
                            </div>

                            <div style={contactListStyles.twoColGrid}>
                              <div>
                                <label style={contactListStyles.fieldLabelSmall}>Attention / Contact Person</label>
                                <Input
                                  value={addr.attention || ''}
                                  onChange={(e) => {
                                    const updated = [...formData.addresses];
                                    updated[idx].attention = e.target.value;
                                    setFormData({ ...formData, addresses: updated });
                                  }}
                                  placeholder="e.g. John Doe"
                                  disabled={isViewOnly}
                                />
                              </div>
                              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: '#475569', cursor: isViewOnly ? 'default' : 'pointer' }}>
                                  <input
                                    type="checkbox"
                                    checked={!!addr.is_default}
                                    onChange={(e) => {
                                      const updated = formData.addresses.map((a: any, i: number) => ({
                                        ...a,
                                        is_default: i === idx ? e.target.checked : false
                                      }));
                                      setFormData({ ...formData, addresses: updated });
                                    }}
                                    disabled={isViewOnly}
                                  />
                                  Default Address
                                </label>
                              </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                              <Input
                                placeholder="Address Line 1"
                                value={addr.address_line1 || ''}
                                onChange={(e) => {
                                  const updated = [...formData.addresses];
                                  updated[idx].address_line1 = e.target.value;
                                  setFormData({ ...formData, addresses: updated });
                                }}
                                disabled={isViewOnly}
                              />
                              <Input
                                placeholder="Address Line 2"
                                value={addr.address_line2 || ''}
                                onChange={(e) => {
                                  const updated = [...formData.addresses];
                                  updated[idx].address_line2 = e.target.value;
                                  setFormData({ ...formData, addresses: updated });
                                }}
                                disabled={isViewOnly}
                              />
                              <div style={contactListStyles.twoColGridSmall}>
                                <Input
                                  placeholder="City"
                                  value={addr.city || ''}
                                  onChange={(e) => {
                                    const updated = [...formData.addresses];
                                    updated[idx].city = e.target.value;
                                    setFormData({ ...formData, addresses: updated });
                                  }}
                                  disabled={isViewOnly}
                                />
                                <Input
                                  placeholder="State / Region"
                                  value={addr.state || ''}
                                  onChange={(e) => {
                                    const updated = [...formData.addresses];
                                    updated[idx].state = e.target.value;
                                    setFormData({ ...formData, addresses: updated });
                                  }}
                                  disabled={isViewOnly}
                                />
                              </div>
                              <div style={contactListStyles.twoColGridSmall}>
                                <Input
                                  placeholder="Pincode / Postal Code"
                                  value={addr.postal_code || ''}
                                  onChange={(e) => {
                                    const updated = [...formData.addresses];
                                    updated[idx].postal_code = e.target.value;
                                    setFormData({ ...formData, addresses: updated });
                                  }}
                                  disabled={isViewOnly}
                                />
                                <Input
                                  placeholder="Country"
                                  value={addr.country || ''}
                                  onChange={(e) => {
                                    const updated = [...formData.addresses];
                                    updated[idx].country = e.target.value;
                                    setFormData({ ...formData, addresses: updated });
                                  }}
                                  disabled={isViewOnly}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div style={contactListStyles.majorSection}>
                    <div style={contactListStyles.betweenRow}>
                      <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>Required & Custom Documents</h4>
                      {!isViewOnly && (
                        <Button
                          variant="primary"
                          type="button"
                          onClick={() => {
                            setFormData({
                              ...formData,
                              documents: [
                                ...(formData.documents || []),
                                {
                                  name: '',
                                  document_type: 'OTHER',
                                  file_id: '',
                                  number: '',
                                  notes: ''
                                }
                              ]
                            });
                          }}
                        >
                          + Add Document
                        </Button>
                      )}
                    </div>

                    {(formData.documents || []).length === 0 ? (
                      <div style={contactListStyles.emptyPlaceholder}>
                        No documents uploaded yet. Click "+ Add Document" to add one.
                      </div>
                    ) : (
                      <div style={contactListStyles.sidebarFormCol}>
                        {(formData.documents || []).map((doc: any, idx: number) => (
                          <div key={idx} style={contactListStyles.cardItem}>
                            {!isViewOnly && (
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = formData.documents.filter((_: any, i: number) => i !== idx);
                                  setFormData({ ...formData, documents: updated });
                                }}
                                style={contactListStyles.deleteBtnAbsolute}
                              >
                                Delete
                              </button>
                            )}

                            <div style={contactListStyles.twoColGrid}>
                              <div>
                                <label style={contactListStyles.fieldLabelSmall}>Document Type</label>
                                <Select
                                  value={doc.document_type}
                                  onChange={(val) => {
                                    const updated = [...formData.documents];
                                    updated[idx].document_type = val as string;
                                    updated[idx].name = val as string;
                                    setFormData({ ...formData, documents: updated });
                                  }}
                                  options={documentTypes.map((d: any) => ({
                                    value: d.name,
                                    label: d.name
                                  }))}
                                  placeholder="Select Document Type"
                                  disabled={isViewOnly}
                                  onCreateOption={(search) => {
                                    triggerCreateMaster('document-types', 'Document Type', async (newId) => {
                                      const list = await fetchPicklist('document-types');
                                      const found = list.find((d: any) => d.id === newId);
                                      if (found) {
                                        const updated = [...formData.documents];
                                        updated[idx].document_type = found.name;
                                        updated[idx].name = found.name;
                                        setFormData({ ...formData, documents: updated });
                                      }
                                    });
                                  }}
                                  createOptionText={(search) => search ? `Create "${search}"` : 'Create new document type'}
                                />
                              </div>
                              <div>
                                <label style={contactListStyles.fieldLabelSmall}>Document Number</label>
                                <Input
                                  value={doc.number || ''}
                                  onChange={(e) => {
                                    const updated = [...formData.documents];
                                    updated[idx].number = e.target.value;
                                    setFormData({ ...formData, documents: updated });
                                  }}
                                  placeholder="e.g. GSTIN12345, ContractRef"
                                  disabled={isViewOnly}
                                />
                              </div>
                            </div>

                            <div style={{ marginBottom: '1rem' }}>
                              <label style={contactListStyles.fieldLabelSmall}>Notes / Description</label>
                              <Input
                                value={doc.notes || ''}
                                onChange={(e) => {
                                  const updated = [...formData.documents];
                                  updated[idx].notes = e.target.value;
                                  setFormData({ ...formData, documents: updated });
                                }}
                                placeholder="Add document description or remarks..."
                                disabled={isViewOnly}
                              />
                            </div>

                            <div>
                              <label style={contactListStyles.fieldLabelSmall}>Attached File</label>
                              {doc.file_id ? (
                                <div style={contactListStyles.docRowCard}>
                                  <div style={contactListStyles.docNameWrap}>
                                    {renderFileIcon(doc.name || '')}
                                    <span style={contactListStyles.docNameText} title={doc.name || doc.file_id}>
                                      {doc.name || `File: ${doc.file_id}`}
                                    </span>
                                  </div>
                                  <div style={contactListStyles.docActionsWrap}>
                                    <a
                                      href={getFileUrl(doc)}
                                      target="_blank"
                                      rel="noreferrer"
                                      style={contactListStyles.docViewBtn}
                                    >
                                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                                      View
                                    </a>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        downloadFile(getFileUrl(doc), doc.name || doc.file_id);
                                      }}
                                      style={contactListStyles.docDownloadBtn}
                                    >
                                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                                      Download
                                    </button>
                                    {!isViewOnly && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const updated = [...formData.documents];
                                          updated[idx].file_id = '';
                                          updated[idx].name = '';
                                          setFormData({ ...formData, documents: updated });
                                        }}
                                        style={contactListStyles.docChangeBtn}
                                      >
                                        Change
                                      </button>
                                    )}
                                  </div>
                                </div>
                              ) : (
                                !isViewOnly && (
                                  <label style={contactListStyles.docUploadLabel}>
                                    Upload File
                                    <input
                                      type="file"
                                      style={{ display: 'none' }}
                                      onChange={async (e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                          try {
                                            const uploadedUrl = await uploadMediaFile(file, 'general');
                                            if (uploadedUrl) {
                                              const updated = [...formData.documents];
                                              updated[idx] = {
                                                ...updated[idx],
                                                file_id: uploadedUrl,
                                                name: file.name,
                                                file_url: uploadedUrl
                                              };
                                              setFormData({ ...formData, documents: updated });
                                            }
                                          } catch (err) {
                                            console.error(err);
                                          }
                                        }
                                      }}
                                    />
                                  </label>
                                )
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

              </div>

              <div style={contactListStyles.modalFooterToolbar}>
                <Button variant="secondary" onClick={() => setShowModal(false)}>{isViewOnly ? 'Close' : 'Cancel'}</Button>
                {!isViewOnly && <Button variant="primary" type="submit" disabled={codeExists}>{selectedItem ? 'Update' : 'Save'}</Button>}
              </div>
            </form>
          </div>
        </>
      )}

      {/* Modal for setting credentials */}
      {selectedPerson && (
        <div style={contactListStyles.modalBackdrop}>
          <div style={contactListStyles.modalCard}>
            <div style={contactListStyles.betweenRow}>
              <h3 style={contactListStyles.modalTitle}>Setup Portal Login</h3>
              <button
                onClick={() => setSelectedPerson(null)}
                style={contactListStyles.modalCloseBtn}
              >
                &times;
              </button>
            </div>
            
            <p style={contactListStyles.modalDescription}>
              {selectedPerson.email ? (
                <>Set credentials for <strong>{selectedPerson.first_name} {selectedPerson.last_name || ''}</strong>. They will use their email (<strong>{selectedPerson.email}</strong>) and password to login.</>
              ) : (
                <span style={{ color: '#dc2626', fontWeight: 600 }}>
                  ⚠️ An email address is required to setup portal login. Please close this modal, click the Edit button, and add an email address to this contact first.
                </span>
              )}
            </p>

            <form onSubmit={handleSaveCredentials} style={contactListStyles.modalForm}>
              <div style={contactListStyles.modalFieldCol}>
                <label style={contactListStyles.modalLabel}>Password</label>
                <input
                  type="password"
                  required
                  disabled={!selectedPerson.email}
                  placeholder={selectedPerson.email ? "Enter secure password" : "Email required"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  style={{
                    ...contactListStyles.modalInput,
                    backgroundColor: selectedPerson.email ? '#ffffff' : '#f1f5f9',
                    cursor: selectedPerson.email ? 'text' : 'not-allowed'
                  }}
                />
              </div>

              {credentialError && (
                <div style={contactListStyles.modalAlertDanger}>
                  ⚠️ {credentialError}
                </div>
              )}

              {credentialSuccess && (
                <div style={contactListStyles.modalAlertSuccess}>
                  ✓ {credentialSuccess}
                </div>
              )}

              <div style={contactListStyles.modalFooter}>
                <Button variant="secondary" type="button" onClick={() => setSelectedPerson(null)} disabled={isSubmitting}>Cancel</Button>
                <Button variant="primary" type="submit" disabled={isSubmitting || !password || !selectedPerson.email}>
                  {isSubmitting ? 'Saving...' : 'Save Password'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <AutoLinkByPhoneModal
        isOpen={showAutoLinkModal}
        onClose={() => setShowAutoLinkModal(false)}
        onLinked={() => {
          if (onRefresh) onRefresh();
        }}
      />
    </div>
  );
};

