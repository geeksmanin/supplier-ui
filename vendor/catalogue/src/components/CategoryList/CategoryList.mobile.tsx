import React from 'react';
import { Button, ConfirmModal, DataListMobile } from '@geeksman/core-ui';
import { CategoryItem, CategoryListProps } from './CategoryList.types';

export const CategoryListMobile: React.FC<CategoryListProps> = ({
  categories,
  loading,
  error,
  searchQuery,
  setSearchQuery,
  pageSize,
  currentPage,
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
  return (
    <div style={{ width: '100%', padding: 0 }}>
      {error && (
        <div style={{ margin: '0.5rem 0.75rem', padding: '0.75rem', backgroundColor: 'var(--color-danger-bg)', border: '1px solid var(--color-danger)', borderRadius: '8px', color: 'var(--color-danger)', fontSize: '0.8rem' }}>
          ⚠️ {error}
        </div>
      )}

      <DataListMobile<CategoryItem>
        items={categories}
        loading={loading}
        searchPlaceholder="Search categories by name..."
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onCreate={handleOpenCreate}
        createButtonLabel="+ Category"
        keyExtractor={(c) => String(c.id)}
        cardProps={(c) => ({
          title: c.name,
          subtitle: c.description || 'Category',
        })}
        detailConfig={(c) => ({
          title: c.name,
          subtitle: 'Catalogue Category',
          sections: [
            {
              title: 'Category Details',
              properties: [
                { label: 'Name', value: c.name },
                { label: 'Description', value: c.description || '—' },
                { label: 'Parent ID', value: c.parent_id ? String(c.parent_id) : 'Root' },
              ],
            },
          ],
          actions: [
            { label: 'Edit', onClick: () => handleOpenEdit(c), variant: 'primary' },
            { label: 'Delete', onClick: () => handleDelete(c.id), variant: 'danger' },
          ],
        })}
        pagination={{
          currentPage,
          totalPages: Math.max(1, Math.ceil(totalItems / (pageSize || 20))),
          totalCount: totalItems,
        }}
      />

      <style>{`
        @keyframes slideUpBottom {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
      `}</style>

      {/* Mobile Bottom Drawer Form */}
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
              zIndex: 999,
            }}
            onClick={() => setIsModalOpen(false)}
          />
          <div
            style={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              maxHeight: '85vh',
              backgroundColor: '#ffffff',
              boxShadow: '0 -10px 25px rgba(0, 0, 0, 0.15)',
              zIndex: 1000,
              display: 'flex',
              flexDirection: 'column',
              borderRadius: '20px 20px 0 0',
              overflowY: 'auto',
              animation: 'slideUpBottom 0.25s ease-out',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'center', padding: '8px 0 0' }}>
              <div style={{ width: '36px', height: '4px', backgroundColor: '#cbd5e1', borderRadius: '2px' }} />
            </div>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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
