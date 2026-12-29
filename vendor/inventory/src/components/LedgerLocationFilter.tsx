import React, { useEffect, useRef, useState } from 'react';
import { DataTable, SelectOption } from '@geeksman/core-ui';
import type { TransactionLedgerLine } from './LedgerList.types';
import { formatLedgerSourceDisplayId, formatLedgerSourceLabel } from './LedgerList.types';

interface CompactLocationFilterProps {
  locations: SelectOption[];
  locationId: string;
  includeSubtree: boolean;
  setIncludeSubtree: (val: boolean) => void;
  columnFilters: Record<string, string>;
  setColumnFilters: (filters: Record<string, string>) => void;
}

export const CompactLocationFilter: React.FC<CompactLocationFilterProps> = ({
  locations,
  locationId,
  includeSubtree,
  setIncludeSubtree,
  columnFilters,
  setColumnFilters,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedIds = locationId ? locationId.split(',').filter(Boolean) : [];

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  const selectedLabel = selectedIds.length === 0
    ? 'All Locations'
    : selectedIds.length === 1
      ? (locations.find((l) => l.value === selectedIds[0])?.label || selectedIds[0])
      : `${selectedIds.length} selected`;

  const toggleLocation = (id: string) => {
    const next = selectedIds.includes(id)
      ? selectedIds.filter((v) => v !== id)
      : [...selectedIds, id];
    setColumnFilters({ ...columnFilters, current_location_id: next.join(',') });
  };

  const filtered = locations.filter((l) =>
    !query.trim() || String(l.label).toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: '4px', width: '100%', minWidth: '150px' }}>
      <div style={{ position: 'relative', width: '100%' }}>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          style={{
            width: '100%',
            height: '28px',
            minHeight: '28px',
            padding: '0 20px 0 8px',
            fontSize: '0.75rem',
            border: '1px solid #d1d5db',
            borderRadius: '6px',
            outline: 'none',
            backgroundColor: '#ffffff',
            color: '#374151',
            boxSizing: 'border-box',
            cursor: 'pointer',
            textAlign: 'left',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{selectedLabel}</span>
          <span style={{ fontSize: '0.55rem', color: '#6b7280', position: 'absolute', right: 8 }}>▼</span>
        </button>

        {open && (
          <div style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            marginTop: 4,
            backgroundColor: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: 6,
            boxShadow: '0 4px 12px rgba(15, 23, 42, 0.12)',
            zIndex: 50,
            maxHeight: 220,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search locations..."
              style={{
                margin: 6,
                height: 28,
                padding: '0 8px',
                border: '1px solid #d1d5db',
                borderRadius: 6,
                fontSize: '0.75rem',
                boxSizing: 'border-box'
              }}
            />
            <div style={{ overflowY: 'auto', maxHeight: 170, padding: '0 4px 6px' }}>
              <button
                type="button"
                onClick={() => setColumnFilters({ ...columnFilters, current_location_id: '' })}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  border: 'none',
                  background: selectedIds.length === 0 ? '#eff6ff' : 'transparent',
                  color: selectedIds.length === 0 ? '#2563eb' : '#374151',
                  fontWeight: selectedIds.length === 0 ? 700 : 500,
                  fontSize: '0.75rem',
                  padding: '6px 8px',
                  borderRadius: 4,
                  cursor: 'pointer'
                }}
              >
                All Locations
              </button>
              {filtered.map((loc) => {
                const checked = selectedIds.includes(String(loc.value));
                return (
                  <label
                    key={String(loc.value)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '6px 8px',
                      borderRadius: 4,
                      fontSize: '0.75rem',
                      color: '#374151',
                      cursor: 'pointer',
                      background: checked ? '#f8fafc' : 'transparent'
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleLocation(String(loc.value))}
                      style={{ width: 12, height: 12, margin: 0 }}
                    />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{loc.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {locationId.trim() !== '' && (
        <label style={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          fontSize: '0.65rem',
          color: '#64748b',
          cursor: 'pointer',
          whiteSpace: 'nowrap',
          lineHeight: 1.2,
          margin: 0
        }}>
          <input
            type="checkbox"
            checked={includeSubtree}
            onChange={(e) => setIncludeSubtree(e.target.checked)}
            style={{ width: 12, height: 12, margin: 0 }}
          />
          <span>Include children</span>
        </label>
      )}
    </div>
  );
};

