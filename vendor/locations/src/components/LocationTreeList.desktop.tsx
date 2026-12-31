import React from 'react';
import { DataTable, Button, SpinnerIcon } from '@geeksman/core-ui';
import type { LocationNode, LocationTreeListDesktopProps } from './LocationTreeList.types';
import { LocationTreeNode } from './LocationTreeNode';
import { LocationRowActions } from './LocationRowActions';

export type { LocationNode, LocationTreeListDesktopProps };

export const LocationTreeListDesktop: React.FC<LocationTreeListDesktopProps> = ({
  treeData,
  types,
  allLocations,
  loading,
  expandedNodes,
  toggleExpand,
  zoom = 1,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onExpandAll,
  onCollapseAll,
  viewMode,
  setViewMode,
  listData,
  listTotal,
  listPage,
  setListPage,
  listPageSize,
  setListPageSize,
  listSearch,
  setListSearch,
  listColumnFilters = {},
  setListColumnFilters = () => {},
  listLoading,
  onRefreshList,
  onExportAllList,
  onOpenCreate,
  onOpenEdit,
  onDelete,
  onNavigate,
}) => {
  const listColumns = [
    {
      key: 'code',
      label: 'Code',
      sortable: true,
      filterType: 'text' as const,
      filterPlaceholder: 'Filter Code...',
      render: (val: string, row: any) => (
        <a
          href={`#/locations/${row.id}/360`}
          onClick={(e) => {
            e.preventDefault();
            onNavigate?.(`/locations/${row.id}/360`);
          }}
          style={{ color: '#2563EB', fontWeight: 600, textDecoration: 'none', cursor: 'pointer' }}
        >
          {val}
        </a>
      ),
    },
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      filterType: 'text' as const,
      filterPlaceholder: 'Filter Name...',
      render: (val: string, row: any) => (
        <a
          href={`#/locations/${row.id}/360`}
          onClick={(e) => {
            e.preventDefault();
            onNavigate?.(`/locations/${row.id}/360`);
          }}
          style={{ color: '#0F172A', fontWeight: 600, textDecoration: 'none', cursor: 'pointer' }}
        >
          {val}
        </a>
      ),
    },
    {
      key: 'location_type_id',
      label: 'Location Type',
      filterType: 'select' as const,
      filterOptions: types.map((t) => ({ value: t.value, label: t.label })),
      render: (val: string) => types.find((t) => t.value === val)?.label || val,
    },
    {
      key: 'parent_id',
      label: 'Parent Location',
      render: (val: string | null) => {
        if (!val) return <span style={{ color: '#64748B', fontSize: '0.85rem' }}>None (Root Location)</span>;
        return allLocations.find((l) => l.value === val)?.label || val;
      },
    },
    {
      key: 'is_active',
      label: 'Status',
      align: 'center' as const,
      filterType: 'select' as const,
      filterOptions: [
        { value: 'true', label: 'Active' },
        { value: 'false', label: 'Inactive' },
      ],
      render: (val: boolean) => (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '0.25rem 0.5rem',
            borderRadius: '9999px',
            fontSize: '0.75rem',
            fontWeight: 600,
            backgroundColor: val ? '#DCFCE7' : '#FEE2E2',
            color: val ? '#15803D' : '#991B1B',
          }}
        >
          {val ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'action',
      label: 'Actions',
      align: 'center' as const,
      render: (_: any, row: any) => (
        <LocationRowActions
          row={row}
          onNavigate={onNavigate}
          onOpenCreate={onOpenCreate}
          onOpenEdit={onOpenEdit}
          onDelete={onDelete}
        />
      ),
    },
  ];

  return (
    <div style={{ padding: '1.5rem', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div style={toolbarStyle}>
        <div style={{ display: 'flex', backgroundColor: '#F1F5F9', padding: '3px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
          <button type="button" onClick={() => setViewMode('tree')} style={tabBtnStyle(viewMode === 'tree')}>
            🌳 Tree / Org Chart
          </button>
          <button type="button" onClick={() => setViewMode('list')} style={tabBtnStyle(viewMode === 'list')}>
            📋 List View
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          {viewMode === 'tree' && (
            <>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button type="button" onClick={onExpandAll} style={toolBtnStyle} title="Expand All Sub-Locations">
                  ➕ Expand All
                </button>
                <button type="button" onClick={onCollapseAll} style={toolBtnStyle} title="Contract All Sub-Locations">
                  ➖ Contract All
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '2px 4px', gap: '2px' }}>
                <button type="button" onClick={onZoomOut} title="Zoom Out" style={zoomBtnStyle}>−</button>
                <button type="button" onClick={onResetZoom} title="Reset Zoom to 100%" style={zoomResetStyle}>
                  {Math.round(zoom * 100)}%
                </button>
                <button type="button" onClick={onZoomIn} title="Zoom In" style={zoomBtnStyle}>+</button>
              </div>
            </>
          )}

          <Button variant="primary" onClick={() => onOpenCreate()}>
            + Create Root Warehouse
          </Button>
        </div>
      </div>

      {viewMode === 'tree' ? (
        <div style={treeContainerStyle}>
          {loading && treeData.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem', color: '#64748B', width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
              <SpinnerIcon size={20} />
            </div>
          ) : treeData.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem', color: '#64748B', width: '100%' }}>
              No locations found. Get started by creating a root warehouse.
            </div>
          ) : (
            <div style={{ transform: `scale(${zoom})`, transformOrigin: 'top center', transition: 'transform 0.15s cubic-bezier(0.25, 0.1, 0.25, 1)', display: 'flex', flexDirection: 'row', gap: '36px', alignItems: 'flex-start', justifyContent: 'center', minWidth: 'max-content' }}>
              {treeData.map((node, idx) => (
                <LocationTreeNode
                  key={node.id}
                  node={node}
                  expandedNodes={expandedNodes}
                  toggleExpand={toggleExpand}
                  onNavigate={onNavigate}
                  onOpenCreate={onOpenCreate}
                  onOpenEdit={onOpenEdit}
                  onDelete={onDelete}
                  parentSiblingCount={0}
                  siblingIndex={idx}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid #E2E8F0', padding: '1.25rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
          <DataTable
            columns={listColumns}
            data={listData}
            searchVal={listSearch}
            setSearchVal={setListSearch}
            pageSize={listPageSize}
            setPageSize={setListPageSize}
            currentPage={listPage}
            setCurrentPage={setListPage}
            totalItems={listTotal}
            onExportAll={onExportAllList}
            loading={listLoading}
            onRefresh={onRefreshList}
            columnFilters={listColumnFilters}
            setColumnFilters={setListColumnFilters}
            onRowClick={(row: any) => onNavigate?.(`/locations/${row.id}/360`)}
          />
        </div>
      )}
    </div>
  );
};

const toolbarStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '1rem',
  backgroundColor: '#FFFFFF',
  borderRadius: '12px',
  border: '1px solid #E2E8F0',
  padding: '0.75rem 1.25rem',
  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
};

const tabBtnStyle = (active: boolean): React.CSSProperties => ({
  padding: '6px 14px',
  borderRadius: '6px',
  border: 'none',
  backgroundColor: active ? '#FFFFFF' : 'transparent',
  color: active ? '#0F172A' : '#475569',
  fontWeight: 600,
  fontSize: '0.85rem',
  cursor: 'pointer',
  boxShadow: active ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
});

const toolBtnStyle: React.CSSProperties = {
  padding: '6px 10px',
  borderRadius: '8px',
  border: '1px solid #E2E8F0',
  backgroundColor: '#FFFFFF',
  color: '#334155',
  fontSize: '0.78rem',
  fontWeight: 600,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
};

const zoomBtnStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  width: '26px',
  height: '26px',
  borderRadius: '6px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '1rem',
  fontWeight: 700,
  color: '#334155',
};

const zoomResetStyle: React.CSSProperties = {
  background: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: '5px',
  padding: '2px 8px',
  cursor: 'pointer',
  fontSize: '0.75rem',
  fontWeight: 700,
  color: '#0F172A',
  minWidth: '48px',
  textAlign: 'center',
};

const treeContainerStyle: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  borderRadius: '14px',
  border: '1px solid #E2E8F0',
  padding: '2.5rem 1.5rem',
  minHeight: '520px',
  overflow: 'auto',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'flex-start',
  boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
};

export default LocationTreeListDesktop;
