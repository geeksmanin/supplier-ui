import React from 'react';
import { Button, DataTable, Column, ConfirmModal } from '@geeksman/core-ui';
import { BookOpen, BookmarkCheck, BookmarkPlus, Edit2, Layers, Plus, Trash2 } from 'lucide-react';
import { hsnStyles } from './HSNList.styles';
import type { HSNItem, HSNListViewProps, HSNReferenceItem } from './HSNList.types';

const getGstBadgeStyle = (rate: number): React.CSSProperties => {
  if (rate >= 28) return { fontSize: '0.74rem', fontWeight: 700, backgroundColor: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca', padding: '2px 6px', borderRadius: '6px' };
  if (rate >= 18) return { fontSize: '0.74rem', fontWeight: 700, backgroundColor: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', padding: '2px 6px', borderRadius: '6px' };
  if (rate === 0) return { fontSize: '0.74rem', fontWeight: 700, backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', padding: '2px 6px', borderRadius: '6px' };
  return { fontSize: '0.74rem', fontWeight: 700, backgroundColor: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', padding: '2px 6px', borderRadius: '6px' };
};

export const HSNListDesktop: React.FC<HSNListViewProps> = ({
  activeTab, setActiveTab, directoryList, directoryLoading, directorySearch, setDirectorySearch,
  chaptersList, directoryPage, setDirectoryPage, directoryPageSize, setDirectoryPageSize,
  directoryTotal, directoryColumnFilters, setDirectoryColumnFilters, fetchDirectory, exportAllDirectory,
  tenantHsnList, tenantLoading, tenantSearch, setTenantSearch, tenantPage, setTenantPage,
  tenantPageSize, setTenantPageSize, tenantTotal, tenantColumnFilters, setTenantColumnFilters,
  fetchTenantHSN, exportAllTenantHSN, handleOpenCreate, handleBookmarkFromDirectory, handleOpenEdit, handleDelete,
  isModalOpen, setIsModalOpen, editingHSN, formData, setFormData, handleSubmit,
  deleteModalOpen, confirmDelete, setDeleteModalOpen,
}) => {
  const directoryColumns: Column<HSNReferenceItem>[] = [
    { key: 'index', label: '#', width: '50px', align: 'center', render: (_, __, idx) => (directoryPage - 1) * directoryPageSize + idx + 1 },
    { key: 'hsn', label: 'HSN / SAC Code', width: '130px', filterType: 'text', filterPlaceholder: 'Filter code...', render: (val) => <span style={hsnStyles.codeBadge}>{val}</span> },
    {
      key: 'chapter', label: 'Chapter', width: '180px', filterType: 'select',
      filterOptions: chaptersList.map((c) => ({ label: `Ch ${c.chapter}: ${c.title}`, value: String(c.chapter) })),
      filterPlaceholder: 'All Chapters',
      render: (_, row) => <span title={row.chapter_title}>Ch {row.chapter}: {row.chapter_title?.length > 22 ? `${row.chapter_title.slice(0, 22)}...` : row.chapter_title}</span>,
    },
    { key: 'description', label: 'Tariff Item Description', filterType: 'text', filterPlaceholder: 'Filter description...', render: (val) => <span>{val || '-'}</span> },
    {
      key: 'igst', label: 'GST Rate', width: '130px',
      render: (val, row) => (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
          <span style={getGstBadgeStyle(Number(val) || 0)}>{Number(val) || 0}% GST</span>
          {row.is_overridden && <span style={hsnStyles.overrideBadge}>{row.is_custom ? 'Custom' : 'Overridden'}</span>}
        </div>
      ),
    },
    { key: 'bcd', label: 'Duty (BCD)', width: '90px', render: (val) => <span>{Number(val) > 0 ? `${Number(val)}%` : '0%'}</span> },
    {
      key: 'action', label: 'Actions', align: 'center', width: '130px',
      render: (_, row) => (
        <button type="button" onClick={() => handleBookmarkFromDirectory(row)} style={hsnStyles.overrideBtn} title="Save as tenant custom override">
          <BookmarkPlus size={12} />
          <span>Save Override</span>
        </button>
      ),
    },
  ];

  const tenantColumns: Column<HSNItem>[] = [
    { key: 'index', label: '#', width: '50px', align: 'center', render: (_, __, idx) => (tenantPage - 1) * tenantPageSize + idx + 1 },
    { key: 'code', label: 'HSN / SAC Code', width: '130px', filterType: 'text', filterPlaceholder: 'Filter code...', render: (val) => <span style={hsnStyles.tenantCodeBadge}>{val}</span> },
    { key: 'description', label: 'Description', filterType: 'text', filterPlaceholder: 'Filter description...', render: (val) => <span>{val || '-'}</span> },
    {
      key: 'tax_rules', label: 'GST Rate (%)', width: '120px',
      render: (val) => {
        try {
          const rules = typeof val === 'string' ? JSON.parse(val) : (val || []);
          const igst = rules.find((r: any) => r.tax_type === 'IGST');
          if (igst) return <span style={getGstBadgeStyle(Number(igst.rate))}>{igst.rate}% GST</span>;
          const cgst = rules.find((r: any) => r.tax_type === 'CGST');
          const sgst = rules.find((r: any) => r.tax_type === 'SGST');
          if (cgst && sgst) return <span style={getGstBadgeStyle(Number(cgst.rate) + Number(sgst.rate))}>{cgst.rate + sgst.rate}% GST</span>;
        } catch {}
        return <span>-</span>;
      },
    },
    {
      key: 'action', label: 'Actions', align: 'center', width: '100px',
      render: (_, hsn) => (
        <div style={{ display: 'inline-flex', gap: '0.5rem', justifyContent: 'center', alignItems: 'center' }}>
          <button
            type="button"
            onClick={() => handleOpenEdit(hsn)}
            title="Edit HSN"
            aria-label="Edit HSN"
            style={{ border: 'none', background: 'none', color: '#2563eb', cursor: 'pointer', padding: '4px', display: 'inline-flex', alignItems: 'center' }}
          >
            <Edit2 size={15} />
          </button>
          <button
            type="button"
            onClick={() => handleDelete(hsn.id)}
            title="Delete HSN"
            aria-label="Delete HSN"
            style={{ border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px', display: 'inline-flex', alignItems: 'center' }}
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div style={hsnStyles.container}>
      <div style={hsnStyles.toolbar}>
        <div style={hsnStyles.tabGroup}>
          <button type="button" onClick={() => setActiveTab('national')} style={{ ...hsnStyles.tabBtnBase, ...(activeTab === 'national' ? hsnStyles.tabBtnActive : hsnStyles.tabBtnInactive) }}>
            <BookOpen size={14} />
            <span>National HSN Directory (14,400+ Codes)</span>
          </button>
          <button type="button" onClick={() => setActiveTab('tenant')} style={{ ...hsnStyles.tabBtnBase, ...(activeTab === 'tenant' ? hsnStyles.tabBtnActive : hsnStyles.tabBtnInactive) }}>
            <Layers size={14} />
            <span>Tenant Custom Overrides ({tenantTotal})</span>
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {activeTab === 'national' && <span style={{ fontSize: '0.74rem' }}>Showing {directoryTotal.toLocaleString()} tariff items</span>}
          <Button variant="primary" onClick={handleOpenCreate} style={{ height: '32px', fontSize: '0.76rem' }}>
            <Plus size={13} />
            <span>+ Add Custom HSN</span>
          </Button>
        </div>
      </div>

      {activeTab === 'national' ? (
        <DataTable
          columns={directoryColumns} data={directoryList} searchVal={directorySearch}
          setSearchVal={(val) => { setDirectorySearch(val); setDirectoryPage(1); }}
          searchPlaceholder="Search HSN code (e.g. 8517, 3923) or description..."
          pageSize={directoryPageSize} setPageSize={setDirectoryPageSize}
          currentPage={directoryPage} setCurrentPage={setDirectoryPage}
          totalItems={directoryTotal} onExportAll={exportAllDirectory} onRefresh={fetchDirectory} loading={directoryLoading}
          onRowClick={handleBookmarkFromDirectory}
          columnFilters={directoryColumnFilters}
          setColumnFilters={(filters) => { setDirectoryColumnFilters(filters); setDirectoryPage(1); }}
        />
      ) : (
        <DataTable
          columns={tenantColumns} data={tenantHsnList} searchVal={tenantSearch} setSearchVal={setTenantSearch}
          searchPlaceholder="Search custom HSN codes..." pageSize={tenantPageSize} setPageSize={setTenantPageSize}
          currentPage={tenantPage} setCurrentPage={setTenantPage} totalItems={tenantTotal}
          onExportAll={exportAllTenantHSN} onRefresh={fetchTenantHSN} loading={tenantLoading}
          onRowClick={handleOpenEdit}
          columnFilters={tenantColumnFilters} setColumnFilters={(filters) => { setTenantColumnFilters(filters); setTenantPage(1); }}
          actionButton={<Button onClick={handleOpenCreate}>+ Create HSN Master</Button>}
        />
      )}

      {isModalOpen && (
        <>
          <div style={hsnStyles.backdrop} onClick={() => setIsModalOpen(false)} />
          <div style={hsnStyles.sidebar}>
            <div style={hsnStyles.modalHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <BookmarkCheck size={16} />
                <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700 }}>{editingHSN ? 'Edit Tenant HSN Master' : 'Save to Tenant HSN Masters'}</h3>
              </div>
              <button type="button" onClick={() => setIsModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit} style={hsnStyles.modalForm}>
              <div style={hsnStyles.fieldGroup}>
                <label style={hsnStyles.fieldLabel}>HSN / SAC Code *</label>
                <input type="text" required value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value })} placeholder="e.g. 85171300 or 3923" style={hsnStyles.fieldInput} />
              </div>
              <div style={hsnStyles.fieldGroup}>
                <label style={hsnStyles.fieldLabel}>Tariff Description</label>
                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={4} placeholder="Canonical goods or service description..." style={hsnStyles.fieldInput} />
              </div>
              <div style={hsnStyles.fieldGroup}>
                <label style={hsnStyles.fieldLabel}>Applicable GST Rate (%) *</label>
                <input type="number" required min="0" max="100" step="0.01" value={formData.gst_rate} onChange={(e) => setFormData({ ...formData, gst_rate: Number(e.target.value) })} style={hsnStyles.fieldInput} />
                <span style={{ fontSize: '0.7rem' }}>Split automatically into {formData.gst_rate / 2}% CGST + {formData.gst_rate / 2}% SGST for intra-state.</span>
              </div>
              <div style={hsnStyles.modalFooter}>
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)} style={{ flex: 1 }}>Cancel</Button>
                <Button type="submit" variant="primary" style={{ flex: 1 }}>{editingHSN ? 'Update Master' : 'Save to Masters'}</Button>
              </div>
            </form>
          </div>
        </>
      )}

      {deleteModalOpen && (
        <ConfirmModal
          isOpen={deleteModalOpen} onCancel={() => setDeleteModalOpen(false)} onConfirm={confirmDelete}
          title="Delete Custom HSN Master" message="Are you sure you want to delete this custom HSN override? Products referencing this code will keep their snapshot."
        />
      )}
    </div>
  );
};
