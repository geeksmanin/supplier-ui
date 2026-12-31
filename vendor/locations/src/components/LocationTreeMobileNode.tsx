import React from 'react';
import type { LocationNode } from './LocationTreeList.types';

interface LocationTreeMobileNodeProps {
  node: LocationNode;
  depth?: number;
  expandedNodes: Record<string, boolean>;
  types: { value: string; label: string }[];
  toggleExpand: (id: string) => void;
  onNavigate: (path: string) => void;
  onOpenCreate: (parentId: string | null) => void;
  onOpenEdit: (node: LocationNode) => void;
  onDelete: (id: string) => void;
}

export const LocationTreeMobileNode: React.FC<LocationTreeMobileNodeProps> = ({
  node,
  depth = 0,
  expandedNodes,
  types,
  toggleExpand,
  onNavigate,
  onOpenCreate,
  onOpenEdit,
  onDelete,
}) => {
  const hasChildren = Boolean(node.children && node.children.length > 0);
  const isExpanded = expandedNodes[node.id] !== false;
  const typeObj = types.find((t) => t.value === node.location_type_id);

  return (
    <div style={{ marginLeft: depth > 0 ? `${depth * 14}px` : 0, marginBottom: '8px' }}>
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '10px',
          border: '1px solid #e2e8f0',
          padding: '0.85rem 1rem',
          boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, overflow: 'hidden' }}>
            {hasChildren ? (
              <button
                type="button"
                onClick={() => toggleExpand(node.id)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', fontSize: '0.75rem', color: '#64748b' }}
              >
                {isExpanded ? '▼' : '▶'}
              </button>
            ) : (
              <span style={{ width: '14px' }} />
            )}
            <span style={{ fontSize: '1.2rem' }}>{node.parent_id === null ? '🏢' : hasChildren ? '🚪' : '📦'}</span>
            <div style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
              <div onClick={() => onNavigate(`/locations/${node.id}/360`)} style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9rem', cursor: 'pointer' }}>
                {node.name}
              </div>
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginTop: '2px' }}>
                <span style={{ fontSize: '0.7rem', color: '#2563eb', fontWeight: 600, backgroundColor: '#eff6ff', padding: '1px 6px', borderRadius: '4px' }}>
                  {node.code}
                </span>
                {typeObj && <span style={{ fontSize: '0.7rem', color: '#64748b' }}>{typeObj.label}</span>}
              </div>
            </div>
          </div>

          <div
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: node.is_active ? '#22c55e' : '#ef4444',
              flexShrink: 0,
              marginTop: '4px',
            }}
          />
        </div>

        <div
          style={{
            display: 'flex',
            gap: '8px',
            marginTop: '10px',
            paddingTop: '8px',
            borderTop: '1px solid #f1f5f9',
            justifyContent: 'flex-end',
            alignItems: 'center',
          }}
        >
          <button type="button" onClick={() => onNavigate(`/locations/${node.id}/360`)} style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #bfdbfe', backgroundColor: '#eff6ff', color: '#1d4ed8', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}>
            360°
          </button>
          <button type="button" onClick={() => onNavigate(`/locations/${node.id}/360?tab=ledger`)} style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc', color: '#475569', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>
            Ledger
          </button>
          <button type="button" onClick={() => onOpenCreate(node.id)} style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', color: '#4f46e5', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>
            + Child
          </button>
          <button type="button" onClick={() => onOpenEdit(node)} style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', color: '#475569', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>
            Edit
          </button>
          <button type="button" onClick={() => onDelete(node.id)} style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #fee2e2', backgroundColor: '#ffffff', color: '#ef4444', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>
            Delete
          </button>
        </div>

        {hasChildren && isExpanded && (
          <div style={{ marginTop: '8px' }}>
            {node.children!.map((child) => (
              <LocationTreeMobileNode
                key={child.id}
                node={child}
                depth={depth + 1}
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
    </div>
  );
};
