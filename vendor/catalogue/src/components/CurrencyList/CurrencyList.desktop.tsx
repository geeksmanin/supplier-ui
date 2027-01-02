import React from 'react';
import { Button, DataTable, Column, ConfirmModal, DeleteIcon, EditIcon } from '@geeksman/core-ui';
import { useCurrencyList, type CurrencyItem } from '../../hooks/useCurrencyList';

type CurrencyListDesktopProps = ReturnType<typeof useCurrencyList> & { searchParams?: URLSearchParams; setSearchParams?: unknown };

export const CurrencyListDesktop: React.FC<CurrencyListDesktopProps> = ({
  currencies,
  loading,
  error,
  searchQuery,
  setSearchQuery,
  columnFilters,
  setColumnFilters,
  pageSize,
  setPageSize,
  currentPage,
  setCurrentPage,
  totalItems,
  isModalOpen,
  setIsModalOpen,
  editingCurrency,
  formData,
  setFormData,
  deleteModalOpen,
  setDeleteModalOpen,
  setCurrencyToDelete,
  setBaseModalOpen,
  setSetBaseModalOpen,
  setCurrencyToSetBase,
  fetchCurrencies,
  onExportAll,
  handleOpenCreate,
  handleOpenEdit,
  handleDelete,
  confirmDelete,
  handleSetBase,
  confirmSetBase,
  handleSubmit,
  searchParams,
  setSearchParams,
}) => {
  void searchParams;
  void setSearchParams;

  const columns: Column<CurrencyItem>[] = [
    { key: 'index', label: '#', width: '60px', render: (_, __, idx) => (currentPage - 1) * pageSize + idx + 1 },
    { 
      key: 'code', 
      label: 'Code', 
      sortable: true, 
      filterType: 'text',
      filterPlaceholder: 'Search code...',
      render: (val) => <strong style={{ fontFamily: 'monospace' }}>{val}</strong> 
    },
    { key: 'symbol', label: 'Symbol', align: 'center', width: '80px' },
    { 
      key: 'name', 
      label: 'Name', 
      filterType: 'text',
      filterPlaceholder: 'Search name...',
      render: (val) => val || '-' 
    },
    { key: 'exchange_rate', label: 'Exchange Rate', align: 'right', render: (val) => Number(val).toFixed(4) },
    {
      key: 'is_base',
      label: 'Role',
      render: (val, curr) => (
        <span style={{
          padding: '0.15rem 0.5rem',
          backgroundColor: val ? 'var(--color-primary-bg)' : 'var(--color-bg-subtle)',
          color: val ? 'var(--color-primary)' : 'var(--color-text-secondary)',
          borderRadius: '12px',
          fontSize: '0.75rem',
          fontWeight: 600
        }}>
          {val ? 'Base Currency' : 'Secondary'}
        </span>
      )
    },
    {
      key: 'action',
      label: 'Actions',
      align: 'center',
      width: '260px',
      render: (_, curr) => (
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', alignItems: 'center' }}>
          {!curr.is_base && (
            <Button variant="ghost" style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem', color: 'var(--color-success)' }} onClick={() => handleSetBase(curr.id)}>
              Set Base
            </Button>
          )}
          <button 
            style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)' }} 
            onClick={() => handleOpenEdit(curr)}
            title="Edit Currency"
          >
            <EditIcon width="16" height="16" strokeWidth="2.5" />
          </button>
          {!curr.is_base && (
            <button 
              style={{ 
                border: 'none', 
                backgroundColor: 'var(--color-danger-bg)', 
                cursor: 'pointer', 
                padding: '6px', 
                borderRadius: '8px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                color: 'var(--color-danger)',
                transition: 'all 0.15s ease'
              }} 
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-danger-bg)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--color-danger-bg)'}
              onClick={() => handleDelete(curr.id)}
              title="Delete Currency"
            >
              <DeleteIcon width="16" height="16" strokeWidth="2.5" />
            </button>
          )}
        </div>
      )
    }
  ];

  const sidebarStyles: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    right: 0,
    width: '420px',
    height: '100vh',
    backgroundColor: 'var(--color-surface)',
    boxShadow: '-4px 0 15px rgba(0, 0, 0, 0.1)',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
    borderLeft: '1px solid var(--color-border)',
    animation: 'slideInRight 0.25s ease-out'
  };

  const backdropStyles: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    backdropFilter: 'blur(4px)',
    zIndex: 999
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%' }}>

      {error && (
        <div style={{ padding: '1rem', backgroundColor: 'var(--color-danger-bg)', border: '1px solid var(--color-danger)', borderRadius: '8px', color: 'var(--color-danger)', fontSize: '0.85rem' }}>
          ⚠️ {error}
        </div>
      )}

      <DataTable
        columns={columns}
        data={currencies}
        searchVal={searchQuery}
        setSearchVal={setSearchQuery}
        searchPlaceholder="Search currencies..."
        pageSize={pageSize}
        setPageSize={setPageSize}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalItems={totalItems}
        onExportAll={onExportAll}
        onRefresh={fetchCurrencies}
        loading={loading}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        onRowClick={(row) => handleOpenEdit(row)}
        actionButton={<Button onClick={handleOpenCreate}>+ Create Currency</Button>}
      />

      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>

      {isModalOpen && (
        <>
          <div role="button" tabIndex={0} style={backdropStyles} onClick={() => setIsModalOpen(false)} onKeyDown={(e) => { if (e.key === 'Escape' || e.key === 'Enter') setIsModalOpen(false); }} />
          <div style={sidebarStyles}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--color-bg-subtle)' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
                {editingCurrency ? 'Edit Currency' : 'Create Currency'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} style={{ border: 'none', background: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--color-text-muted)' }}>&times;</button>
            </div>
            <form onSubmit={handleSubmit} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', flex: 1 }}>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. USD"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    style={{ padding: '0.5rem', border: '1px solid var(--color-border)', borderRadius: '6px', fontSize: '0.9rem', outline: 'none' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>Symbol</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. $"
                    value={formData.symbol}
                    onChange={(e) => setFormData({ ...formData, symbol: e.target.value })}
                    style={{ padding: '0.5rem', border: '1px solid var(--color-border)', borderRadius: '6px', fontSize: '0.9rem', outline: 'none' }}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. US Dollar"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{ padding: '0.5rem', border: '1px solid var(--color-border)', borderRadius: '6px', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>Exchange Rate</label>
                <input
                  type="number"
                  step="0.0001"
                  required
                  value={formData.exchange_rate}
                  onChange={(e) => setFormData({ ...formData, exchange_rate: e.target.value })}
                  style={{ padding: '0.5rem', border: '1px solid var(--color-border)', borderRadius: '6px', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input
                  type="checkbox"
                  id="curr-active"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                />
                <label htmlFor="curr-active" style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>Currency is Active</label>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid var(--color-border)' }}>
                <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button type="submit">Save</Button>
              </div>
            </form>
          </div>
        </>
      )}
      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Delete Currency"
        message="Are you sure you want to delete this currency? This action cannot be undone."
        onConfirm={confirmDelete}
        onCancel={() => {
          setDeleteModalOpen(false);
          setCurrencyToDelete(null);
        }}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
      <ConfirmModal
        isOpen={setBaseModalOpen}
        title="Set Base Currency"
        message="Are you sure you want to set this currency as base?"
        onConfirm={confirmSetBase}
        onCancel={() => {
          setSetBaseModalOpen(false);
          setCurrencyToSetBase(null);
        }}
        confirmText="Confirm"
        cancelText="Cancel"
        variant="primary"
      />
    </div>
  );
};
