import React, { useState, useMemo } from 'react';
import { Button, Input, DataTable, Column } from '@geeksman/core-ui';
import {
  Building2,
  Search,
  Plus,
  RefreshCw,
  Edit,
  Trash2,
  CheckCircle2,
  XCircle,
  Network,
  Table,
  Calendar,
  GitFork,
  Minus,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { Branch, TreeNode, BranchesListProps } from './BranchesList.types';
import {
  branchesListStyles as styles,
  getHolidayBadgeStyle,
  getViewToggleBtnStyle,
} from './BranchesList.styles';
import { BranchTreeView } from './BranchTreeView';
import { BranchOrgChartView } from './BranchOrgChartView';

export type { Branch };
export type BranchesListDesktopProps = BranchesListProps;

export const BranchesListDesktop: React.FC<BranchesListDesktopProps> = ({
  branches,
  loading,
  onRefresh,
  onDelete,
  onCreate,
  onEdit,
}) => {
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'tree' | 'chart'>('table');
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({});
  const [zoom, setZoom] = useState(1);

  const branchMap = useMemo(() => {
    const map: Record<string, Branch> = {};
    branches.forEach((b) => {
      map[b.id] = b;
    });
    return map;
  }, [branches]);

  const filtered = useMemo(() => {
    return branches.filter((b) => {
      if (!search.trim()) return true;
      const q = search.trim().toLowerCase();
      const parentBranch = b.parent_branch_id ? branchMap[b.parent_branch_id] : null;
      return (
        b.name?.toLowerCase().includes(q) ||
        b.code?.toLowerCase().includes(q) ||
        (b.gstin && b.gstin.toLowerCase().includes(q)) ||
        (parentBranch?.name && parentBranch.name.toLowerCase().includes(q)) ||
        (parentBranch?.code && parentBranch.code.toLowerCase().includes(q)) ||
        (b.is_head_office && ('head office'.includes(q) || 'root'.includes(q) || 'hq'.includes(q)))
      );
    });
  }, [branches, search, branchMap]);

  const treeRoots = useMemo(() => {
    const nodeMap: Record<string, TreeNode> = {};
    branches.forEach((b) => {
      nodeMap[b.id] = { branch: b, children: [] };
    });

    const roots: TreeNode[] = [];
    branches.forEach((b) => {
      const node = nodeMap[b.id];
      if (b.parent_branch_id && nodeMap[b.parent_branch_id]) {
        nodeMap[b.parent_branch_id].children.push(node);
      } else {
        roots.push(node);
      }
    });

    return roots;
  }, [branches]);

  const toggleExpand = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setExpandedNodes((prev) => ({ ...prev, [id]: !(prev[id] ?? true) }));
  };

  const expandAll = () => {
    const all: Record<string, boolean> = {};
    branches.forEach((b) => {
      all[b.id] = true;
    });
    setExpandedNodes(all);
  };

  const collapseAll = () => {
    const all: Record<string, boolean> = {};
    branches.forEach((b) => {
      all[b.id] = false;
    });
    setExpandedNodes(all);
  };

  const getHolidaysCount = (holidayCalendarRaw?: string) => {
    try {
      return holidayCalendarRaw ? JSON.parse(holidayCalendarRaw).length : 0;
    } catch {
      return 0;
    }
  };

  const columns: Column<Branch>[] = [
    {
      key: 'code',
      label: 'Code',
      sortable: true,
      width: '100px',
      render: (_, b) => <span style={styles.codeBadge}>{b.code}</span>,
    },
    {
      key: 'name',
      label: 'Branch Name',
      sortable: true,
      width: '240px',
      render: (_, b) => (
        <div style={styles.nameCell}>
          <Building2 size={16} color={b.is_head_office ? '#d97706' : '#2563eb'} />
          <span>{b.name}</span>
        </div>
      ),
    },
    {
      key: 'hierarchy',
      label: 'Hierarchy & Parent',
      width: '240px',
      render: (_, b) => {
        const parentBranch = b.parent_branch_id ? branchMap[b.parent_branch_id] : null;
        if (b.is_head_office) {
          return <span style={styles.hqBadge}>★ Head Office (Root)</span>;
        }
        if (parentBranch) {
          return (
            <span style={styles.subBranchText}>
              <GitFork size={13} color="#64748b" /> Sub of <strong>{parentBranch.name}</strong> ({parentBranch.code})
            </span>
          );
        }
        return <span style={styles.primaryBranchText}>Primary Branch</span>;
      },
    },
    {
      key: 'holidays',
      label: 'Holidays',
      width: '140px',
      render: (_, b) => {
        const count = getHolidaysCount(b.holiday_calendar);
        return (
          <span style={getHolidayBadgeStyle(count)}>
            <Calendar size={13} /> {count} Holiday{count === 1 ? '' : 's'}
          </span>
        );
      },
    },
    {
      key: 'gstin',
      label: 'GSTIN',
      width: '160px',
      render: (_, b) => <span style={styles.gstinCell}>{b.gstin || '-'}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      width: '120px',
      render: (_, b) =>
        b.is_active ? (
          <span style={styles.statusActive}>
            <CheckCircle2 size={13} /> Active
          </span>
        ) : (
          <span style={styles.statusInactive}>
            <XCircle size={13} /> Inactive
          </span>
        ),
    },
    {
      key: 'actions',
      label: 'Actions',
      width: '110px',
      align: 'center',
      render: (_, b) => (
        <div style={styles.rowActions} onClick={(e) => e.stopPropagation()}>
          <button type="button" onClick={() => onEdit(b.id)} style={styles.iconBtn} title="Edit Branch">
            <Edit size={16} />
          </button>
          {!b.is_head_office ? (
            <button type="button" onClick={(e) => onDelete(b.id, e)} style={styles.deleteIconBtn} title="Delete Branch">
              <Trash2 size={16} />
            </button>
          ) : (
            <span style={styles.spacer28} />
          )}
        </div>
      ),
    },
  ];

  return (
    <div style={styles.pageContainer}>
      <div style={styles.toolbar}>
        <div style={styles.searchWrap}>
          <Search size={16} color="#64748b" style={styles.searchIcon} />
          <Input
            placeholder="Search branches by code, name, parent, GSTIN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            containerStyle={{ marginBottom: 0, width: '100%' }}
            style={styles.searchInput}
          />
        </div>

        <div style={styles.toolbarActions}>
          <div style={styles.viewToggleGroup}>
            <button type="button" onClick={() => setViewMode('table')} style={getViewToggleBtnStyle(viewMode === 'table')}>
              <Table size={15} /> Table View
            </button>
            <button type="button" onClick={() => setViewMode('tree')} style={getViewToggleBtnStyle(viewMode === 'tree')}>
              <Network size={15} /> Tree View
            </button>
            <button type="button" onClick={() => setViewMode('chart')} style={getViewToggleBtnStyle(viewMode === 'chart')}>
              <GitFork size={15} /> Chart View
            </button>
          </div>

          {(viewMode === 'chart' || viewMode === 'tree') && (
            <div style={styles.controlsGroup}>
              <button type="button" onClick={expandAll} title="Expand all branches to deepest level (+)" style={styles.controlBtn}>
                <Plus size={13} /> Expand All
              </button>
              <button type="button" onClick={collapseAll} title="Collapse all branches (-)" style={styles.controlBtn}>
                <Minus size={13} /> Collapse All
              </button>
              {viewMode === 'chart' && (
                <div style={styles.zoomGroup}>
                  <button type="button" onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.1).toFixed(2))))} title="Zoom In" style={styles.zoomLeftBtn}>
                    <ZoomIn size={13} />
                  </button>
                  <button type="button" onClick={() => setZoom(1)} title="Reset Zoom" style={styles.zoomResetBtn}>
                    {Math.round(zoom * 100)}%
                  </button>
                  <button type="button" onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.1).toFixed(2))))} title="Zoom Out" style={styles.zoomRightBtn}>
                    <ZoomOut size={13} />
                  </button>
                </div>
              )}
            </div>
          )}

          <Button variant="secondary" onClick={onRefresh} disabled={loading} style={styles.actionBtn}>
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            Refresh
          </Button>

          <Button variant="primary" onClick={() => onCreate()} style={styles.actionBtn}>
            <Plus size={16} />
            + Create Branch
          </Button>
        </div>
      </div>

      {viewMode === 'table' ? (
        <DataTable columns={columns} data={filtered} loading={loading} hideSearch={true} hideFilterRow={true} onRowClick={(row) => onEdit(row.id)} />
      ) : viewMode === 'tree' ? (
        <BranchTreeView
          treeRoots={treeRoots}
          branchMap={branchMap}
          expandedNodes={expandedNodes}
          search={search}
          loading={loading}
          onToggleExpand={toggleExpand}
          onEdit={onEdit}
          onDelete={onDelete}
          getHolidaysCount={getHolidaysCount}
        />
      ) : (
        <BranchOrgChartView
          treeRoots={treeRoots}
          branchMap={branchMap}
          expandedNodes={expandedNodes}
          search={search}
          loading={loading}
          zoom={zoom}
          onToggleExpand={toggleExpand}
          onCreate={onCreate}
          onEdit={onEdit}
          onDelete={onDelete}
          getHolidaysCount={getHolidaysCount}
        />
      )}
    </div>
  );
};
