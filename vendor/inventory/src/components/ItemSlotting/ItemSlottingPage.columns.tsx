import React from 'react';
import { Column } from '@geeksman/core-ui';
import { MapPin, Star, Edit2, Trash2 } from 'lucide-react';
import { ItemSlottingRecord } from '../../hooks/useItemSlotting';

export const getItemSlottingColumns = (ctx: {
  currentPage: number;
  pageSize: number;
  onNavigate?: (path: string) => void;
  setModalState: (s: { modalOpen: boolean; modalMode: 'create' | 'edit'; editingRecord: ItemSlottingRecord | null }) => void;
  setDeleteTarget: (r: ItemSlottingRecord | null) => void;
}) => {
  const { currentPage, pageSize, onNavigate, setModalState, setDeleteTarget } = ctx;
  const onEditRow = (rec: ItemSlottingRecord) => setModalState({ modalOpen: true, modalMode: 'edit', editingRecord: rec });
  const columns: Column<ItemSlottingRecord>[] = [
    {
      key: 'index',
      label: '#',
      width: '52px',
      align: 'center',
      render: (_, __, idx) => (currentPage - 1) * pageSize + idx + 1,
    },
    {
      key: 'sku_code',
      label: 'SKU Code',
      width: '140px',
      render: (_, record) => {
        const sku = record.sku_code || record.variant_id;
        return (
          <span
            style={{
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontWeight: 700,
              fontSize: '12.5px',
              color: '#0284c7',
              cursor: 'pointer',
              textDecoration: 'none',
            }}
            onClick={() => onNavigate?.(`/variants/${encodeURIComponent(record.variant_id)}`)}
            title="Click to view variant details"
          >
            {sku}
          </span>
        );
      },
    },
    {
      key: 'variant_name',
      label: 'Variant Name',
      width: '320px',
      render: (_, record) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span
            style={{
              fontWeight: 600,
              fontSize: '13px',
              color: '#0f172a',
              lineHeight: 1.35,
              cursor: 'pointer',
            }}
            onClick={() => onNavigate?.(`/variants/${encodeURIComponent(record.variant_id)}`)}
          >
            {record.variant_name || `Variant #${record.variant_id}`}
          </span>
          {record.remarks && (
            <span style={{ fontSize: '11px', color: '#64748b' }}>
              {record.remarks}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'location_name',
      label: 'Storage Room / Bin',
      width: '180px',
      render: (_, record) => {
        const displayName = record.location_name || record.location_code || record.location_id;
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '4px 10px',
              backgroundColor: '#f0fdf4',
              color: '#166534',
              border: '1px solid #bbf7d0',
              borderRadius: 8,
              fontSize: '12.5px',
              fontWeight: 600,
            }}
          >
            <MapPin size={13} color="#16a34a" />
            {displayName}
          </span>
        );
      },
    },
    {
      key: 'slot_type',
      label: 'Slot Type',
      width: '130px',
      render: (val) => {
        const typeStr = String(val || 'PRIMARY');
        const isPrimary = typeStr === 'PRIMARY';
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '11.5px',
              fontWeight: 700,
              letterSpacing: '0.02em',
              backgroundColor: isPrimary ? '#eff6ff' : '#fffbeb',
              color: isPrimary ? '#1d4ed8' : '#b45309',
              border: `1px solid ${isPrimary ? '#bfdbfe' : '#fde68a'}`,
            }}
          >
            {typeStr}
          </span>
        );
      },
    },
    {
      key: 'is_default_putaway',
      label: 'Default Putaway',
      width: '140px',
      align: 'center',
      render: (val) =>
        val ? (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '3px 8px',
              backgroundColor: '#ecfdf5',
              color: '#065f46',
              border: '1px solid #a7f3d0',
              borderRadius: 12,
              fontSize: '11px',
              fontWeight: 700,
            }}
          >
            <Star size={12} fill="#10b981" color="#10b981" />
            Default
          </span>
        ) : (
          <span style={{ color: '#94a3b8', fontSize: '12px' }}>—</span>
        ),
    },
    {
      key: 'source_integration',
      label: 'Source',
      width: '130px',
      render: (val) => (
        <span
          style={{
            fontSize: '11.5px',
            color: '#475569',
            backgroundColor: '#f1f5f9',
            padding: '2px 7px',
            borderRadius: 4,
          }}
        >
          {String(val || 'MANUAL')}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      width: '90px',
      align: 'center',
      render: (_, record) => (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEditRow(record);
            }}
            title="Edit room allotment"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px 6px',
              color: '#0284c7',
              borderRadius: 6,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background-color 0.15s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#e0f2fe';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <Edit2 size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setDeleteTarget(record);
            }}
            title="Remove room assignment"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px 6px',
              color: '#94a3b8',
              borderRadius: 6,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'color 0.15s, background-color 0.15s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#ef4444';
              e.currentTarget.style.backgroundColor = '#fee2e2';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '#94a3b8';
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];
  return columns;
};
