import React from 'react';
import { Building2, Calendar } from 'lucide-react';
import type { Branch, TreeNode } from './BranchesList.types';
import { branchesListStyles as listStyles } from './BranchesList.styles';
import { orgChartStyles as styles } from './BranchOrgChartView.styles';

export interface BranchOrgChartViewProps {
  treeRoots: TreeNode[];
  branchMap: Record<string, Branch>;
  expandedNodes: Record<string, boolean>;
  search: string;
  loading: boolean;
  zoom: number;
  onToggleExpand: (id: string, e?: React.MouseEvent) => void;
  onCreate: (parentBranchId?: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  getHolidaysCount: (holidayCalendarRaw?: string) => number;
}

const SHIMMER_CARDS = [1, 2, 3];

export const BranchOrgChartView: React.FC<BranchOrgChartViewProps> = ({
  treeRoots,
  branchMap,
  expandedNodes,
  search,
  loading,
  zoom,
  onToggleExpand,
  onCreate,
  onEdit,
  onDelete,
  getHolidaysCount,
}) => {
  const renderChartNode = (node: TreeNode, parentSiblingCount = 0, siblingIndex = 0): React.ReactNode => {
    const b = node.branch;
    const hasChildren = node.children && node.children.length > 0;
    const isExpanded = expandedNodes[b.id] ?? true;
    const parentBranch = b.parent_branch_id ? branchMap[b.parent_branch_id] : null;

    if (search.trim()) {
      const q = search.toLowerCase();
      const matchesSelf =
        b.name?.toLowerCase().includes(q) ||
        b.code?.toLowerCase().includes(q) ||
        b.gstin?.toLowerCase().includes(q);
      const matchesDescendant = (n: TreeNode): boolean =>
        n.children.some((c) => {
          const m = c.branch.name?.toLowerCase().includes(q) || c.branch.code?.toLowerCase().includes(q);
          return m || matchesDescendant(c);
        });
      if (!matchesSelf && !matchesDescendant(node)) return null;
    }

    const holidaysCount = getHolidaysCount(b.holiday_calendar);

    return (
      <div key={`chart-${b.id}`} style={styles.nodeWrapper}>
        {parentSiblingCount > 1 && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: siblingIndex === 0 ? '50%' : 0,
              right: siblingIndex === parentSiblingCount - 1 ? '50%' : 0,
              height: '2px',
              backgroundColor: '#cbd5e1',
            }}
          />
        )}
        {parentSiblingCount > 0 && <div style={styles.verticalConnector} />}

        <div
          id={`chart-node-${b.id}`}
          style={{
            border: b.is_head_office ? '1.5px solid #fde68a' : '1px solid #e2e8f0',
            borderRadius: '14px',
            padding: '1rem',
            backgroundColor: '#ffffff',
            boxShadow: b.is_head_office ? '0 4px 12px rgba(245,158,11,0.1)' : '0 2px 8px rgba(0,0,0,0.04)',
            width: '210px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            position: 'relative',
            zIndex: 2,
            transition: 'all 0.2s ease',
            cursor: 'default',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: b.is_active ? '#22c55e' : '#ef4444',
            }}
            title={b.is_active ? 'Active Branch' : 'Inactive Branch'}
          />

          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              backgroundColor: b.is_head_office ? '#fef3c7' : '#eff6ff',
              border: `1px solid ${b.is_head_office ? '#fde68a' : '#bfdbfe'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '8px',
            }}
          >
            <Building2 size={22} color={b.is_head_office ? '#d97706' : '#2563eb'} />
          </div>

          <div onClick={() => onEdit(b.id)} style={styles.branchName} title="Click to edit branch">
            {b.name}
          </div>

          <div style={styles.branchCode}>{b.code}</div>

          <div style={styles.badgeWrap}>
            {b.is_head_office ? (
              <span style={styles.hqBadge}>★ Head Office</span>
            ) : parentBranch ? (
              <span style={styles.subBadge}>Sub of {parentBranch.code}</span>
            ) : (
              <span style={styles.primaryBadge}>Primary Branch</span>
            )}
          </div>

          {holidaysCount > 0 && (
            <div style={styles.holidaysRow}>
              <Calendar size={11} /> {holidaysCount} Holidays
            </div>
          )}

          <div style={styles.actionsBar}>
            <button type="button" onClick={() => onCreate(b.id)} title="Add Sub-Branch" style={styles.addChildBtn}>
              + Child
            </button>
            <button type="button" onClick={() => onEdit(b.id)} title="Edit Branch" style={styles.editBtn}>
              Edit
            </button>
            {!b.is_head_office && (
              <button type="button" onClick={(e) => onDelete(b.id, e)} title="Delete Branch" style={styles.deleteBtn}>
                Delete
              </button>
            )}
          </div>

          {hasChildren && (
            <button
              type="button"
              onClick={(e) => onToggleExpand(b.id, e)}
              title={isExpanded ? 'Collapse sub-branches (-)' : `Go deeper: Expand ${node.children.length} sub-branches (+)`}
              style={{
                position: 'absolute',
                bottom: '-12px',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                backgroundColor: isExpanded ? '#2563eb' : '#3b82f6',
                border: '2px solid #ffffff',
                color: '#ffffff',
                fontSize: '14px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(37,99,235,0.3)',
                zIndex: 3,
              }}
            >
              {isExpanded ? '−' : '+'}
            </button>
          )}

          {hasChildren && !isExpanded && (
            <div onClick={(e) => onToggleExpand(b.id, e)} title="Click to go deeper (+)" style={styles.collapsedBadge}>
              +{node.children.length} {node.children.length > 1 ? 'branches' : 'branch'}
            </div>
          )}
        </div>

        {hasChildren && isExpanded && <div style={styles.verticalChildConnector} />}

        {hasChildren && isExpanded && (
          <div style={styles.childrenRow}>
            {node.children.map((child, idx) => renderChartNode(child, node.children.length, idx))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={listStyles.chartContainer}>
      {loading ? (
        <div style={styles.shimmerGrid}>
          {SHIMMER_CARDS.map((card) => (
            <div key={card} style={listStyles.shimmerCard} />
          ))}
        </div>
      ) : treeRoots.length === 0 ? (
        <div style={listStyles.emptyState}>
          <Building2 size={40} color="#94a3b8" style={{ margin: '0 auto 0.75rem' }} />
          <p style={listStyles.emptyTitle}>No branches found</p>
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'flex-start',
            gap: '36px',
            minWidth: 'fit-content',
            padding: '1.5rem',
            transform: `scale(${zoom})`,
            transformOrigin: 'top center',
            transition: 'transform 0.15s ease',
          }}
        >
          {treeRoots.map((rootNode) => renderChartNode(rootNode, 0, 0))}
        </div>
      )}
    </div>
  );
};
