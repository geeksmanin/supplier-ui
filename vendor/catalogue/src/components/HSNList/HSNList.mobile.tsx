import React from 'react';
import { Button, ConfirmModal, Select } from '@geeksman/core-ui';
import { BookmarkCheck, BookmarkPlus, Plus, Search } from 'lucide-react';

export interface HSNReferenceItem {
  hsn: string;
  description: string;
  chapter: number;
  chapter_title: string;
  igst: number;
  bcd: number;
  sws: number;
  cess: number;
}

export interface HSNItem {
  id: number | string;
  code: string;
  description: string;
  tax_rules: string | any[];
}

export interface ChapterSummary {
  chapter: number;
  title: string;
  count: number;
}

export interface HSNListMobileProps {
  activeTab: 'national' | 'tenant';
  setActiveTab: (tab: 'national' | 'tenant') => void;
  directoryList: HSNReferenceItem[];
  directoryLoading: boolean;
  directorySearch: string;
  setDirectorySearch: (search: string) => void;
  selectedChapter: string;
  setSelectedChapter: (chapter: string) => void;
  chaptersList: ChapterSummary[];
  directoryPage: number;
  setDirectoryPage: (page: number) => void;
  directoryPageSize: number;
  setDirectoryPageSize: (size: number) => void;
  directoryTotal: number;
  fetchDirectory: () => void;
  tenantHsnList: HSNItem[];
  tenantLoading: boolean;
  tenantSearch: string;
  setTenantSearch: (search: string) => void;
  tenantPage: number;
  setTenantPage: (page: number) => void;
  tenantPageSize: number;
  setTenantPageSize: (size: number) => void;
  tenantTotal: number;
  fetchTenantHSN: () => void;
  handleOpenCreate: () => void;
  handleBookmarkFromDirectory: (refItem: HSNReferenceItem) => void;
  handleOpenEdit: (hsn: HSNItem) => void;
  handleDelete: (id: number | string) => void;
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;
  editingHSN: HSNItem | null;
  formData: { code: string; description: string; gst_rate: number };
  setFormData: (data: any) => void;
  handleSubmit: (e: React.FormEvent) => void;
  deleteModalOpen: boolean;
  confirmDelete: () => void;
  setDeleteModalOpen: (open: boolean) => void;
  setHsnToDelete: (id: any) => void;
}

export const HSNListMobile: React.FC<HSNListMobileProps> = ({
  activeTab,
  setActiveTab,
  directoryList,
  directoryLoading,
  directorySearch,
  setDirectorySearch,
  selectedChapter,
  setSelectedChapter,
  chaptersList,
  directoryPageSize,
  setDirectoryPageSize,
  directoryTotal,
  tenantHsnList,
  tenantLoading,
  tenantSearch,
  setTenantSearch,
  tenantPageSize,
  setTenantPageSize,
  tenantTotal,
  handleOpenCreate,
  handleBookmarkFromDirectory,
  handleOpenEdit,
  handleDelete,
  isModalOpen,
  setIsModalOpen,
  editingHSN,
  formData,
  setFormData,
  handleSubmit,
  deleteModalOpen,
  confirmDelete,
  setDeleteModalOpen,
  setHsnToDelete,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%', paddingBottom: '5rem', position: 'relative' }}>
      {/* Segmented Control Switcher */}
      <div style={{ display: 'flex', backgroundColor: '#e2e8f0', padding: '3px', borderRadius: '12px', gap: '2px' }}>
        <button
          type="button"
          onClick={() => setActiveTab('national')}
          style={{
            flex: 1,
            padding: '0.6rem 0.5rem',
            borderRadius: '9px',
            border: 'none',
            fontSize: '0.78rem',
            fontWeight: activeTab === 'national' ? 700 : 600,
            backgroundColor: activeTab === 'national' ? '#ffffff' : 'transparent',
            color: activeTab === 'national' ? '#2563eb' : '#64748b',
            boxShadow: activeTab === 'national' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
            cursor: 'pointer',
            textAlign: 'center',
          }}
        >
          National HSN ({directoryTotal ? directoryTotal.toLocaleString() : '14,400+'})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('tenant')}
          style={{
            flex: 1,
            padding: '0.6rem 0.5rem',
            borderRadius: '9px',
            border: 'none',
            fontSize: '0.78rem',
            fontWeight: activeTab === 'tenant' ? 700 : 600,
            backgroundColor: activeTab === 'tenant' ? '#ffffff' : 'transparent',
            color: activeTab === 'tenant' ? '#2563eb' : '#64748b',
            boxShadow: activeTab === 'tenant' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
            cursor: 'pointer',
            textAlign: 'center',
          }}
        >
          Tenant Overrides ({tenantTotal})
        </button>
      </div>

      {/* VIEW 1: NATIONAL DIRECTORY */}
      {activeTab === 'national' && (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {/* Search Input */}
            <div style={{ position: 'relative', width: '100%' }}>
              <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                placeholder="Search HSN code or keyword..."
                value={directorySearch}
                onChange={(e) => setDirectorySearch(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.65rem 2.25rem 0.65rem 2.25rem',
                  borderRadius: '12px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.85rem',
                  outline: 'none',
                  backgroundColor: '#ffffff',
                  boxSizing: 'border-box',
                }}
              />
              {directorySearch && (
                <button
                  onClick={() => setDirectorySearch('')}
                  style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '0.8rem' }}
                >
                  ✕
                </button>
              )}
            </div>

            {/* Chapter Picker Dropdown */}
            <Select
              value={selectedChapter}
              onChange={(val) => setSelectedChapter(String(val || ''))}
              placeholder="Filter by Chapter..."
              options={[
                { value: '', label: 'All Chapters (1–98)' },
                ...chaptersList.map((c) => ({
                  value: String(c.chapter),
                  label: `Ch ${c.chapter}: ${c.title} (${c.count})`,
                })),
              ]}
            />
          </div>

          {directoryLoading && <div style={{ textAlign: 'center', padding: '1.5rem', color: '#64748b', fontSize: '0.85rem' }}>Loading national HSN directory...</div>}

          {/* Cards List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {directoryList.map((item, idx) => {
              const rate = Number(item.igst) || 0;
              const rateColor = rate >= 28 ? '#b91c1c' : rate >= 18 ? '#1d4ed8' : '#047857';
              const rateBg = rate >= 28 ? '#fef2f2' : rate >= 18 ? '#eff6ff' : '#ecfdf5';
              const rateBorder = rate >= 28 ? '#fecaca' : rate >= 18 ? '#bfdbfe' : '#a7f3d0';

              return (
                <div
                  key={`${item.hsn}-${idx}`}
                  style={{
                    padding: '1rem',
                    backgroundColor: '#ffffff',
                    borderRadius: '14px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.5rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span
                      style={{
                        fontFamily: 'monospace',
                        fontWeight: 800,
                        fontSize: '0.88rem',
                        color: '#1d4ed8',
                        backgroundColor: '#eff6ff',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        border: '1px solid #bfdbfe',
                      }}
                    >
                      {item.hsn}
                    </span>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        color: rateColor,
                        backgroundColor: rateBg,
                        border: `1px solid ${rateBorder}`,
                        padding: '2px 8px',
                        borderRadius: '6px',
                      }}
                    >
                      {rate}% GST
                    </span>
                  </div>

                  <p style={{ margin: 0, fontSize: '0.85rem', color: '#0f172a', lineHeight: 1.4, fontWeight: 600 }}>
                    {item.description}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.4rem', borderTop: '1px solid #f1f5f9' }}>
                    <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
                      Ch {item.chapter}: {item.chapter_title ? (item.chapter_title.length > 25 ? `${item.chapter_title.slice(0, 25)}...` : item.chapter_title) : ''}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleBookmarkFromDirectory(item)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        backgroundColor: '#eff6ff',
                        border: '1px solid #bfdbfe',
                        borderRadius: '8px',
                        padding: '0.35rem 0.65rem',
                        fontSize: '0.75rem',
                        color: '#2563eb',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      <BookmarkPlus size={13} />
                      <span>Save Override</span>
                    </button>
                  </div>
                </div>
              );
            })}
            {directoryList.length === 0 && !directoryLoading && (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af', fontSize: '0.85rem' }}>No tariff codes found</div>
            )}
          </div>

          {/* Load More Button */}
          {directoryList.length < directoryTotal && (
            <Button
              variant="secondary"
              onClick={() => setDirectoryPageSize((directoryPageSize || directoryList.length) + 25)}
              style={{ width: '100%', height: '42px', borderRadius: '12px', fontWeight: 600, marginTop: '0.5rem' }}
            >
              Load More Tariff Items ({directoryTotal - directoryList.length} remaining)
            </Button>
          )}
        </>
      )}

      {/* VIEW 2: TENANT CUSTOM OVERRIDES */}
      {activeTab === 'tenant' && (
        <>
          <div style={{ position: 'relative', width: '100%' }}>
            <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              type="text"
              placeholder="Search custom HSN codes..."
              value={tenantSearch}
              onChange={(e) => setTenantSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '0.65rem 2.25rem 0.65rem 2.25rem',
                borderRadius: '12px',
                border: '1px solid #cbd5e1',
                fontSize: '0.85rem',
                outline: 'none',
                backgroundColor: '#ffffff',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {tenantLoading && <div style={{ textAlign: 'center', padding: '1.5rem', color: '#64748b', fontSize: '0.85rem' }}>Loading custom HSN overrides...</div>}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {tenantHsnList.map((hsn) => {
              let gstRate = 18;
              try {
                const rules = typeof hsn.tax_rules === 'string' ? JSON.parse(hsn.tax_rules) : (hsn.tax_rules || []);
                const igst = rules.find((r: any) => r.tax_type === 'IGST');
                if (igst) gstRate = igst.rate;
              } catch (e) {}

              return (
                <div
                  key={hsn.id}
                  style={{
                    padding: '1rem',
                    backgroundColor: '#ffffff',
                    borderRadius: '14px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.4rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontFamily: 'monospace', fontWeight: 800, fontSize: '0.88rem', color: '#059669', backgroundColor: '#ecfdf5', padding: '2px 8px', borderRadius: '6px', border: '1px solid #a7f3d0' }}>
                      {hsn.code}
                    </span>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#047857', backgroundColor: '#ecfdf5', padding: '2px 8px', borderRadius: '6px', border: '1px solid #a7f3d0' }}>
                      {gstRate}% GST
                    </span>
                  </div>

                  <p style={{ margin: 0, fontSize: '0.85rem', color: '#0f172a', fontWeight: 600, lineHeight: 1.4 }}>
                    {hsn.description || 'No description'}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', paddingTop: '0.4rem', borderTop: '1px solid #f1f5f9' }}>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(hsn)}
                      style={{ border: 'none', backgroundColor: '#eff6ff', color: '#2563eb', padding: '0.35rem 0.65rem', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(hsn.id)}
                      style={{ border: 'none', backgroundColor: '#fef2f2', color: '#ef4444', padding: '0.35rem 0.65rem', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
            {tenantHsnList.length === 0 && !tenantLoading && (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af', fontSize: '0.85rem' }}>No custom HSN overrides created</div>
            )}
          </div>

          {tenantHsnList.length < tenantTotal && (
            <Button
              variant="secondary"
              onClick={() => setTenantPageSize((tenantPageSize || tenantHsnList.length) + 20)}
              style={{ width: '100%', height: '42px', borderRadius: '12px', fontWeight: 600, marginTop: '0.5rem' }}
            >
              Load More Overrides ({tenantTotal - tenantHsnList.length} remaining)
            </Button>
          )}
        </>
      )}

      {/* Floating Action Button (FAB) */}
      <button
        type="button"
        onClick={handleOpenCreate}
        style={{
          position: 'fixed',
          bottom: '84px',
          right: '20px',
          width: '56px',
          height: '56px',
          borderRadius: '28px',
          backgroundColor: '#2563eb',
          color: '#ffffff',
          border: 'none',
          fontSize: '1.75rem',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 20px -4px rgba(37, 99, 235, 0.45)',
          cursor: 'pointer',
          zIndex: 100,
        }}
        title="Add Custom HSN"
      >
        +
      </button>

      {/* Bottom Sheet Form Drawer */}
      {isModalOpen && (
        <>
          <div
            style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(2px)', zIndex: 1000 }}
            onClick={() => setIsModalOpen(false)}
          />
          <div
            style={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: '#ffffff',
              borderRadius: '24px 24px 0 0',
              padding: '1.5rem',
              zIndex: 1001,
              boxShadow: '0 -10px 40px rgba(0,0,0,0.2)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              maxHeight: '85vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ width: '36px', height: '4px', backgroundColor: '#cbd5e1', borderRadius: '2px', margin: '0 auto 0.5rem auto' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <BookmarkCheck size={18} style={{ color: '#2563eb' }} />
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
                  {editingHSN ? 'Edit Custom HSN Master' : 'Save Custom HSN Master'}
                </h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} style={{ border: 'none', background: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#64748b' }}>✕</button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '0.3rem' }}>HSN / SAC Code *</label>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="e.g. 85171300 or 3923"
                  style={{ width: '100%', padding: '0.65rem 0.75rem', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '0.88rem', fontFamily: 'monospace', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '0.3rem' }}>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Tariff item description..."
                  style={{ width: '100%', padding: '0.65rem 0.75rem', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '0.88rem', minHeight: '70px', outline: 'none', resize: 'vertical', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '0.3rem' }}>GST Rate (%)</label>
                <Select
                  value={String(formData.gst_rate)}
                  onChange={(val) => setFormData({ ...formData, gst_rate: Number(val) })}
                  options={[
                    { value: '0', label: '0% GST (Exempt)' },
                    { value: '5', label: '5% GST (Reduced)' },
                    { value: '12', label: '12% GST (Standard)' },
                    { value: '18', label: '18% GST (Standard)' },
                    { value: '28', label: '28% GST (Higher)' },
                  ]}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)} style={{ flex: 1, borderRadius: '8px' }}>
                  Cancel
                </Button>
                <Button type="submit" style={{ flex: 1, borderRadius: '8px', backgroundColor: '#2563eb' }}>
                  Save HSN Master
                </Button>
              </div>
            </form>
          </div>
        </>
      )}

      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Delete HSN Master"
        message="Are you sure you want to delete this custom HSN override? This action cannot be undone."
        onConfirm={confirmDelete}
        onCancel={() => {
          setDeleteModalOpen(false);
          setHsnToDelete(null);
        }}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
};
