import React from 'react';
import { DataTable, Button, CardDataList, ConfirmModal, SelectOption } from '@geeksman/core-ui';
import { LocationTypeModal } from './LocationTypeModal';
import { LocationTypeTreeNodeItem } from './LocationTypeTreeNodeItem';
import { LocationTypeTreeNode, LocationTypeRole } from '../hooks/useLocationTypes';
import { useLocationTypeListPage } from '../hooks/useLocationTypeListPage';
import { getLocationTypeColumns } from './LocationTypeList.columns';
import { LocationTypeOrgChart } from './LocationTypeOrgChart';


const ROLE_CONFIG: Record<
  LocationTypeRole,
  { label: string; bg: string; color: string; border: string; icon: string }
> = {
  FACILITY: {
    label: 'Facility Container',
    bg: '#eff6ff',
    color: '#007AFF',
    border: '#bfdbfe',
    icon: '🏢'
  },
  SELLABLE_STORAGE: {
    label: 'Sellable Storage',
    bg: '#f0fdf4',
    color: '#34C759',
    border: '#bbf7d0',
    icon: '🟢'
  },
  QC_INSPECTION: {
    label: 'QC Inspection',
    bg: '#fffbeb',
    color: '#FF9500',
    border: '#fde68a',
    icon: '🟡'
  },
  DAMAGED_SCRAP: {
    label: 'Damaged & Scrap',
    bg: '#fef2f2',
    color: '#FF3B30',
    border: '#fecaca',
    icon: '🔴'
  },
  GATE_ENTRY: {
    label: 'Entry Gate / Dock',
    bg: '#f5f3ff',
    color: '#5856D6',
    border: '#ddd6fe',
    icon: '🚪'
  }
};

const ROLE_OPTIONS: SelectOption[] = [
  { value: 'FACILITY', label: '🏢 Facility Container (Hub, Warehouse, Depot)' },
  { value: 'SELLABLE_STORAGE', label: '🟢 Sellable Storage (Floor, Room, Shelf, Bin)' },
  { value: 'QC_INSPECTION', label: '🟡 QC Inspection / Quarantine' },
  { value: 'DAMAGED_SCRAP', label: '🔴 Damaged & Scrap Area' },
  { value: 'GATE_ENTRY', label: '🚪 Entry Gate & Inward Dock' }
];

export const LocationTypeList: React.FC = () => {
  const {
    listData,
    treeData,
    total,
    loading,
    treeLoading,
    exportAllLocationTypes,
    viewMode,
    setViewMode,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    searchVal,
    setSearchVal,
    expandedNodes,
    setExpandedNodes,
    showModal,
    setShowModal,
    editItem,
    deleteConfirmId,
    setDeleteConfirmId,
    modalSubmitting,
    formData,
    setFormData,
    reloadData,
    toggleExpand,
    handleExpandAll,
    handleCollapseAll,
    handleOpenCreate,
    handleOpenEdit,
    handleSubmit,
    handleConfirmDelete,
    parentOptions,
  } = useLocationTypeListPage();

  const columns = getLocationTypeColumns(ROLE_CONFIG, handleOpenCreate, handleOpenEdit, setDeleteConfirmId);

  const renderTreeNode = (node: LocationTypeTreeNode, depth = 0) => (
    <LocationTypeTreeNodeItem
      key={node.id}
      node={node}
      depth={depth}
      expandedNodes={expandedNodes}
      toggleExpand={toggleExpand}
      roleConfig={ROLE_CONFIG}
      onOpenCreate={handleOpenCreate}
      onOpenEdit={handleOpenEdit}
      onDelete={setDeleteConfirmId}
    />
  );

  return (
    <div style={{ padding: '2rem', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
            Location Types & Hierarchy
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem' }}>
            Configure functional operational roles, tree inheritance, and self-nesting rules.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              display: 'inline-flex',
              padding: '3px',
              borderRadius: '10px',
              backgroundColor: '#f1f5f9',
              border: '1px solid #e2e8f0'
            }}
          >
            <button
              type="button"
              onClick={() => setViewMode('chart')}
              style={{
                padding: '6px 14px',
                fontSize: '0.8rem',
                fontWeight: 600,
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: viewMode === 'chart' ? '#ffffff' : 'transparent',
                color: viewMode === 'chart' ? '#007AFF' : '#64748b',
                boxShadow: viewMode === 'chart' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                transition: 'all 0.15s ease'
              }}
            >
              📊 Org Chart
            </button>
            <button
              type="button"
              onClick={() => setViewMode('tree')}
              style={{
                padding: '6px 14px',
                fontSize: '0.8rem',
                fontWeight: 600,
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: viewMode === 'tree' ? '#ffffff' : 'transparent',
                color: viewMode === 'tree' ? '#007AFF' : '#64748b',
                boxShadow: viewMode === 'tree' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                transition: 'all 0.15s ease'
              }}
            >
              🌳 Outline Tree
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              style={{
                padding: '6px 14px',
                fontSize: '0.8rem',
                fontWeight: 600,
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: viewMode === 'table' ? '#ffffff' : 'transparent',
                color: viewMode === 'table' ? '#007AFF' : '#64748b',
                boxShadow: viewMode === 'table' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                transition: 'all 0.15s ease'
              }}
            >
              📋 All Types Table
            </button>
          </div>

          <Button variant="primary" onClick={() => handleOpenCreate()}>
            + Create Location Type
          </Button>
        </div>
      </div>

      {viewMode === 'chart' ? (
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '14px',
            border: '1px solid #e2e8f0',
            padding: '1.5rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1rem',
              paddingBottom: '0.75rem',
              borderBottom: '1px solid #f1f5f9'
            }}
          >
            <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 500 }}>
              Visual Flowchart • Showing {treeData.length} root facility trees with branching hierarchy
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                type="button"
                onClick={() => {
                  const allExpanded: Record<string, boolean> = {};
                  const markExpanded = (nodes: LocationTypeTreeNode[]) => {
                    nodes.forEach(n => {
                      allExpanded[n.id] = true;
                      if (n.children) markExpanded(n.children);
                    });
                  };
                  markExpanded(treeData);
                  setExpandedNodes(allExpanded);
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#007AFF',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Expand All
              </button>
              <button
                type="button"
                onClick={() => setExpandedNodes({})}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748b',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Collapse All
              </button>
            </div>
          </div>

          {treeLoading ? (
            <CardDataList items={[]} renderCard={() => null} loading={true} />
          ) : treeData.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
              No location types defined. Click "+ Create Location Type" to start.
            </div>
          ) : (
            <LocationTypeOrgChart
              treeData={treeData}
              expandedNodes={expandedNodes}
              onToggleExpand={toggleExpand}
              onExpandAll={handleExpandAll}
              onCollapseAll={handleCollapseAll}
              onOpenCreate={handleOpenCreate}
              onOpenEdit={handleOpenEdit}
              onDelete={setDeleteConfirmId}
            />
          )}
        </div>
      ) : viewMode === 'tree' ? (
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '14px',
            border: '1px solid #e2e8f0',
            padding: '1.5rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1rem',
              paddingBottom: '0.75rem',
              borderBottom: '1px solid #f1f5f9'
            }}
          >
            <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 500 }}>
              Showing {treeData.length} root type structures
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                type="button"
                onClick={() => {
                  const allExpanded: Record<string, boolean> = {};
                  const markExpanded = (nodes: LocationTypeTreeNode[]) => {
                    nodes.forEach(n => {
                      allExpanded[n.id] = true;
                      if (n.children) markExpanded(n.children);
                    });
                  };
                  markExpanded(treeData);
                  setExpandedNodes(allExpanded);
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#007AFF',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Expand All
              </button>
              <button
                type="button"
                onClick={() => setExpandedNodes({})}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748b',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Collapse All
              </button>
            </div>
          </div>

          {treeLoading ? (
            <CardDataList items={[]} renderCard={() => null} loading={true} />
          ) : treeData.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
              No location types defined. Click "+ Create Location Type" to start.
            </div>
          ) : (
            <div>{treeData.map(rootNode => renderTreeNode(rootNode, 0))}</div>
          )}
        </div>
      ) : (
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '14px',
            border: '1px solid #e2e8f0',
            padding: '1.5rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
          }}
        >
          <DataTable
            columns={columns}
            data={listData}
            searchVal={searchVal}
            setSearchVal={setSearchVal}
            pageSize={pageSize}
            setPageSize={setPageSize}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            totalItems={total}
            onExportAll={() => exportAllLocationTypes(searchVal)}
            onRowClick={(row) => handleOpenEdit(row)}
            loading={loading}
            onRefresh={reloadData}
          />
        </div>
      )}

      <LocationTypeModal
        key={editItem?.id || (showModal ? 'new' : 'closed')}
        isOpen={showModal}
        editItem={editItem}
        formData={formData}
        setFormData={setFormData}
        listData={listData}
        parentOptions={parentOptions}
        roleOptions={ROLE_OPTIONS}
        submitting={modalSubmitting}
        onClose={() => setShowModal(false)}
        onSubmit={handleSubmit}
      />

      {deleteConfirmId && (
        <ConfirmModal
          isOpen={true}
          title="Delete Location Type"
          message="Are you sure you want to delete this location type? This action cannot be undone if it has child types or assigned locations."
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteConfirmId(null)}
        />
      )}
    </div>
  );
};
