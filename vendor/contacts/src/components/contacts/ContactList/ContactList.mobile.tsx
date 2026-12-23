import React, { useState } from 'react';
import { Download, PhoneCall, Filter, Plus, X, Phone, Mail, MapPin, FileText, UserCheck, Trash2, Edit3, Eye, ChevronRight } from 'lucide-react';
import { Button, Input, Select } from '@geeksman/core-ui';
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
  ...rest
}) => {
  const [showAutoLinkModal, setShowAutoLinkModal] = useState(false);
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);
  const [selectedDetailContact, setSelectedDetailContact] = useState<Contact | null>(null);

  const activeFilterCount = Object.values(columnFilters).filter(Boolean).length;
  const remainingCount = Math.max(0, total - data.length);

  return (
    <div style={contactListStyles.mobileContainer}>
      {/* Header Banner */}
      <div style={contactListStyles.mobileHeader}>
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
      <div style={contactListStyles.mobileSearchWrap}>
        <div style={{ flex: 1, position: 'relative' }}>
          <Input 
            value={searchVal} 
            onChange={e => setSearchVal(e.target.value)} 
            placeholder={`Search ${label.toLowerCase()}...`} 
            style={contactListStyles.mobileSearchInput}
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
        <div style={contactListStyles.mobileLoadingState}>
          <div style={{ display: 'inline-block', width: '24px', height: '24px', border: '3px solid #cbd5e1', borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 0.8s linear infinite', marginBottom: '0.5rem' }} />
          <div>Loading {label.toLowerCase()}...</div>
        </div>
      ) : data.length === 0 ? (
        <div style={contactListStyles.mobileEmptyState}>
          <p style={{ margin: 0, fontWeight: 600, fontSize: '0.9rem' }}>No {label.toLowerCase()} found</p>
          <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem' }}>Try clearing filters or search term</p>
        </div>
      ) : (
        <div style={contactListStyles.mobileCardList}>
          {data.map((item, idx) => {
            const formattedPhone = formatContactPhones(item);
            const cleanPhone = formattedPhone.replace(/[^0-9+]/g, '');
            const gstNo = item.documents?.find((d: any) => d.document_type === 'GSTIN' || d.name?.includes('GST'))?.number || '';
            const bgZebra = idx % 2 === 0 ? '#ffffff' : '#f8fafc';

            return (
              <div 
                key={item.id} 
                onClick={() => setSelectedDetailContact(item)}
                style={{ 
                  backgroundColor: bgZebra, 
                  padding: '0.75rem 0.85rem', 
                  borderBottom: idx < data.length - 1 ? '1px solid #e2e8f0' : 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  minHeight: '52px',
                  position: 'relative'
                }}
              >
                {/* Sleek Inline Serial Number Badge */}
                <span style={contactListStyles.mobileIndexBadge}>
                  {idx + 1}
                </span>

                {/* Glossy 3D SVG Contact Emblem */}
                <div style={contactListStyles.mobileEmblem}>
                  <UserCheck size={20} color="#ffffff" style={{ filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.25))' }} />
                </div>

                <div style={{ minWidth: 0, flex: 1 }}>
                  {/* Complete Display Name */}
                  <div style={contactListStyles.mobileItemName}>
                    {item.display_name}
                  </div>

                  {/* Phone with Call & WhatsApp Action Links + GST / Code */}
                  <div style={contactListStyles.mobileItemMetaRow}>
                    {formattedPhone && (
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.775rem', fontWeight: 600, color: '#0284c7' }}>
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
                      </div>
                    )}

                    {gstNo ? (
                      <span style={contactListStyles.mobileGstBadge}>
                        GST: {gstNo}
                      </span>
                    ) : (
                      <span style={contactListStyles.mobileCodeBadge}>
                        #{item.code}
                      </span>
                    )}
                  </div>
                </div>
              </div>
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

      {/* Slide-Up Line Item Detail Bottom Sheet Drawer */}
      {selectedDetailContact && (
        <>
          <div 
            onClick={() => setSelectedDetailContact(null)}
            style={contactListStyles.mobileDetailBackdrop}
          />
          <div style={contactListStyles.mobileDetailDrawer}>
            {/* Drawer Header */}
            <div style={contactListStyles.mobileDetailHeader}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={contactListStyles.mobileIndexBadge}>
                    #{selectedDetailContact.code}
                  </span>
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                    {selectedDetailContact.display_name}
                  </h2>
                </div>
                {selectedDetailContact.legal_name && (
                  <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '4px 0 0 0' }}>
                    Legal Name: {selectedDetailContact.legal_name}
                  </p>
                )}
              </div>
              <button
                onClick={() => setSelectedDetailContact(null)}
                style={contactListStyles.mobileDetailCloseBtn}
              >
                <X size={18} />
              </button>
            </div>

            {/* Scrollable Drawer Body */}
            <div style={contactListStyles.mobileDetailBody}>
              
              {/* Contact Info Group */}
              <div style={contactListStyles.mobileDetailSection}>
                <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '0.85rem', fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.03em' }}>Contact Information</h4>
                
                {formatContactPhones(selectedDetailContact) && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.875rem', color: '#0f172a' }}>
                    <Phone size={15} color="#0284c7" />
                    <span style={{ fontWeight: 600, color: '#0284c7' }}>{formatContactPhones(selectedDetailContact)}</span>
                  </div>
                )}
                
                {formatContactEmails(selectedDetailContact) && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.875rem', color: '#0f172a' }}>
                    <Mail size={15} color="#475569" />
                    <span>{formatContactEmails(selectedDetailContact)}</span>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#64748b', marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid #e2e8f0' }}>
                  <span>Status: <strong style={{ color: (selectedDetailContact.status === 'ACTIVE' || !selectedDetailContact.status) ? '#16a34a' : '#dc2626' }}>{selectedDetailContact.status || 'ACTIVE'}</strong></span>
                  <span>Type: <strong>{selectedDetailContact.contact_type || role}</strong></span>
                </div>
              </div>

              {/* Profiles & Additional Fields */}
              {selectedDetailContact.customer_profile && (
                <div style={{ backgroundColor: '#f0fdf4', padding: '1rem', borderRadius: '12px', border: '1px solid #bbf7d0' }}>
                  <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.85rem', fontWeight: 700, color: '#166534' }}>Customer Profile</h4>
                  <div style={{ fontSize: '0.8rem', color: '#14532d', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <div>Credit Limit: <strong>₹{(selectedDetailContact.customer_profile.credit_limit || 0).toLocaleString('en-IN')}</strong></div>
                    <div>Payment Terms: <strong>{selectedDetailContact.customer_profile.payment_terms || 'NET30'}</strong></div>
                  </div>
                </div>
              )}

              {selectedDetailContact.notes && (
                <div style={{ backgroundColor: '#fffbeb', padding: '0.85rem 1rem', borderRadius: '12px', border: '1px solid #fde68a', fontSize: '0.825rem', color: '#92400e' }}>
                  <strong>Notes:</strong> {selectedDetailContact.notes}
                </div>
              )}
            </div>

            {/* Quick Action Footer Bar */}
            <div style={contactListStyles.mobileDetailFooter}>
              {handleOpenView && (
                <button
                  onClick={() => {
                    const item = selectedDetailContact;
                    setSelectedDetailContact(null);
                    handleOpenView(item);
                  }}
                  style={contactListStyles.mobileViewBtn}
                >
                  <Eye size={16} />
                  <span>360 View</span>
                </button>
              )}

              <button
                onClick={() => {
                  const item = selectedDetailContact;
                  setSelectedDetailContact(null);
                  handleOpenEdit(item);
                }}
                style={contactListStyles.mobileEditBtn}
              >
                <Edit3 size={16} />
                <span>Edit Profile</span>
              </button>

              {handleDelete && (
                <button
                  onClick={() => {
                    const id = selectedDetailContact.id;
                    setSelectedDetailContact(null);
                    handleDelete(id);
                  }}
                  style={contactListStyles.mobileDeleteBtn}
                  title="Delete Contact"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          </div>
        </>
      )}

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
