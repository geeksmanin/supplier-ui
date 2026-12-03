import React from 'react';
import { Hash, Star } from 'lucide-react';
import { Select } from '../Select';
import type { DocumentSeries } from '../../services/documentSeriesService';

export interface SeriesSelectorPillProps {
  seriesList: DocumentSeries[];
  selectedSeriesCode?: string;
  selectedSeriesId?: number;
  nextPreview?: string;
  onSelectSeries: (series: DocumentSeries) => void;
  onOpenPicker?: () => void;
  disabled?: boolean;
  compact?: boolean;
  label?: string;
}

export const SeriesSelectorPill: React.FC<SeriesSelectorPillProps> = ({
  seriesList,
  selectedSeriesCode,
  selectedSeriesId,
  nextPreview,
  onSelectSeries,
  onOpenPicker,
  disabled = false,
  compact = false,
  label = 'Series',
}) => {
  if (!seriesList || seriesList.length === 0) {
    return null;
  }

  const current =
    seriesList.find((s) =>
      selectedSeriesId ? s.id === selectedSeriesId : s.series_code === selectedSeriesCode
    ) || seriesList[0];

  const handleSelectChange = (val: string | string[]) => {
    const code = Array.isArray(val) ? val[0] : String(val);
    const match = seriesList.find((s) => s.series_code === code);
    if (match) {
      onSelectSeries(match);
    }
  };

  const seriesOptions = seriesList.map((s) => ({
    value: s.series_code,
    label: `${s.series_code} — ${s.name}${s.is_default ? ' (Default)' : ''}`,
  }));

  return (
    <div
      data-testid="series-selector-pill"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: compact ? '4px' : '6px',
        padding: compact ? '2px 6px' : '4px 10px',
        borderRadius: 'var(--radius-md, 6px)',
        border: '1px solid var(--border-color, #d1d5db)',
        backgroundColor: 'var(--accent-light, #eff6ff)',
        fontSize: compact ? '0.75rem' : '0.8125rem',
        flexShrink: 0,
      }}
    >
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '3px',
          fontWeight: 700,
          color: 'var(--accent, #2563eb)',
          whiteSpace: 'nowrap',
        }}
      >
        <Hash size={12} />
        {label}:
      </span>

      <div data-testid="series-select-dropdown" style={{ minWidth: compact ? '130px' : '165px' }}>
        <Select
          value={current?.series_code || ''}
          onChange={handleSelectChange}
          options={seriesOptions}
          disabled={disabled}
          hideDropdownSearch={seriesList.length <= 6}
          placeholder="Select series..."
          style={{
            minHeight: compact ? '26px' : '30px',
            padding: compact ? '2px 8px' : '3px 10px',
            fontWeight: 700,
            fontSize: compact ? '0.75rem' : '0.8125rem',
          }}
        />
      </div>

      {(nextPreview || current?.next_preview) && (
        <span
          data-testid="series-next-preview"
          title="Next sequential document number that will be assigned on save"
          style={{
            fontFamily: 'monospace',
            fontWeight: 700,
            fontSize: compact ? '0.7rem' : '0.75rem',
            color: 'var(--text-primary, #111827)',
            backgroundColor: 'var(--bg-primary, #ffffff)',
            border: '1px solid var(--border-color, #d1d5db)',
            borderRadius: 'var(--radius-sm, 4px)',
            padding: compact ? '1px 5px' : '2px 7px',
            whiteSpace: 'nowrap',
          }}
        >
          Next: {nextPreview || current?.next_preview}
        </span>
      )}

      {current?.is_default && !compact && (
        <Star size={12} style={{ color: 'var(--warning, #f59e0b)', flexShrink: 0 }} />
      )}

      {onOpenPicker && (
        <button
          type="button"
          onClick={onOpenPicker}
          disabled={disabled}
          title="Choose Bill Series (Alt+S)"
          style={{
            border: 'none',
            backgroundColor: 'transparent',
            color: 'var(--accent, #2563eb)',
            fontWeight: 600,
            fontSize: '0.7rem',
            cursor: disabled ? 'not-allowed' : 'pointer',
            textDecoration: 'underline',
            padding: '0 2px',
          }}
        >
          Pick
        </button>
      )}
    </div>
  );
};
