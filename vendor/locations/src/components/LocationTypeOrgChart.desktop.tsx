import React from 'react';
import type { LocationTypeTreeNode } from '../hooks/useLocationTypes';
import { ROLE_CONFIG, type LocationTypeOrgChartViewProps } from './LocationTypeOrgChart.types';
import { orgChartStyles as s } from './LocationTypeOrgChart.styles';

export const LocationTypeOrgChartDesktop: React.FC<LocationTypeOrgChartViewProps> = ({
  treeData,
  expandedNodes,
  onToggleExpand,
  onExpandAll,
  onCollapseAll,
  onOpenCreate,
  onOpenEdit,
  onDelete,
  zoom,
  onZoomIn,
  onZoomOut,
  onZoomReset,
}) => {
  const renderNode = (node: LocationTypeTreeNode, parentSiblingCount = 0, siblingIndex = 0) => {
    const hasChildren = Boolean(node.children && node.children.length > 0);
    const isExpanded = expandedNodes[node.id] !== false;
    const role = ROLE_CONFIG[node.role] || ROLE_CONFIG.SELLABLE_STORAGE;

    return (
      <div key={node.id} style={s.nodeCol}>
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

        {parentSiblingCount > 0 && <div style={s.vLineShort} />}

        <div
          style={{
            width: '240px',
            backgroundColor: '#ffffff',
            borderRadius: '14px',
            border: `1px solid ${node.is_active ? '#e2e8f0' : '#fecaca'}`,
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            padding: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            position: 'relative',
            zIndex: 2,
            transition: 'all 0.2s cubic-bezier(0.25, 0.1, 0.25, 1)',
          }}
        >
          <div style={s.cardHeader}>
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '9999px',
                backgroundColor: role.bg,
                color: role.color,
                border: `1px solid ${role.border}`,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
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

          <div style={s.pillsRow}>
            <span
              style={{
                fontSize: '0.7rem',
                fontWeight: 600,
                padding: '2px 7px',
                borderRadius: '9999px',
                backgroundColor: node.allow_self_nesting ? '#f0fdf4' : '#f8fafc',
                color: node.allow_self_nesting ? '#16a34a' : '#64748b',
                border: `1px solid ${node.allow_self_nesting ? '#bbf7d0' : '#e2e8f0'}`,
              }}
              title={
                node.allow_self_nesting
                  ? 'Locations of this type can have child locations of the same type'
                  : 'Cannot nest same type'
              }
            >
              {node.allow_self_nesting ? '🔄 Self-Nesting' : '⛔ Strict'}
            </span>

            <span
              style={{
                fontSize: '0.7rem',
                fontWeight: 600,
                padding: '2px 7px',
                borderRadius: '9999px',
                backgroundColor: node.is_sellable ? '#ecfdf5' : '#f1f5f9',
                color: node.is_sellable ? '#059669' : '#64748b',
              }}
            >
              {node.is_sellable ? '🛒 Sellable' : 'Holding'}
            </span>
          </div>

          <div style={s.actionBar}>
            <button type="button" onClick={() => onOpenCreate(node.id)} style={s.addChildBtn}>
              + Child
            </button>
            <div style={s.editDeleteRow}>
              <button type="button" onClick={() => onOpenEdit(node)} style={s.editBtn}>
                Edit
              </button>
              <button type="button" onClick={() => onDelete(node.id)} style={s.deleteBtn}>
                Delete
              </button>
            </div>
          </div>

          {hasChildren && (
            <button
              type="button"
              onClick={() => onToggleExpand(node.id)}
              style={{
                position: 'absolute',
                bottom: '-12px',
                left: '50%',
                transform: 'translateX(-50%)',
                backgroundColor: isExpanded ? '#ffffff' : '#007AFF',
                border: `1px solid ${isExpanded ? '#cbd5e1' : '#007AFF'}`,
                borderRadius: '9999px',
                fontSize: '0.68rem',
                fontWeight: 700,
                color: isExpanded ? '#475569' : '#ffffff',
                padding: '2px 10px',
                cursor: 'pointer',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                zIndex: 3,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                transition: 'all 0.15s ease',
              }}
              title={isExpanded ? 'Contract this branch' : 'Expand this branch'}
            >
              <span>{isExpanded ? '−' : '+'}</span>
              <span>
                {node.children!.length} {node.children!.length === 1 ? 'child' : 'children'}
              </span>
            </button>
          )}
        </div>

        {hasChildren && isExpanded && (
          <>
            <div style={s.vLineTall} />
            <div style={s.childrenRow}>
              {node.children!.map((child, idx) => renderNode(child, node.children!.length, idx))}
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div style={s.shell}>
      <div style={s.toolbarWrap}>
        <div style={s.toolbarGlass}>
          {onExpandAll && (
            <button type="button" onClick={onExpandAll} style={s.expandAllBtn} title="Expand all branches">
              ➕ Expand All
            </button>
          )}

          {onCollapseAll && (
            <button type="button" onClick={onCollapseAll} style={s.collapseAllBtn} title="Contract all branches">
              ➖ Contract All
            </button>
          )}

          <div style={s.divider} />

          <button
            type="button"
            onClick={onZoomOut}
            disabled={zoom <= 0.4}
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              backgroundColor: zoom <= 0.4 ? '#f8fafc' : '#ffffff',
              color: zoom <= 0.4 ? '#cbd5e1' : '#1e293b',
              fontWeight: 700,
              fontSize: '1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: zoom <= 0.4 ? 'not-allowed' : 'pointer',
            }}
            title="Zoom Out (-)"
          >
            −
          </button>

          <button type="button" onClick={onZoomReset} style={s.zoomPctBtn} title="Click to reset to 100%">
            {Math.round(zoom * 100)}%
          </button>

          <button
            type="button"
            onClick={onZoomIn}
            disabled={zoom >= 2.0}
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              backgroundColor: zoom >= 2.0 ? '#f8fafc' : '#ffffff',
              color: zoom >= 2.0 ? '#cbd5e1' : '#1e293b',
              fontWeight: 700,
              fontSize: '1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: zoom >= 2.0 ? 'not-allowed' : 'pointer',
            }}
            title="Zoom In (+)"
          >
            +
          </button>
        </div>
      </div>

      <div style={s.canvasScroll}>
        <div
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'top center',
            transition: 'transform 0.2s cubic-bezier(0.25, 0.1, 0.25, 1)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-start',
            minWidth: '100%',
            paddingBottom: '2rem',
          }}
        >
          {treeData.map((rootNode, idx) => renderNode(rootNode, treeData.length, idx))}
        </div>
      </div>
    </div>
  );
};
