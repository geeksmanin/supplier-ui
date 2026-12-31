import React from 'react';
import type { LocationType, LocationTypeRole } from '../hooks/useLocationTypes';

interface RoleMeta {
  label: string;
  color: string;
  bg: string;
  border: string;
  icon: string;
}

export const getLocationTypeColumns = (
  roleConfig: Record<LocationTypeRole, RoleMeta>,
  onOpenCreate: (parentId: string) => void,
  onOpenEdit: (row: LocationType) => void,
  onDelete: (id: string) => void,
) => [
  {
    key: 'name',
    label: 'Location Type',
    sortable: true,
    render: (_: any, row: LocationType) => {
      const role = roleConfig[row.role] || roleConfig.SELLABLE_STORAGE;
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1.25rem' }}>{role.icon}</span>
          <div>
            <div style={{ fontWeight: 600, color: '#0f172a' }}>{row.name}</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontFamily: 'monospace' }}>{row.code}</div>
          </div>
        </div>
      );
    },
  },
  {
    key: 'role',
    label: 'Role',
    render: (role: LocationTypeRole) => {
      const cfg = roleConfig[role] || roleConfig.SELLABLE_STORAGE;
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', fontWeight: 600, padding: '2px 8px', borderRadius: '9999px', backgroundColor: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}>
          {cfg.icon} {cfg.label}
        </span>
      );
    },
  },
  {
    key: 'tier',
    label: 'Tier',
    render: (tier: number) => {
      const labels: Record<number, string> = { 1: 'Tier 1 (Facility)', 2: 'Tier 2 (Root)', 3: 'Tier 3 (Spatial)' };
      return (
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#334155', backgroundColor: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>
          {labels[tier] || `Tier ${tier}`}
        </span>
      );
    },
  },
  {
    key: 'allow_self_nesting',
    label: 'Self-Nesting',
    render: (nesting: boolean) => (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', fontWeight: 600, padding: '2px 8px', borderRadius: '9999px', backgroundColor: nesting ? '#f0fdf4' : '#f8fafc', color: nesting ? '#16a34a' : '#64748b', border: `1px solid ${nesting ? '#bbf7d0' : '#e2e8f0'}` }}>
        {nesting ? '🔄 Allowed' : '⛔ Strict'}
      </span>
    ),
  },
  {
    key: 'is_sellable',
    label: 'Inventory',
    render: (sellable: boolean) => (
      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: sellable ? '#15803d' : '#64748b' }}>
        {sellable ? '🛒 Sellable' : 'Holding'}
      </span>
    ),
  },
  {
    key: 'capabilities',
    label: 'Capabilities',
    render: (_: any, row: LocationType) => {
      const caps = [];
      if (row.can_receive) caps.push('Receive');
      if (row.can_store) caps.push('Store');
      if (row.can_pick) caps.push('Pick');
      if (row.can_ship) caps.push('Ship');
      return (
        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
          {caps.map((c) => (
            <span key={c} style={{ fontSize: '0.75rem', backgroundColor: '#f1f5f9', color: '#475569', padding: '2px 6px', borderRadius: '4px', fontWeight: 500 }}>
              {c}
            </span>
          ))}
        </div>
      );
    },
  },
  {
    key: 'is_active',
    label: 'Status',
    render: (val: boolean) => (
      <span style={{ color: val ? '#16a34a' : '#dc2626', fontWeight: 600, fontSize: '0.85rem' }}>
        {val ? 'Active' : 'Inactive'}
      </span>
    ),
  },
  {
    key: 'action',
    label: 'Actions',
    align: 'center' as const,
    render: (_: any, row: LocationType) => (
      <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
        <button type="button" onClick={() => onOpenCreate(row.id)} title="Add Child Sub-Type" style={{ padding: '4px 8px', fontSize: '0.75rem', fontWeight: 600, borderRadius: '6px', border: '1px solid #bfdbfe', backgroundColor: '#eff6ff', color: '#007AFF', cursor: 'pointer' }}>
          + Sub-Type
        </button>
        <button type="button" onClick={() => onOpenEdit(row)} title="Edit" style={{ padding: '4px 8px', fontSize: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', color: '#475569', cursor: 'pointer' }}>
          Edit
        </button>
        <button type="button" onClick={() => onDelete(row.id)} title="Delete" style={{ padding: '4px 8px', fontSize: '0.75rem', borderRadius: '6px', border: '1px solid #fecaca', backgroundColor: '#fff', color: '#dc2626', cursor: 'pointer' }}>
          Delete
        </button>
      </div>
    ),
  },
];
