import React from 'react';
import { LocationNode, getRoleConfig } from './LocationTreeList.types';

export interface LocationTreeNodeProps {
  node: LocationNode;
  expandedNodes: Record<string, boolean>;
  toggleExpand: (id: string) => void;
  onNavigate?: (path: string) => void;
  onOpenCreate: (parentId?: string) => void;
  onOpenEdit: (item: any) => void;
  onDelete: (id: string) => void;
  parentSiblingCount?: number;
  siblingIndex?: number;
}

export const LocationTreeNode: React.FC<LocationTreeNodeProps> = ({
  node,
  expandedNodes,
  toggleExpand,
  onNavigate,
  onOpenCreate,
  onOpenEdit,
  onDelete,
  parentSiblingCount = 0,
  siblingIndex = 0,
}) => {
  const hasChildren = node.children && node.children.length > 0;
  const isExpanded = expandedNodes[node.id] !== false;
  const roleCfg = getRoleConfig(node);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', margin: '0 14px' }}>
      {parentSiblingCount > 1 && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: siblingIndex === 0 ? '50%' : 0,
            right: siblingIndex === parentSiblingCount - 1 ? '50%' : 0,
            height: '2px',
            backgroundColor: '#CBD5E1',
          }}
        />
      )}
      {parentSiblingCount > 0 && <div style={{ width: '2px', height: '18px', backgroundColor: '#CBD5E1' }} />}

      <div
        style={{
          border: '1px solid #E2E8F0',
          borderRadius: '14px',
          padding: '1rem',
          backgroundColor: '#FFFFFF',
          boxShadow: '0 4px 12px rgba(0,0,0,0.03), 0 1px 2px rgba(0,0,0,0.04)',
          width: '210px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          position: 'relative',
          zIndex: 2,
          transition: 'all 0.2s cubic-bezier(0.25, 0.1, 0.25, 1)',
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
            backgroundColor: node.is_active ? '#22C55E' : '#EF4444',
            boxShadow: node.is_active ? '0 0 6px rgba(34, 197, 94, 0.4)' : 'none',
          }}
        />

        <div style={{ fontSize: '1.85rem', marginBottom: '6px' }}>{roleCfg.icon}</div>

        <div
          onClick={() => onNavigate?.(`/locations/${node.id}/360`)}
          style={{ fontWeight: 700, color: '#0F172A', fontSize: '0.875rem', textAlign: 'center', wordBreak: 'break-word', minHeight: '1.25rem', cursor: 'pointer' }}
          title="Click to view 360 & Stock Ledger"
        >
          {node.name}
        </div>

        <div
          onClick={() => onNavigate?.(`/locations/${node.id}/360`)}
          style={{ fontSize: '0.72rem', color: '#2563EB', backgroundColor: '#EFF6FF', border: '1px solid #DBEAFE', padding: '2px 8px', borderRadius: '6px', marginTop: '4px', fontWeight: 600, cursor: 'pointer', letterSpacing: '0.02em' }}
          title="Click to view 360 & Stock Ledger"
        >
          {node.code}
        </div>

        <div style={{ display: 'flex', gap: '4px', marginTop: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <span style={{ fontSize: '0.65rem', fontWeight: 700, padding: '2px 6px', borderRadius: '9999px', backgroundColor: roleCfg.bg, color: roleCfg.color, border: `1px solid ${roleCfg.border}` }}>
            {roleCfg.label}
          </span>
          {node.is_sellable && (
            <span style={{ fontSize: '0.65rem', fontWeight: 700, padding: '2px 6px', borderRadius: '9999px', backgroundColor: '#DCFCE7', color: '#15803D', border: '1px solid #BBF7D0' }}>
              🛒 Sellable
            </span>
          )}
        </div>

        <div style={{ display: 'flex', gap: '4px', marginTop: '10px', borderTop: '1px solid #F1F5F9', paddingTop: '8px', width: '100%', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={() => onNavigate?.(`/locations/${node.id}/360`)} title="Location 360 View" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#2563EB', padding: '2px 4px', fontSize: '0.75rem', fontWeight: 700 }}>
            360°
          </button>
          <button onClick={() => onNavigate?.(`/locations/${node.id}/360?tab=ledger`)} title="Stock Ledger Timeline" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#475569', padding: '2px 4px', fontSize: '0.75rem', fontWeight: 600 }}>
            Ledger
          </button>
          <button onClick={() => onOpenCreate(node.id)} title="Add Child Location" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6366F1', padding: '2px 4px', fontSize: '0.75rem', fontWeight: 600 }}>
            + Child
          </button>
          <button onClick={() => onOpenEdit(node)} title="Edit Location" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', padding: '2px 4px', fontSize: '0.75rem', fontWeight: 600 }}>
            Edit
          </button>
          <button onClick={() => onDelete(node.id)} title="Delete Location" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#EF4444', padding: '2px 4px', fontSize: '0.75rem', fontWeight: 600 }}>
            Delete
          </button>
        </div>

        {hasChildren && (
          <button
            onClick={() => toggleExpand(node.id)}
            title={isExpanded ? 'Collapse sub-locations' : 'Expand sub-locations'}
            style={{
              position: 'absolute',
              bottom: '-12px',
              left: '50%',
              transform: 'translateX(-50%)',
              padding: '2px 8px',
              borderRadius: '10px',
              backgroundColor: isExpanded ? '#F1F5F9' : '#007AFF',
              border: isExpanded ? '1px solid #CBD5E1' : '1px solid #007AFF',
              color: isExpanded ? '#475569' : '#FFFFFF',
              fontSize: '0.68rem',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px',
              cursor: 'pointer',
              boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
              zIndex: 4,
              whiteSpace: 'nowrap',
            }}
          >
            <span>{isExpanded ? '−' : '+'}</span>
            <span>{node.children!.length} {node.children!.length === 1 ? 'area' : 'areas'}</span>
          </button>
        )}
      </div>

      {hasChildren && isExpanded && <div style={{ width: '2px', height: '22px', backgroundColor: '#CBD5E1' }} />}
      {hasChildren && isExpanded && (
        <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-start', gap: 0, paddingTop: 0, width: '100%', justifyContent: 'center' }}>
          {node.children!.map((child, idx) => (
            <LocationTreeNode
              key={child.id}
              node={child}
              expandedNodes={expandedNodes}
              toggleExpand={toggleExpand}
              onNavigate={onNavigate}
              onOpenCreate={onOpenCreate}
              onOpenEdit={onOpenEdit}
              onDelete={onDelete}
              parentSiblingCount={node.children!.length}
              siblingIndex={idx}
            />
          ))}
        </div>
      )}
    </div>
  );
};
