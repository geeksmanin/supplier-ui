import React from 'react';
import type { LocationTypeTreeNode } from '../hooks/useLocationTypes';
import { ROLE_CONFIG, type LocationTypeOrgChartViewProps } from './LocationTypeOrgChart.types';
import { orgChartStyles as s } from './LocationTypeOrgChart.styles';

export const LocationTypeOrgChartMobile: React.FC<LocationTypeOrgChartViewProps> = ({
  treeData,
  expandedNodes,
  onToggleExpand,
  onExpandAll,
  onCollapseAll,
  onOpenCreate,
  onOpenEdit,
  onDelete,
}) => {
  const renderMobileNode = (node: LocationTypeTreeNode) => {
    const hasChildren = Boolean(node.children && node.children.length > 0);
    const isExpanded = expandedNodes[node.id] !== false;
    const role = ROLE_CONFIG[node.role] || ROLE_CONFIG.SELLABLE_STORAGE;

    return (
      <div key={node.id}>
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: `1px solid ${node.is_active ? '#e2e8f0' : '#fecaca'}`,
            padding: '12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          }}
        >
          <div style={s.cardHeader}>
            <span
              style={{
                fontSize: '0.7rem',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '9999px',
                backgroundColor: role.bg,
                color: role.color,
                border: `1px solid ${role.border}`,
              }}
            >
              {role.icon} {role.label}
            </span>
            <span style={s.tierBadge}>Tier {node.tier}</span>
          </div>

          <div>
            <div style={s.nodeName}>{node.name}</div>
            <div style={s.nodeCode}>{node.code}</div>
          </div>

          <div style={s.actionBar}>
            <button type="button" onClick={() => onOpenCreate(node.id)} style={s.addChildBtn}>
              + Child
            </button>
            <div style={s.editDeleteRow}>
              {hasChildren && (
                <button type="button" onClick={() => onToggleExpand(node.id)} style={s.editBtn}>
                  {isExpanded ? 'Collapse' : `Expand (${node.children!.length})`}
                </button>
              )}
              <button type="button" onClick={() => onOpenEdit(node)} style={s.editBtn}>
                Edit
              </button>
              <button type="button" onClick={() => onDelete(node.id)} style={s.deleteBtn}>
                Delete
              </button>
            </div>
          </div>
        </div>

        {hasChildren && isExpanded && (
          <div style={s.mobileChildren}>{node.children!.map((child) => renderMobileNode(child))}</div>
        )}
      </div>
    );
  };

  return (
    <div style={s.mobileShell}>
      <div style={s.mobileToolbar}>
        {onExpandAll && (
          <button type="button" onClick={onExpandAll} style={s.expandAllBtn}>
            ➕ Expand All
          </button>
        )}
        {onCollapseAll && (
          <button type="button" onClick={onCollapseAll} style={s.collapseAllBtn}>
            ➖ Contract All
          </button>
        )}
      </div>
      {treeData.map((rootNode) => renderMobileNode(rootNode))}
    </div>
  );
};
