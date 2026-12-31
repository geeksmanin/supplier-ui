import React from 'react';
import type { LocationType, LocationTypeRole, LocationTypeTreeNode } from '../hooks/useLocationTypes';

interface LocationTypeTreeNodeItemProps {
  node: LocationTypeTreeNode;
  depth?: number;
  expandedNodes: Record<string, boolean>;
  toggleExpand: (id: string) => void;
  roleConfig: Record<LocationTypeRole, { label: string; bg: string; color: string; border: string; icon: string }>;
  onOpenCreate: (parentId?: string) => void;
  onOpenEdit: (item: LocationType) => void;
  onDelete: (id: string) => void;
}

export const LocationTypeTreeNodeItem: React.FC<LocationTypeTreeNodeItemProps> = ({
  node,
  depth = 0,
  expandedNodes,
  toggleExpand,
  roleConfig,
  onOpenCreate,
  onOpenEdit,
  onDelete,
}) => {
  const hasChildren = node.children && node.children.length > 0;
  const isExpanded = expandedNodes[node.id] !== false;
  const role = roleConfig[node.role] || roleConfig.SELLABLE_STORAGE;

  return (
    <div style={{ marginLeft: depth > 0 ? `${depth * 28}px` : 0, marginTop: '8px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            type="button"
            onClick={() => toggleExpand(node.id)}
            disabled={!hasChildren}
            style={{ width: '24px', height: '24px', borderRadius: '6px', border: '1px solid #e2e8f0', backgroundColor: hasChildren ? '#f8fafc' : 'transparent', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: hasChildren ? 'pointer' : 'default', fontSize: '0.75rem', fontWeight: 700 }}
          >
            {hasChildren ? (isExpanded ? '▼' : '▶') : '•'}
          </button>
          <span style={{ fontSize: '1.5rem' }}>{role.icon}</span>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a' }}>{node.name}</span>
              <span style={{ fontSize: '0.75rem', color: '#64748b', fontFamily: 'monospace', backgroundColor: '#f1f5f9', padding: '1px 6px', borderRadius: '4px' }}>{node.code}</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '2px' }}>Path: {node.path || `/${node.code}`}</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, padding: '3px 10px', borderRadius: '9999px', backgroundColor: role.bg, color: role.color, border: `1px solid ${role.border}` }}>
            {role.icon} {role.label}
          </span>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#475569', backgroundColor: '#f1f5f9', padding: '3px 8px', borderRadius: '6px' }}>
            Tier {node.tier}
          </span>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, padding: '3px 8px', borderRadius: '9999px', backgroundColor: node.allow_self_nesting ? '#f0fdf4' : '#f8fafc', color: node.allow_self_nesting ? '#16a34a' : '#64748b', border: `1px solid ${node.allow_self_nesting ? '#bbf7d0' : '#e2e8f0'}` }}>
            {node.allow_self_nesting ? '🔄 Self-Nesting' : '⛔ Strict'}
          </span>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, padding: '3px 8px', borderRadius: '6px', backgroundColor: node.is_sellable ? '#ecfdf5' : '#f1f5f9', color: node.is_sellable ? '#059669' : '#64748b' }}>
            {node.is_sellable ? '🛒 Sellable' : 'Non-Sellable'}
          </span>
          <div style={{ display: 'flex', gap: '4px', marginLeft: '6px' }}>
            <button type="button" onClick={() => onOpenCreate(node.id)} style={{ padding: '4px 8px', fontSize: '0.75rem', fontWeight: 600, borderRadius: '6px', border: '1px solid #bfdbfe', backgroundColor: '#eff6ff', color: '#007AFF', cursor: 'pointer' }}>+ Child</button>
            <button type="button" onClick={() => onOpenEdit(node)} style={{ padding: '4px 8px', fontSize: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', color: '#475569', cursor: 'pointer' }}>Edit</button>
            <button type="button" onClick={() => onDelete(node.id)} style={{ padding: '4px 8px', fontSize: '0.75rem', borderRadius: '6px', border: '1px solid #fecaca', backgroundColor: '#ffffff', color: '#dc2626', cursor: 'pointer' }}>Delete</button>
          </div>
        </div>
      </div>

      {hasChildren && isExpanded && (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {node.children!.map((child) => (
            <LocationTypeTreeNodeItem
              key={child.id}
              node={child}
              depth={depth + 1}
              expandedNodes={expandedNodes}
              toggleExpand={toggleExpand}
              roleConfig={roleConfig}
              onOpenCreate={onOpenCreate}
              onOpenEdit={onOpenEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};
