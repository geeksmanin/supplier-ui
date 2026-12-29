import React from 'react';
import { Button, ConfirmModal, Select } from '@geeksman/core-ui';
import { BookmarkCheck, BookmarkPlus, Search } from 'lucide-react';
import { hsnStyles } from './HSNList.styles';
import type { HSNListViewProps } from './HSNList.types';

export const HSNListMobile: React.FC<HSNListViewProps> = ({
  activeTab, setActiveTab, directoryList, directoryLoading, directorySearch, setDirectorySearch,
  selectedChapter, setSelectedChapter, chaptersList, directoryPageSize, setDirectoryPageSize,
  directoryTotal, tenantHsnList, tenantLoading, tenantSearch, setTenantSearch,
  tenantPageSize, setTenantPageSize, tenantTotal, handleOpenCreate, handleBookmarkFromDirectory,
  handleOpenEdit, handleDelete, isModalOpen, setIsModalOpen, editingHSN, formData, setFormData,
  handleSubmit, deleteModalOpen, confirmDelete, setDeleteModalOpen, setHsnToDelete,
}) => {
  return (
    <div style={hsnStyles.mobileContainer}>
      <div style={hsnStyles.mobileTabGroup}>
        <button
          type="button"
          onClick={() => setActiveTab('national')}
          style={{ flex: 1, padding: '0.6rem 0.5rem', borderRadius: '9px', border: 'none', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', ...(activeTab === 'national' ? hsnStyles.tabBtnActive : hsnStyles.tabBtnInactive) }}
        >
          National HSN ({directoryTotal ? directoryTotal.toLocaleString() : '14,400+'})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('tenant')}
          style={{ flex: 1, padding: '0.6rem 0.5rem', borderRadius: '9px', border: 'none', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', ...(activeTab === 'tenant' ? hsnStyles.tabBtnActive : hsnStyles.tabBtnInactive) }}
        >
          Tenant Overrides ({tenantTotal})
        </button>
      </div>

      {activeTab === 'national' && (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <div style={{ position: 'relative', width: '100%' }}>
              <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input type="text" placeholder="Search HSN code or keyword..." value={directorySearch} onChange={(e) => setDirectorySearch(e.target.value)} style={hsnStyles.mobileSearchInput} />
            </div>
            <Select
              value={selectedChapter}
              onChange={(val) => setSelectedChapter(String(val || ''))}
              placeholder="Filter by Chapter..."
              options={[{ value: '', label: 'All Chapters (1–98)' }, ...chaptersList.map((c) => ({ value: String(c.chapter), label: `Ch ${c.chapter}: ${c.title} (${c.count})` }))]}
            />
          </div>
          {directoryLoading && <div style={hsnStyles.mobileCard}><div style={{ height: '48px', backgroundColor: '#f1f5f9', borderRadius: '8px' }} /></div>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {directoryList.map((item, idx) => (
              <div key={`${item.hsn}-${idx}`} style={hsnStyles.mobileCard}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={hsnStyles.codeBadge}>{item.hsn}</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>{Number(item.igst) || 0}% GST</span>
                </div>
                <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600 }}>{item.description}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.4rem' }}>
                  <span style={{ fontSize: '0.72rem' }}>Ch {item.chapter}: {item.chapter_title ? `${item.chapter_title.slice(0, 25)}` : ''}</span>
                  <button type="button" onClick={() => handleBookmarkFromDirectory(item)} style={hsnStyles.overrideBtn}>
                    <BookmarkPlus size={13} />
                    <span>Save Override</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
          {directoryList.length < directoryTotal && (
            <Button variant="secondary" onClick={() => setDirectoryPageSize((directoryPageSize || directoryList.length) + 25)}>
              Load More Tariff Items ({directoryTotal - directoryList.length} remaining)
            </Button>
          )}
        </>
      )}

      {activeTab === 'tenant' && (
        <>
          <div style={{ position: 'relative', width: '100%' }}>
            <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input type="text" placeholder="Search custom HSN codes..." value={tenantSearch} onChange={(e) => setTenantSearch(e.target.value)} style={hsnStyles.mobileSearchInput} />
          </div>
          {tenantLoading && <div style={hsnStyles.mobileCard}><div style={{ height: '48px', backgroundColor: '#f1f5f9', borderRadius: '8px' }} /></div>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {tenantHsnList.map((hsn) => {
              let gstRate = 18;
              try {
                const rules = typeof hsn.tax_rules === 'string' ? JSON.parse(hsn.tax_rules) : (hsn.tax_rules || []);
                const igst = rules.find((r: any) => r.tax_type === 'IGST');
                if (igst) gstRate = igst.rate;
              } catch {}
              return (
                <div key={hsn.id} style={hsnStyles.mobileCard}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={hsnStyles.tenantCodeBadge}>{hsn.code}</span>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>{gstRate}% GST</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600 }}>{hsn.description || 'No description'}</p>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                    <button type="button" onClick={() => handleOpenEdit(hsn)}>Edit</button>
                    <button type="button" onClick={() => handleDelete(hsn.id)}>Delete</button>
                  </div>
                </div>
              );
            })}
          </div>
          {tenantHsnList.length < tenantTotal && (
            <Button variant="secondary" onClick={() => setTenantPageSize((tenantPageSize || tenantHsnList.length) + 20)}>
              Load More Overrides ({tenantTotal - tenantHsnList.length} remaining)
            </Button>
          )}
        </>
      )}

      <button type="button" onClick={handleOpenCreate} style={hsnStyles.mobileFab} title="Add Custom HSN">+</button>

      {isModalOpen && (
        <>
          <div style={hsnStyles.backdrop} onClick={() => setIsModalOpen(false)} />
          <div style={hsnStyles.mobileSheet}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <BookmarkCheck size={18} />
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>{editingHSN ? 'Edit Custom HSN Master' : 'Save Custom HSN Master'}</h3>
              </div>
              <button type="button" onClick={() => setIsModalOpen(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={hsnStyles.fieldGroup}>
                <label style={hsnStyles.fieldLabel}>HSN / SAC Code *</label>
                <input type="text" required value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value })} placeholder="e.g. 85171300 or 3923" style={hsnStyles.fieldInput} />
              </div>
              <div style={hsnStyles.fieldGroup}>
                <label style={hsnStyles.fieldLabel}>Description</label>
                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Tariff item description..." style={hsnStyles.fieldInput} />
              </div>
              <div style={hsnStyles.fieldGroup}>
                <label style={hsnStyles.fieldLabel}>Applicable GST Rate (%) *</label>
                <input type="number" required min={0} max={100} step="0.01" value={formData.gst_rate} onChange={(e) => setFormData({ ...formData, gst_rate: Number(e.target.value) })} style={hsnStyles.fieldInput} />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)} style={{ flex: 1 }}>Cancel</Button>
                <Button type="submit" style={{ flex: 1 }}>Save HSN Master</Button>
              </div>
            </form>
          </div>
        </>
      )}

      <ConfirmModal
        isOpen={deleteModalOpen} title="Delete HSN Master"
        message="Are you sure you want to delete this custom HSN override? This action cannot be undone."
        onConfirm={confirmDelete} onCancel={() => { setDeleteModalOpen(false); setHsnToDelete(null); }}
        confirmText="Delete" cancelText="Cancel" variant="danger"
      />
    </div>
  );
};
