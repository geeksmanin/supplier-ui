import React from 'react';
import { Button, DataTable, ConfirmModal, Select } from '@geeksman/core-ui';
import { BookOpen, BookmarkCheck, Plus, RefreshCw, Layers } from 'lucide-react';
import { getHSNColumns } from './HSNList.columns';

export const HSNListDesktop: React.FC<any> = ({
  activeTab, setActiveTab,
  directoryHsnList, directoryLoading, directorySearch, setDirectorySearch,
  directoryPage, setDirectoryPage, directoryPageSize, setDirectoryPageSize,
  directoryTotal, directoryColumnFilters, setDirectoryColumnFilters,
  chapters, selectedChapter, setSelectedChapter, fetchDirectory, exportAllDirectory,
  tenantHsnList, tenantLoading, tenantSearch, setTenantSearch,
  tenantPage, setTenantPage, tenantPageSize, setTenantPageSize,
  tenantTotal, tenantColumnFilters, setTenantColumnFilters,
  fetchTenantHSN, exportAllTenantHSN,
  handleOpenCreate, handleBookmarkFromDirectory, handleOpenEdit, handleDelete,
  isModalOpen, setIsModalOpen, editingHSN, formData, setFormData, handleSubmit,
  deleteModalOpen, confirmDelete, setDeleteModalOpen, setHsnToDelete,
}) => {
  const isDesktop = true;
  const sidebarStyles: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    right: 0,
    width: '480px',
    maxWidth: '92vw',
    height: '100vh',
    backgroundColor: '#ffffff',
    boxShadow: '-8px 0 30px rgba(15, 23, 42, 0.14)',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
  };
  const { directoryColumns, tenantColumns } = getHSNColumns({
    directoryPage, directoryPageSize, tenantPage, tenantPageSize, chapters, tenantHsnList,
    handleBookmarkFromDirectory, handleOpenEdit, handleDelete,
  });
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>

      {/* ── Header Toolbar with Tabs ── */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          backgroundColor: '#ffffff',
          padding: '0.75rem 1rem',
          borderRadius: '10px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        }}
      >
        {/* Segmented Control Tabs */}
        <div style={{ display: 'inline-flex', backgroundColor: '#f1f5f9', padding: '3px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <button
            type="button"
            onClick={() => setActiveTab('national')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 12px',
              fontSize: '0.78rem',
              fontWeight: 600,
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              backgroundColor: activeTab === 'national' ? '#ffffff' : 'transparent',
              color: activeTab === 'national' ? '#1d4ed8' : '#64748b',
              boxShadow: activeTab === 'national' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
              transition: 'all 0.15s ease',
            }}
          >
            <BookOpen size={14} />
            <span>National HSN Directory (14,400+ Codes)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tenant')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 12px',
              fontSize: '0.78rem',
              fontWeight: 600,
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              backgroundColor: activeTab === 'tenant' ? '#ffffff' : 'transparent',
              color: activeTab === 'tenant' ? '#1d4ed8' : '#64748b',
              boxShadow: activeTab === 'tenant' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
              transition: 'all 0.15s ease',
            }}
          >
            <Layers size={14} />
            <span>Tenant Custom Overrides ({tenantTotal})</span>
          </button>
        </div>

        {/* Action Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {activeTab === 'national' && (
            <span style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 500 }}>
              Showing {directoryTotal.toLocaleString()} tariff items
            </span>
          )}
          <Button
            variant="primary"
            onClick={handleOpenCreate}
            style={{ height: '32px', fontSize: '0.76rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
          >
            <Plus size={13} />
            <span>+ Add Custom HSN</span>
          </Button>
        </div>
      </div>

      {/* ── View 1: National Directory ── */}
      {activeTab === 'national' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <DataTable
            columns={directoryColumns}
            data={directoryHsnList}
            searchVal={directorySearch}
            setSearchVal={(val) => {
              setDirectorySearch(val);
              setDirectoryPage(1);
            }}
            searchPlaceholder="Search HSN code (e.g. 8517, 3923) or description..."
            pageSize={directoryPageSize}
            setPageSize={setDirectoryPageSize}
            currentPage={directoryPage}
            setCurrentPage={setDirectoryPage}
            totalItems={directoryTotal}
            onExportAll={exportAllDirectory}
            onRowClick={(row) => handleBookmarkFromDirectory(row)}
            onRefresh={fetchDirectory}
            loading={directoryLoading}
            columnFilters={directoryColumnFilters}
            setColumnFilters={(filters) => {
              setDirectoryColumnFilters(filters);
              setDirectoryPage(1);
            }}
          />
        </div>
      )}

      {/* ── View 2: Tenant Custom Overrides ── */}
      {activeTab === 'tenant' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <DataTable
            columns={tenantColumns}
            data={tenantHsnList}
            searchVal={tenantSearch}
            setSearchVal={setTenantSearch}
            searchPlaceholder="Search custom HSN codes..."
            pageSize={tenantPageSize}
            setPageSize={setTenantPageSize}
            currentPage={tenantPage}
            setCurrentPage={setTenantPage}
            totalItems={tenantTotal}
            onExportAll={exportAllTenantHSN}
            onRowClick={(row) => handleOpenEdit(row)}
            onRefresh={fetchTenantHSN}
            loading={tenantLoading}
            columnFilters={tenantColumnFilters}
            setColumnFilters={(filters) => {
              setTenantColumnFilters(filters);
              setTenantPage(1);
            }}
            actionButton={
              <Button onClick={handleOpenCreate} style={{ height: '32px', fontSize: '0.76rem' }}>
                + Create HSN Master
              </Button>
            }
          />
        </div>
      )}

      {/* ── Create / Edit / Bookmark Modal ── */}
      {isModalOpen && (
        <>
          {isDesktop && (
            <div
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(15, 23, 42, 0.4)',
                backdropFilter: 'blur(3px)',
                zIndex: 999,
              }}
              onClick={() => setIsModalOpen(false)}
            />
          )}
          <div style={sidebarStyles}>
            <div
              style={{
                padding: '1rem 1.25rem',
                borderBottom: '1px solid #e2e8f0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                backgroundColor: '#f8fafc',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <BookmarkCheck size={16} style={{ color: '#2563eb' }} />
                <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>
                  {editingHSN ? 'Edit Tenant HSN Master' : 'Save to Tenant HSN Masters'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                style={{ border: 'none', background: 'none', fontSize: '1.4rem', cursor: 'pointer', color: '#94a3b8' }}
              >
                &times;
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              style={{
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                flex: 1,
                overflowY: 'auto',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <label style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569' }}>
                  HSN / SAC Code *
                </label>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="e.g. 85171300 or 3923"
                  style={{
                    padding: '0.45rem 0.6rem',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    fontSize: '0.82rem',
                    outline: 'none',
                    fontFamily: 'monospace',
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <label style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569' }}>
                  Tariff Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  placeholder="Canonical goods or service description..."
                  style={{
                    padding: '0.45rem 0.6rem',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    fontSize: '0.8rem',
                    outline: 'none',
                    resize: 'vertical',
                    lineHeight: '1.3',
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <label style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569' }}>
                  Applicable GST Rate (%) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  max="100"
                  step="0.01"
                  value={formData.gst_rate}
                  onChange={(e) => setFormData({ ...formData, gst_rate: Number(e.target.value) })}
                  style={{
                    padding: '0.45rem 0.6rem',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    fontSize: '0.82rem',
                    outline: 'none',
                  }}
                />
                <span style={{ fontSize: '0.7rem', color: '#64748b' }}>
                  Split automatically into {formData.gst_rate / 2}% CGST + {formData.gst_rate / 2}% SGST for intra-state.
                </span>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)} style={{ flex: 1 }}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" style={{ flex: 1 }}>
                  {editingHSN ? 'Update Master' : 'Save to Masters'}
                </Button>
              </div>
            </form>
          </div>
        </>
      )}

      {deleteModalOpen && (
        <ConfirmModal
          isOpen={deleteModalOpen}
          onCancel={() => setDeleteModalOpen(false)}
          onConfirm={confirmDelete}
          title="Delete Custom HSN Master"
          message="Are you sure you want to delete this custom HSN override? Products referencing this code will keep their snapshot."
        />
      )}
    </div>
  );
};