import React from 'react';
import { Button, CardDataList, DataListMobile } from '@geeksman/core-ui';
import type { LocationTreeListDesktopProps } from './LocationTreeList.types';
import { LocationTreeMobileNode } from './LocationTreeMobileNode';

export const LocationTreeListMobile: React.FC<LocationTreeListDesktopProps> = ({
  treeData,
  types,
  allLocations,
  loading,
  expandedNodes,
  toggleExpand,
  viewMode,
  setViewMode,
  listData,
  listTotal,
  listPage,
  setListPage,
  listPageSize,
  listSearch,
  setListSearch,
  listLoading,
  onOpenCreate,
  onOpenEdit,
  onDelete,
  onNavigate,
}) => {
  const totalPages = Math.max(1, Math.ceil(listTotal / listPageSize));

  return (
    <div style={{ fontFamily: 'Inter, system-ui, sans-serif', backgroundColor: '#FFFFFF' }}>
      {/* Header + View Mode Switcher */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '10px 12px 6px',
          borderBottom: '1px solid #F0F2F5',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#111B21', margin: 0 }}>Locations</h1>
          <p style={{ fontSize: '0.72rem', color: '#667781', margin: '1px 0 0 0' }}>Warehouses & Sites</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ display: 'flex', backgroundColor: '#F0F2F5', padding: '2px', borderRadius: '8px' }}>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              style={{
                padding: '4px 10px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: viewMode === 'list' ? '#FFFFFF' : 'transparent',
                color: viewMode === 'list' ? '#111B21' : '#667781',
                fontWeight: 600,
                fontSize: '0.75rem',
                cursor: 'pointer',
              }}
            >
              List
            </button>
            <button
              type="button"
              onClick={() => setViewMode('tree')}
              style={{
                padding: '4px 10px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: viewMode === 'tree' ? '#FFFFFF' : 'transparent',
                color: viewMode === 'tree' ? '#111B21' : '#667781',
                fontWeight: 600,
                fontSize: '0.75rem',
                cursor: 'pointer',
              }}
            >
              Tree
            </button>
          </div>
          <Button variant="primary" onClick={() => onOpenCreate()}>
            + New
          </Button>
        </div>
      </div>

      {/* View Content */}
      {viewMode === 'tree' ? (
        <div style={{ padding: '0.75rem' }}>
          {loading && treeData.length === 0 ? (
            <CardDataList items={[]} renderCard={() => null} loading={true} />
          ) : treeData.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>No locations found.</div>
          ) : (
            <div>
              {treeData.map((node) => (
                <LocationTreeMobileNode
                  key={node.id}
                  node={node}
                  expandedNodes={expandedNodes}
                  types={types}
                  toggleExpand={toggleExpand}
                  onNavigate={onNavigate}
                  onOpenCreate={onOpenCreate}
                  onOpenEdit={onOpenEdit}
                  onDelete={onDelete}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        <DataListMobile
          items={listData}
          loading={listLoading}
          keyExtractor={(item: any) => item.id}
          searchValue={listSearch}
          onSearchChange={setListSearch}
          searchPlaceholder="Search code or name..."
          cardProps={(item: any) => {
            const typeObj = types.find((t) => t.value === item.location_type_id);
            const parentObj = allLocations.find((l) => l.value === item.parent_id);
            return {
              title: item.name,
              subtitle: `${item.code}${typeObj ? ` • ${typeObj.label}` : ''}${parentObj ? ` • Parent: ${parentObj.label}` : ''}`,
              badge: {
                label: item.is_active ? 'Active' : 'Inactive',
                color: item.is_active ? '#008069' : '#991b1b',
                bg: item.is_active ? '#E7FCE3' : '#fee2e2',
              },
            };
          }}
          detailConfig={(item: any) => {
            const typeObj = types.find((t) => t.value === item.location_type_id);
            const parentObj = allLocations.find((l) => l.value === item.parent_id);
            return {
              title: item.name,
              subtitle: item.code,
              badge: (
                <span
                  style={{
                    padding: '2px 8px',
                    borderRadius: '10px',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    backgroundColor: item.is_active ? '#E7FCE3' : '#fee2e2',
                    color: item.is_active ? '#008069' : '#991b1b',
                  }}
                >
                  {item.is_active ? 'Active' : 'Inactive'}
                </span>
              ),
              sections: [
                {
                  title: 'Location Details',
                  properties: [
                    { label: 'Code', value: item.code },
                    { label: 'Type', value: typeObj?.label || '-' },
                    { label: 'Parent', value: parentObj?.label || '-' },
                  ],
                },
              ],
              actions: [
                { label: '360°', onClick: () => onNavigate(`/locations/${item.id}/360`), variant: 'primary' },
                { label: 'Ledger', onClick: () => onNavigate(`/locations/${item.id}/360?tab=ledger`), variant: 'secondary' },
                { label: '+ Child', onClick: () => onOpenCreate(item.id), variant: 'secondary' },
                { label: 'Edit', onClick: () => onOpenEdit(item), variant: 'secondary' },
                { label: 'Delete', onClick: () => onDelete(item.id), variant: 'danger' },
              ],
            };
          }}
          pagination={{
            currentPage: listPage,
            totalPages,
            totalCount: listTotal,
            hasMore: listPage < totalPages,
            onLoadMore: () => setListPage(listPage + 1),
          }}
          emptyState={{
            title: 'No matching locations found',
            description: 'Try a different search term or create a new location.',
          }}
        />
      )}
    </div>
  );
};
