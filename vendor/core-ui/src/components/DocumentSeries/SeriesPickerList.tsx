import React from 'react';
import { Check, Star } from 'lucide-react';
import type { DocumentSeries } from '../../services/documentSeriesService';

export interface SeriesPickerListProps {
  query: string;
  onQueryChange: (val: string) => void;
  activeIndex: number;
  onHoverIndex: (idx: number) => void;
  filtered: DocumentSeries[];
  selectedSeriesCode?: string;
  searchRef: React.RefObject<HTMLInputElement | null>;
  onSelect: (series: DocumentSeries) => void;
  onClose: () => void;
}

export interface SeriesPickerModalViewProps extends SeriesPickerListProps {
  title: string;
  handleKeyDown: (e: React.KeyboardEvent) => void;
}

export const SeriesPickerList: React.FC<SeriesPickerListProps> = ({
  query,
  onQueryChange,
  activeIndex,
  onHoverIndex,
  filtered,
  selectedSeriesCode,
  searchRef,
  onSelect,
  onClose,
}) => (
  <>
    <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color, #d1d5db)' }}>
      <input
        ref={searchRef}
        type="text"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Filter by series code, name or prefix..."
        style={{
          width: '100%',
          padding: '8px 12px',
          borderRadius: 'var(--radius-md, 6px)',
          border: '1px solid var(--border-color, #d1d5db)',
          fontSize: '0.875rem',
          outline: 'none',
          color: 'var(--text-primary, #111827)',
          backgroundColor: 'var(--bg-primary, #ffffff)',
        }}
      />
    </div>

    <div style={{ maxHeight: '320px', overflowY: 'auto', padding: '8px' }}>
      {filtered.length === 0 ? (
        <div
          style={{
            padding: '24px',
            textAlign: 'center',
            color: 'var(--text-secondary, #6b7280)',
            fontSize: '0.875rem',
          }}
        >
          No matching active series found.
        </div>
      ) : (
        filtered.map((item, idx) => {
          const isSelected = item.series_code === selectedSeriesCode;
          const isHighlighted = idx === activeIndex;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`series-picker-item-${item.series_code}`}
              onMouseEnter={() => onHoverIndex(idx)}
              onClick={() => {
                onSelect(item);
                onClose();
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                padding: '10px 12px',
                marginBottom: '4px',
                borderRadius: 'var(--radius-md, 6px)',
                border: isHighlighted ? '1px solid var(--accent, #2563eb)' : '1px solid transparent',
                backgroundColor: isHighlighted ? 'var(--accent-light, #eff6ff)' : 'var(--bg-primary, #ffffff)',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                <span
                  style={{
                    minWidth: '48px',
                    textAlign: 'center',
                    fontWeight: 800,
                    fontSize: '0.875rem',
                    color: 'var(--accent, #2563eb)',
                    backgroundColor: 'var(--bg-tertiary, #f3f4f6)',
                    padding: '4px 8px',
                    borderRadius: 'var(--radius-sm, 4px)',
                  }}
                >
                  {item.series_code}
                </span>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      color: 'var(--text-primary, #111827)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <span>{item.name}</span>
                    {item.is_default && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          color: 'var(--warning, #f59e0b)',
                        }}
                      >
                        <Star size={11} /> Default
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary, #6b7280)' }}>
                    Prefix: {item.prefix || '(none)'} · Branch: {item.business_code || '*'}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                <span
                  style={{
                    fontFamily: 'monospace',
                    fontWeight: 700,
                    fontSize: '0.8125rem',
                    color: 'var(--text-primary, #111827)',
                    backgroundColor: 'var(--bg-tertiary, #f3f4f6)',
                    padding: '3px 8px',
                    borderRadius: 'var(--radius-sm, 4px)',
                  }}
                >
                  {item.next_preview}
                </span>
                {isSelected && <Check size={16} style={{ color: 'var(--success, #10b981)' }} />}
              </div>
            </button>
          );
        })
      )}
    </div>
  </>
);
