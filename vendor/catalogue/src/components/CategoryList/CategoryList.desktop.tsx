import React from 'react';
import { Button, DataTable, Column, ConfirmModal } from '@geeksman/core-ui';

export interface CategoryItem {
  id: number;
  name: string;
  description: string;
  parent_id: number | null;
  image_path?: string;
  media_path?: string;
}

export interface CategoryListProps {
  categories: CategoryItem[];
  loading: boolean;
  error: string;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  columnFilters: Record<string, string>;
  setColumnFilters: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  pageSize: number;
  setPageSize: (size: number) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  totalItems: number;
  onRefresh: () => void;
  handleOpenCreate: () => void;
  handleOpenEdit: (cat: CategoryItem) => void;
  handleDelete: (id: number) => void;
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;
  editingCategory: CategoryItem | null;
  formData: { name: string; description: string; parent_id: string };
  setFormData: React.Dispatch<React.SetStateAction<{ name: string; description: string; parent_id: string }>>;
  handleSubmit: (e: React.FormEvent) => void;
  deleteModalOpen: boolean;
  confirmDelete: () => void;
  setDeleteModalOpen: (open: boolean) => void;
  setCategoryToDelete: (id: number | null) => void;
}

export const CategoryListDesktop: React.FC<CategoryListProps> = ({
  categories,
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
  onRefresh,
  handleOpenCreate,
  handleOpenEdit,
  handleDelete,
  isModalOpen,
  setIsModalOpen,
  editingCategory,
  formData,
  setFormData,
  handleSubmit,
  deleteModalOpen,
  confirmDelete,
  setDeleteModalOpen,
  setCategoryToDelete,
}) => {
  const columns: Column<CategoryItem>[] = [
    { key: 'index', label: '#', width: '60px', align: 'center', render: (_, __, idx) => (currentPage - 1) * pageSize + idx + 1 },
    { 
      key: 'name', 
      label: 'Name', 
      sortable: true, 
      filterType: 'text',
      filterPlaceholder: 'Search name...',
      render: (val) => <span style={{ fontWeight: 600 }}>{val}</span> 
    },
    { key: 'description', label: 'Description', render: (val) => val || '-' },
    { key: 'parent_id', label: 'Parent ID', render: (val) => val || 'None' },
    {
      key: 'action',
      label: 'Actions',
      align: 'center',
      width: '180px',
      render: (_, cat) => (
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', alignItems: 'center' }}>
          <button 
            style={{ border: 'none', background: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb' }} 
            onClick={() => handleOpenEdit(cat)}
            title="Edit Category"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
          </button>
          <button 
            style={{ 
              border: 'none', 
              backgroundColor: '#fef2f2', 
              cursor: 'pointer', 
              padding: '6px', 
              borderRadius: '8px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              color: '#ef4444',
              transition: 'all 0.15s ease'
            }} 
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fee2e2'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#fef2f2'}
            onClick={() => handleDelete(cat.id)}
            title="Delete Category"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h18" />
              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
            </svg>
          </button>
        </div>
      )
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%', position: 'relative' }}>
      {error && (
        <div style={{ padding: '1rem', backgroundColor: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '8px', color: '#b91c1c', fontSize: '0.85rem' }}>
          ⚠️ {error}
        </div>
      )}

      <DataTable
        columns={columns}
        data={categories}
        searchVal={searchQuery}
        setSearchVal={setSearchQuery}
        searchPlaceholder="Search categories..."
        pageSize={pageSize}
        setPageSize={setPageSize}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalItems={totalItems}
        onRefresh={onRefresh}
        loading={loading}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        actionButton={<Button onClick={handleOpenCreate}>+ Create Category</Button>}
      />

      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>

      {isModalOpen && (
        <>
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.45)',
              backdropFilter: 'blur(3px)',
              zIndex: 999
            }}
            onClick={() => setIsModalOpen(false)}
          />
          <div
            style={{
              position: 'fixed',
              top: 0,
              right: 0,
              width: '420px',
              height: '100vh',
              backgroundColor: '#ffffff',
              boxShadow: '-4px 0 15px rgba(0, 0, 0, 0.1)',
              zIndex: 1000,
              display: 'flex',
              flexDirection: 'column',
              borderLeft: '1px solid #e5e7eb',
              animation: 'slideInRight 0.25s ease-out'
            }}
          >
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f9fafb' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
                {editingCategory ? 'Edit Category' : 'Create Category'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} style={{ border: 'none', background: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#9ca3af' }}>&times;</button>
            </div>

            <form onSubmit={handleSubmit} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', flex: 1 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#4b5563' }}>Category Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{ padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#4b5563' }}>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={{ padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.9rem', minHeight: '100px', outline: 'none', resize: 'vertical' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#4b5563' }}>Parent Category ID (Optional)</label>
                <input
                  type="number"
                  value={formData.parent_id}
                  onChange={(e) => setFormData({ ...formData, parent_id: e.target.value })}
                  style={{ padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid #e5e7eb' }}>
                <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button type="submit">Save</Button>
              </div>
            </form>
          </div>
        </>
      )}

      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Delete Category"
        message="Are you sure you want to delete this category? This action cannot be undone."
        onConfirm={confirmDelete}
        onCancel={() => {
          setDeleteModalOpen(false);
          setCategoryToDelete(null);
        }}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
};
