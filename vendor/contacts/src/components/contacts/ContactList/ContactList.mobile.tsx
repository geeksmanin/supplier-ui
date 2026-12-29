import React, { useState } from 'react';
import { Download, PhoneCall, Filter, Plus, X, Phone, Trash2, Edit3, Eye, KeyRound } from 'lucide-react';
import { Button, Input, Select, WhatsAppListItem, WhatsAppRecordChatView } from '@geeksman/core-ui';
import { Contact, formatContactPhones, formatContactEmails } from './ContactList';
import { AutoLinkByPhoneModal } from '../AutoLinkByPhoneModal';
import { contactListStyles } from './ContactList.styles';

interface Props {
  role: 'CUSTOMER' | 'SUPPLIER' | 'VENDOR' | 'EMPLOYEE';
  label: string;
  data: Contact[];
  total: number;
  loading: boolean;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  pageSize: number;
  setPageSize: (limit: number) => void;
  searchVal: string;
  setSearchVal: (val: string) => void;
  handleOpenCreate: () => void;
  handleOpenEdit: (item: Contact) => void;
  handleOpenView?: (item: Contact) => void;
  handleDelete?: (id: string) => void;
  handleExportAll?: () => void;
  isExporting?: boolean;
  columnFilters?: Record<string, string>;
  setColumnFilters?: (filters: any) => void;
  onResetAll?: () => void;
  [key: string]: any;
}

export const ContactListMobile: React.FC<Props> = ({
  role,
  label,
  data,
  total,
  loading,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  searchVal,
  setSearchVal,
  handleOpenCreate,
  handleOpenEdit,
  handleOpenView,
  handleDelete,
  handleExportAll,
  isExporting,
  columnFilters = {},
  setColumnFilters,
  onResetAll,
  onOpenPortalLogin,
  ...rest
}) => {
  const [showAutoLinkModal, setShowAutoLinkModal] = useState(false);
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);
  const [selectedDetailContact, setSelectedDetailContact] = useState<Contact | null>(null);

  const activeFilterCount = Object.values(columnFilters).filter(Boolean).length;
  const remainingCount = Math.max(0, total - data.length);

  return (
    <div style={{ ...contactListStyles.mobileContainer, padding: 0, margin: 0, backgroundColor: '#FFFFFF' }}>
      {/* Header Banner */}
      <div style={{ ...contactListStyles.mobileHeader, padding: '10px 12px 4px 12px', margin: 0, backgroundColor: '#FFFFFF' }}>
        <div>
          <h1 style={contactListStyles.mobileTitle}>{label}</h1>
        </div>
        <div style={contactListStyles.mobileHeaderActions}>
          {handleExportAll && (
            <button
              onClick={handleExportAll}
              disabled={isExporting}
              style={contactListStyles.mobileExportBtn}
              title="Export to Excel"
            >
              <Download size={13} />
              <span>{isExporting ? '...' : 'Export'}</span>
            </button>
          )}
          <button
            onClick={() => setShowAutoLinkModal(true)}
            style={contactListStyles.mobileLinkBtn}
            title="Search & link by mobile"
          >
            <PhoneCall size={13} color="#0284c7" />
            <span>Link</span>
          </button>
        </div>
      </div>

      {/* Single Top Search Bar with Icon-Only Filter Button */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 12px',
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid #F0F2F5',
        position: 'sticky',
        top: 0,
        zIndex: 15,
      }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <Input 
            value={searchVal} 
            onChange={e => setSearchVal(e.target.value)} 
            placeholder={`Search ${label.toLowerCase()}...`} 
            style={{
              ...contactListStyles.mobileSearchInput,
              backgroundColor: '#F0F2F5',
              borderRadius: '24px',
              border: 'none',
              padding: '0 2.2rem 0 14px',
              height: '38px',
            }}
          />
          {searchVal && (
            <button
              onClick={() => setSearchVal('')}
              style={contactListStyles.mobileSearchClearBtn}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Icon-Only Filter Trigger Button */}
        <button
          onClick={() => setShowFilterDrawer(true)}
          style={activeFilterCount > 0 ? contactListStyles.mobileFilterBtnActive : contactListStyles.mobileFilterBtnInactive}
          title="Filter options"
        >
          <Filter size={18} color={activeFilterCount > 0 ? '#2563eb' : '#64748b'} />
          {activeFilterCount > 0 && (
            <span style={contactListStyles.mobileActiveFilterBadge}>
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Tabular DataList with Zebra Striping (No Spacing Between Rows) */}
      {loading && data.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {[1, 2, 3, 4, 5].map((idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '12px 14px', borderBottom: '1px solid #f0f2f5' }}>
              <div style={{ width: '46px', height: '46px', borderRadius: '50%', backgroundColor: '#f1f5f9', flexShrink: 0 }} />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ width: '48%', height: '15px', borderRadius: '4px', backgroundColor: '#f1f5f9' }} />
                <div style={{ width: '72%', height: '12px', borderRadius: '4px', backgroundColor: '#f8fafc' }} />
              </div>
            </div>
          ))}
        </div>
      ) : data.length === 0 ? (
        <div style={contactListStyles.mobileEmptyState}>
          <p style={{ margin: 0, fontWeight: 600, fontSize: '0.9rem' }}>No {label.toLowerCase()} found</p>
          <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem' }}>Try clearing filters or search term</p>
        </div>
      ) : (
        <div style={{ width: '100%', backgroundColor: '#FFFFFF', margin: 0, padding: 0 }}>
          {data.map((item, idx) => {
            const formattedPhone = formatContactPhones(item);
            const cleanPhone = formattedPhone.replace(/[^0-9+]/g, '');
            const gstNo = item.documents?.find((d: any) => d.document_type === 'GSTIN' || d.name?.includes('GST'))?.number || '';

            return (
              <WhatsAppListItem
                key={item.id}
                isMobile={true}
                onClick={() => setSelectedDetailContact(item)}
                data={{
                  id: String(item.id),
                  title: item.display_name,
                  subtitle: formattedPhone ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                      <a
                        href={`tel:${cleanPhone}`}
                        onClick={e => e.stopPropagation()}
                        style={contactListStyles.mobilePhoneCallLink}
                        title="Call Phone"
                      >
                        <Phone size={12} color="#0284c7" />
                        <span>{formattedPhone}</span>
                      </a>
                      <a
                        href={`https://wa.me/${cleanPhone}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={e => e.stopPropagation()}
                        style={contactListStyles.mobilePhoneWaLink}
                        title="Open WhatsApp"
                      >
                        <svg viewBox="0 0 24 24" width="13" height="13" fill="#22c55e">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.458 5.704 1.459h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                        </svg>
                      </a>
                    </span>
                  ) : (item.legal_name || 'Tap to view contact chat'),
                  avatarBg: '#E7FCE3',
                  statusBadge: gstNo
                    ? { label: gstNo, color: '#008069', bg: '#E7FCE3' }
                    : undefined,
                }}
              />
            );
          })}
        </div>
      )}

      {/* "Load More" Pagination Footer with Count */}
      {data.length > 0 && (
        <div style={contactListStyles.mobilePaginationWrap}>
          <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 500 }}>
            Showing <strong>{data.length}</strong> of <strong>{total}</strong> {label.toLowerCase()}
          </span>

          {data.length < total && (
            <button
              onClick={() => {
                if (!loading) {
                  setPageSize(pageSize + 10);
                }
              }}
              disabled={loading}
              style={contactListStyles.mobileLoadMoreBtn}
            >
              {loading ? 'Loading...' : `Load More (${remainingCount} remaining)`}
            </button>
          )}
        </div>
      )}

      {/* Floating Action Button (FAB) for Resource Creation */}
      <button 
        onClick={handleOpenCreate} 
        style={contactListStyles.mobileFabBtn}
        title={`Add New ${label}`}
      >
        <Plus size={26} color="#ffffff" />
      </button>

      {/* Slide-Up Filter Bottom Sheet Drawer */}
      {showFilterDrawer && (
        <>
          <div 
            onClick={() => setShowFilterDrawer(false)}
            style={contactListStyles.mobileDetailBackdrop}
          />
          <div style={contactListStyles.mobileDetailDrawer}>
            <div style={contactListStyles.mobileDetailHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Filter size={18} color="#2563eb" />
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>Filter {label}</h3>
              </div>
              <button
                onClick={() => setShowFilterDrawer(false)}
                style={contactListStyles.mobileDetailCloseBtn}
              >
                <X size={20} />
              </button>
            </div>

            <div style={contactListStyles.mobileDetailBody}>
              <div>
                <label style={contactListStyles.fieldLabel}>Status</label>
                <Select
                  value={columnFilters['status'] || ''}
                  onChange={(val) => setColumnFilters && setColumnFilters({ ...columnFilters, status: val })}
                  options={[
                    { value: '', label: 'All Statuses' },
                    { value: 'ACTIVE', label: 'Active' },
                    { value: 'INACTIVE', label: 'Inactive' }
                  ]}
                  placeholder="Filter by Status"
                />
              </div>

              <div>
                <label style={contactListStyles.fieldLabel}>Contact Type</label>
                <Input
                  value={columnFilters['contact_type'] || ''}
                  onChange={e => setColumnFilters && setColumnFilters({ ...columnFilters, contact_type: e.target.value })}
                  placeholder="Filter by contact type..."
                />
              </div>

              <div>
                <label style={contactListStyles.fieldLabel}>Code / Identifier</label>
                <Input
                  value={columnFilters['code'] || ''}
                  onChange={e => setColumnFilters && setColumnFilters({ ...columnFilters, code: e.target.value })}
                  placeholder="Filter by code..."
                />
              </div>
            </div>

            <div style={contactListStyles.mobileDetailFooter}>
              <Button
                variant="secondary"
                onClick={() => {
                  if (onResetAll) onResetAll();
                  else if (setColumnFilters) setColumnFilters({});
                  setShowFilterDrawer(false);
                }}
                style={{ flex: 1 }}
              >
                Reset
              </Button>
              <Button
                variant="primary"
                onClick={() => setShowFilterDrawer(false)}
                style={{ flex: 1 }}
              >
                Apply Filters
              </Button>
            </div>
          </div>
        </>
      )}

      {/* Full-Screen WhatsApp Chat-Style Contact Detail View */}
      <WhatsAppRecordChatView
        isOpen={Boolean(selectedDetailContact)}
        onClose={() => setSelectedDetailContact(null)}
        contextLabel="CONTACT PROFILE"
        detail={
          selectedDetailContact
            ? {
                title: selectedDetailContact.display_name,
                subtitle: selectedDetailContact.legal_name || `#${selectedDetailContact.code}`,
                sections: [
                  {
                    title: 'Contact Information',
                    properties: [
                      { label: 'Phone', value: formatContactPhones(selectedDetailContact) || 'N/A' },
                      { label: 'Email', value: formatContactEmails(selectedDetailContact) || 'N/A' },
                      { label: 'Status', value: selectedDetailContact.status || 'ACTIVE' },
                      { label: 'Type', value: selectedDetailContact.contact_type || role },
                      ...(selectedDetailContact.notes
                        ? [{ label: 'Notes', value: selectedDetailContact.notes, fullWidth: true }]
                        : []),
                    ],
                  },
                  ...(selectedDetailContact.customer_profile
                    ? [
                        {
                          title: 'Customer Profile',
                          properties: [
                            {
                              label: 'Credit Limit',
                              value: `₹${(selectedDetailContact.customer_profile.credit_limit || 0).toLocaleString('en-IN')}`,
                            },
                            {
                              label: 'Payment Terms',
                              value: selectedDetailContact.customer_profile.payment_terms || 'NET30',
                            },
                          ],
                        },
                      ]
                    : []),
                ],
                actions: [
                  ...(onOpenPortalLogin
                    ? [
                        {
                          label: 'Setup Portal Login',
                          icon: <KeyRound size={15} />,
                          variant: 'secondary' as const,
                          onClick: () => {
                            const item = selectedDetailContact;
                            setSelectedDetailContact(null);
                            onOpenPortalLogin(item);
                          },
                        },
                      ]
                    : []),
                  ...(handleOpenView
                    ? [
                        {
                          label: '360 View',
                          icon: <Eye size={15} />,
                          variant: 'secondary' as const,
                          onClick: () => {
                            const item = selectedDetailContact;
                            setSelectedDetailContact(null);
                            handleOpenView(item);
                          },
                        },
                      ]
                    : []),
                  {
                    label: 'Edit Profile',
                    icon: <Edit3 size={15} />,
                    variant: 'primary' as const,
                    onClick: () => {
                      const item = selectedDetailContact;
                      setSelectedDetailContact(null);
                      handleOpenEdit(item);
                    },
                  },
                  ...(handleDelete
                    ? [
                        {
                          label: 'Delete',
                          icon: <Trash2 size={15} />,
                          variant: 'danger' as const,
                          onClick: () => {
                            const id = selectedDetailContact.id;
                            setSelectedDetailContact(null);
                            handleDelete(id);
                          },
                        },
                      ]
                    : []),
                ],
              }
            : null
        }
      />

      <AutoLinkByPhoneModal
        isOpen={showAutoLinkModal}
        onClose={() => setShowAutoLinkModal(false)}
        onLinked={() => {
          if (rest.onRefresh) rest.onRefresh();
        }}
      />
    </div>
  );
};
