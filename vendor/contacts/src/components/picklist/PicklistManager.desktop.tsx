import React, { useRef } from 'react';
import { Button, DataTable, ViewIcon, EditIcon, DeleteIcon } from '@geeksman/core-ui';
import type { MasterItem, PicklistManagerProps } from './PicklistManager.types';
import { PicklistManagerFormModal } from './PicklistManagerFormModal';

export const PicklistManagerDesktop: React.FC<PicklistManagerProps> = ({
  selectedType,
  data,
  loading,
  showModal,
  setShowModal,
  selectedItem,
  formData,
  setFormData,
  handleOpenCreate,
  handleOpenEdit,
  handleOpenView,
  handleDelete,
  handleSubmit,
  fetchData,
  onExportAll,
  codeExists,
  isValidatingCode,
  hasValidatedCode,
  isViewOnly = false,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  searchVal,
  setSearchVal,
  columnFilters,
  setColumnFilters,
  total
}) => {
  const getSingular = (label: string) => {
    const trimmed = (label || '').trim();
    if (trimmed.toLowerCase().endsWith('ies')) {
      return trimmed.slice(0, -3) + (trimmed.endsWith('IES') ? 'Y' : 'y');
    }
    if (trimmed.toLowerCase().endsWith('s')) {
      return trimmed.slice(0, -1);
    }
    return trimmed;
  };

  const isIndustry = selectedType.endpoint.includes('industries') || selectedType.label === 'Industries';
  const isOwnerSpecific = selectedType.endpoint.includes('address-types') || selectedType.endpoint.includes('document-types');

  const columns = [
    {
      key: 'sno',
      label: 'S.No.',
      width: '60px',
      render: (_: any, __: any, idx: number) => (
        <span>{(currentPage - 1) * pageSize + idx + 1}</span>
      )
    },
    ...(isIndustry ? [
      { key: 'name', label: 'Name', sortable: true, filterType: 'text' as const },
      { key: 'description', label: 'Description', filterType: 'text' as const },
      { key: 'code', label: 'Code', sortable: true, filterType: 'text' as const }
    ] : [
      { key: 'code', label: 'Code', sortable: true, filterType: 'text' as const },
      { key: 'name', label: 'Name', sortable: true, filterType: 'text' as const },
      { key: 'description', label: 'Description', filterType: 'text' as const }
    ]),
    ...(isOwnerSpecific ? [
      {
        key: 'owner_entity',
        label: 'Owner Entity',
        sortable: true,
        filterType: 'select' as const,
        filterOptions: ['', 'ORGANISATION', 'CONTACT'],
        render: (val: string) => <span>{val || 'GLOBAL'}</span>
      }
    ] : []),
    {
      key: 'status',
      label: 'Status',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Active', value: 'ACTIVE' },
        { label: 'Inactive', value: 'INACTIVE' }
      ],
      render: (val: string) => (
        <span className={`badge ${val === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
          {val}
        </span>
      )
    },
    {
      key: 'action',
      label: 'Actions',
      width: '120px',
      render: (_: any, row: MasterItem) => (
        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
          {handleOpenView && (
            <button
              type="button"
              onClick={() => handleOpenView(row)}
              style={{
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                cursor: 'pointer',
                color: '#64748b',
                padding: '0.35rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '8px',
                transition: 'all 0.15s ease',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.backgroundColor = '#f1f5f9';
                e.currentTarget.style.color = '#0f172a';
                e.currentTarget.style.borderColor = '#cbd5e1';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.backgroundColor = '#f8fafc';
                e.currentTarget.style.color = '#64748b';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
              title="View Details"
            >
              <ViewIcon width="14" height="14" />
            </button>
          )}
          <button
            type="button"
            onClick={() => handleOpenEdit(row)}
            style={{
              backgroundColor: '#f5f3ff',
              border: '1px solid #ddd6fe',
              cursor: 'pointer',
              color: '#7c3aed',
              padding: '0.35rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '8px',
              transition: 'all 0.15s ease',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = '#7c3aed';
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.borderColor = '#7c3aed';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = '#f5f3ff';
              e.currentTarget.style.color = '#7c3aed';
              e.currentTarget.style.borderColor = '#ddd6fe';
            }}
            title="Edit"
          >
            <EditIcon width="14" height="14" />
          </button>
          <button
            type="button"
            onClick={() => handleDelete(row.id)}
            style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              cursor: 'pointer',
              color: '#ef4444',
              padding: '0.35rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '8px',
              transition: 'all 0.15s ease',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = '#ef4444';
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.borderColor = '#ef4444';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = '#fef2f2';
              e.currentTarget.style.color = '#ef4444';
              e.currentTarget.style.borderColor = '#fecaca';
            }}
            title="Delete"
          >
            <DeleteIcon width="14" height="14" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div style={{ width: '100%', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <DataTable
        columns={columns}
        data={data}
        searchVal={searchVal}
        setSearchVal={setSearchVal}
        pageSize={pageSize}
        setPageSize={setPageSize}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalItems={total}
        onExportAll={onExportAll}
        loading={loading}
        onRefresh={fetchData}
        onRowClick={(row) => (handleOpenView || handleOpenEdit)(row)}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        onRowClick={(item: MasterItem) => (isViewOnly && handleOpenView ? handleOpenView(item) : handleOpenEdit(item))}
        actionButton={
          <Button variant="primary" onClick={handleOpenCreate} style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem' }}>
            + Add {getSingular(selectedType.label)}
          </Button>
        }
      />

      <PicklistManagerFormModal
        selectedType={selectedType}
        showModal={showModal}
        setShowModal={setShowModal}
        selectedItem={selectedItem}
        formData={formData}
        setFormData={setFormData}
        handleSubmit={handleSubmit}
        codeExists={codeExists}
        isValidatingCode={isValidatingCode}
        hasValidatedCode={hasValidatedCode}
        isViewOnly={isViewOnly}
        isIndustry={isIndustry}
        isOwnerSpecific={isOwnerSpecific}
        singularLabel={getSingular(selectedType.label)}
        nameInputRef={nameInputRef}
      />
    </div>
  );
};
