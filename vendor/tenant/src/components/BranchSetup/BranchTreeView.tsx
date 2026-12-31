import React from 'react';
import {
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Edit,
  Trash2,
  XCircle,
} from 'lucide-react';
import type { Branch, TreeNode } from './BranchesList.types';
import { branchesListStyles as styles, getHolidayBadgeStyle } from './BranchesList.styles';

export interface BranchTreeViewProps {
  treeRoots: TreeNode[];
  branchMap: Record<string, Branch>;
  expandedNodes: Record<string, boolean>;
  search: string;
  loading: boolean;
  onToggleExpand: (id: string, e?: React.MouseEvent) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  getHolidaysCount: (holidayCalendarRaw?: string) => number;
}

const SHIMMER_ROWS = [1, 2, 3, 4];

export const BranchTreeView: React.FC<BranchTreeViewProps> = ({
  treeRoots,
  branchMap,
  expandedNodes,
  search,
  loading,
  onToggleExpand,
  onEdit,
  onDelete,
  getHolidaysCount,
}) => {
  const renderTreeNode = (node: TreeNode, depth = 0): React.ReactNode => {
    const b = node.branch;
    const hasChildren = node.children.length > 0;
    const isExpanded = expandedNodes[b.id] ?? true;
    const parentBranch = b.parent_branch_id ? branchMap[b.parent_branch_id] : null;

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const matchesSelf =
        b.name?.toLowerCase().includes(q) ||
        b.code?.toLowerCase().includes(q) ||
        (b.gstin && b.gstin.toLowerCase().includes(q)) ||
        (parentBranch?.name && parentBranch.name.toLowerCase().includes(q)) ||
        (parentBranch?.code && parentBranch.code.toLowerCase().includes(q)) ||
        (b.is_head_office && ('head office'.includes(q) || 'root'.includes(q) || 'hq'.includes(q)));
      const matchesChild = node.children.some((c) => {
        const cb = c.branch;
        const cParent = cb.parent_branch_id ? branchMap[cb.parent_branch_id] : null;
        return (
          cb.name?.toLowerCase().includes(q) ||
          cb.code?.toLowerCase().includes(q) ||
          (cb.gstin && cb.gstin.toLowerCase().includes(q)) ||
          (cParent?.name && cParent.name.toLowerCase().includes(q)) ||
          (cParent?.code && cParent.code.toLowerCase().includes(q))
        );
      });
      if (!matchesSelf && !matchesChild) return null;
    }

    const holidaysCount = getHolidaysCount(b.holiday_calendar);
    const rowBg = depth === 0 ? '#ffffff' : depth === 1 ? '#f8fafc' : '#f1f5f9';

    return (
      <React.Fragment key={b.id}>
        <tr
          id={`row-${b.id}`}
          onClick={() => onEdit(b.id)}
          style={{
            borderBottom: '1px solid #f1f5f9',
            cursor: 'pointer',
            backgroundColor: rowBg,
            transition: 'background-color 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#eff6ff';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = rowBg;
          }}
        >
          <td style={{ padding: '0.875rem 1.25rem', paddingLeft: `${1.25 + depth * 2.25}rem`, fontWeight: 600, color: '#0f172a' }}>
            <div style={styles.nameCell}>
              {depth > 0 && <span style={{ color: '#cbd5e1', fontWeight: 400, fontFamily: 'monospace' }}>└──</span>}
              {hasChildren ? (
                <button type="button" onClick={(e) => onToggleExpand(b.id, e)} style={styles.iconBtn}>
                  {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </button>
              ) : (
                <span style={{ width: '16px', display: 'inline-block' }} />
              )}
              <Building2 size={16} color={b.is_head_office ? '#d97706' : '#2563eb'} />
              <span>{b.name}</span>
            </div>
          </td>
          <td style={styles.td}>
            <span style={styles.codeBadge}>{b.code}</span>
          </td>
          <td style={styles.td}>
            {b.is_head_office ? (
              <span style={styles.hqBadge}>★ Head Office (Root)</span>
            ) : parentBranch ? (
              <span style={styles.subBranchText}>
                ↳ Sub of <strong>{parentBranch.name}</strong> ({parentBranch.code})
              </span>
            ) : (
              <span style={styles.primaryBranchText}>Primary Branch</span>
            )}
          </td>
          <td style={styles.td}>
            <span style={getHolidayBadgeStyle(holidaysCount)}>
              <Calendar size={13} /> {holidaysCount} Holiday{holidaysCount === 1 ? '' : 's'}
            </span>
          </td>
          <td style={{ ...styles.td, ...styles.gstinCell }}>{b.gstin || '-'}</td>
          <td style={styles.td}>
            {b.is_active ? (
              <span style={styles.statusActive}>
                <CheckCircle2 size={13} /> Active
              </span>
            ) : (
              <span style={styles.statusInactive}>
                <XCircle size={13} /> Inactive
              </span>
            )}
          </td>
          <td style={styles.thActions}>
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
          </td>
        </tr>
        {hasChildren && isExpanded && node.children.map((child) => renderTreeNode(child, depth + 1))}
      </React.Fragment>
    );
  };

  return (
    <div style={styles.tableContainer}>
      <table style={styles.table}>
        <thead>
          <tr style={styles.tableHeadRow}>
            <th style={styles.th}>Branch Hierarchy</th>
            <th style={styles.th}>Code</th>
            <th style={styles.th}>Hierarchy Level</th>
            <th style={styles.th}>Holidays</th>
            <th style={styles.th}>GSTIN</th>
            <th style={styles.th}>Status</th>
            <th style={styles.thActions}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            SHIMMER_ROWS.map((row) => (
              <tr key={row} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td colSpan={7} style={styles.td}>
                  <div style={styles.shimmerRow} />
                </td>
              </tr>
            ))
          ) : treeRoots.length === 0 ? (
            <tr>
              <td colSpan={7} style={styles.emptyState}>
                <Building2 size={40} color="#94a3b8" style={{ margin: '0 auto 0.75rem' }} />
                <p style={styles.emptyTitle}>No branches found</p>
              </td>
            </tr>
          ) : (
            treeRoots.map((rootNode) => renderTreeNode(rootNode, 0))
          )}
        </tbody>
      </table>
    </div>
  );
};
