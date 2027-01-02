import React from 'react';
import { Button, ConfirmModal, DataListMobile, Select } from '@geeksman/core-ui';
import { BookmarkCheck } from 'lucide-react';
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
    <div style={{ width: '100%', padding: 0 }}>
      <div style={{ padding: '8px 12px', display: 'flex', gap: '8px', borderBottom: '1px solid var(--color-border)' }}>
        <button
          type="button"
          onClick={() => setActiveTab('national')}
          style={{ flex: 1, padding: '0.55rem 0.5rem', borderRadius: '9px', border: 'none', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', ...(activeTab === 'national' ? hsnStyles.tabBtnActive : hsnStyles.tabBtnInactive) }}
        >
          National HSN ({directoryTotal ? directoryTotal.toLocaleString() : '14,400+'})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('tenant')}
          style={{ flex: 1, padding: '0.55rem 0.5rem', borderRadius: '9px', border: 'none', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', ...(activeTab === 'tenant' ? hsnStyles.tabBtnActive : hsnStyles.tabBtnInactive) }}
        >
          Tenant Overrides ({tenantTotal})
        </button>
      </div>

      {activeTab === 'national' && (
        <DataListMobile<HSNListViewProps['directoryList'][number]>
          items={directoryList}
          loading={directoryLoading}
          searchPlaceholder="Search HSN code or keyword..."
          searchValue={directorySearch}
          onSearchChange={setDirectorySearch}
          onCreate={handleOpenCreate}
          createButtonLabel="+ Custom HSN"
          keyExtractor={(item) => item.hsn}
          customFiltersContent={
            <div style={{ padding: '0.5rem 0' }}>
              <Select
                value={selectedChapter}
                onChange={(val) => setSelectedChapter(String(val || ''))}
                placeholder="Filter by Chapter..."
                options={[{ value: '', label: 'All Chapters (1–98)' }, ...chaptersList.map((c) => ({ value: String(c.chapter), label: `Ch ${c.chapter}: ${c.title} (${c.count})` }))]}
              />
            </div>
          }
          cardProps={(item) => ({
            title: `${item.hsn} — ${item.description}`,
            subtitle: `Ch ${item.chapter}: ${item.chapter_title || ''}`,
            footerRight: `${Number(item.igst) || 0}% GST`,
          })}
          detailConfig={(item) => ({
            title: `HSN ${item.hsn}`,
            subtitle: `Chapter ${item.chapter}`,
            sections: [
              {
                title: 'Tariff Details',
                properties: [
                  { label: 'HSN Code', value: item.hsn },
                  { label: 'GST Rate', value: `${Number(item.igst) || 0}%` },
                  { label: 'Chapter', value: item.chapter_title || String(item.chapter) },
                  { label: 'Description', value: item.description },
                ],
              },
            ],
            actions: [
              { label: 'Save Override', onClick: () => handleBookmarkFromDirectory(item), variant: 'primary' },
            ],
          })}
          pagination={{
            currentPage: 1,
            totalCount: directoryTotal,
            hasMore: directoryList.length < directoryTotal,
            onLoadMore: () => setDirectoryPageSize((directoryPageSize || directoryList.length) + 25),
          }}
        />
      )}

      {activeTab === 'tenant' && (
        <DataListMobile<HSNListViewProps['tenantHsnList'][number]>
          items={tenantHsnList}
          loading={tenantLoading}
          searchPlaceholder="Search custom HSN codes..."
          searchValue={tenantSearch}
          onSearchChange={setTenantSearch}
          onCreate={handleOpenCreate}
          createButtonLabel="+ Custom HSN"
          keyExtractor={(hsn) => String(hsn.id)}
          cardProps={(hsn) => {
            const rules = Array.isArray(hsn.tax_rules) ? hsn.tax_rules : [];
            const igst = rules.find((r: { tax_type?: string; rate?: number }) => r.tax_type === 'IGST');
            const gstRate = igst && typeof igst.rate === 'number' ? igst.rate : 18;
            return {
              title: hsn.code,
              subtitle: hsn.description || 'Custom HSN Override',
              footerRight: `${gstRate}% GST`,
            };
          }}
          detailConfig={(hsn) => ({
            title: hsn.code,
            subtitle: 'Tenant HSN Override',
            sections: [
              {
                title: 'Override Details',
                properties: [
                  { label: 'Code', value: hsn.code },
                  { label: 'Description', value: hsn.description || 'No description' },
                ],
              },
            ],
            actions: [
              { label: 'Edit', onClick: () => handleOpenEdit(hsn), variant: 'primary' },
              { label: 'Delete', onClick: () => handleDelete(hsn.id), variant: 'danger' },
            ],
          })}
          pagination={{
            currentPage: 1,
            totalCount: tenantTotal,
            hasMore: tenantHsnList.length < tenantTotal,
            onLoadMore: () => setTenantPageSize((tenantPageSize || tenantHsnList.length) + 20),
          }}
        />
      )}

      {isModalOpen && (
        <>
          <div role="button" tabIndex={0} style={hsnStyles.backdrop} onClick={() => setIsModalOpen(false)} onKeyDown={(e) => { if (e.key === 'Escape' || e.key === 'Enter') setIsModalOpen(false); }} />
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
