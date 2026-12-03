import React from 'react';
import { Hash } from 'lucide-react';
import { Select } from '../Select';
import type { DocumentSeriesFormModalProps } from './DocumentSeriesFormModal.types';
import {
  seriesFieldGroupStyle,
  seriesInputStyle,
  seriesLabelStyle,
} from './DocumentSeriesFormModal.types';

type DocumentSeriesFormFieldsProps = Pick<
  DocumentSeriesFormModalProps,
  'editingSeries' | 'formState' | 'formPreview' | 'documentTypes' | 'branchOptions' | 'onUpdateField'
>;

export const DocumentSeriesFormFields: React.FC<DocumentSeriesFormFieldsProps> = ({
  editingSeries,
  formState,
  formPreview,
  documentTypes,
  branchOptions,
  onUpdateField,
}) => {
  const isEditing = Boolean(editingSeries);
  const docTypeOptions = documentTypes.map((dt) => ({
    value: dt.code,
    label: `${dt.label} (${dt.code})`,
  }));

  return (
    <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div
        data-testid="series-preview-banner"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 16px',
          borderRadius: 'var(--radius-lg, 8px)',
          border: '1px solid var(--border-color, #d1d5db)',
          backgroundColor: 'var(--accent-light, #eff6ff)',
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.8125rem',
            fontWeight: 600,
            color: 'var(--accent, #2563eb)',
          }}
        >
          <Hash size={15} />
          Next Generated Number Preview
        </span>
        <span
          style={{
            fontFamily: 'monospace',
            fontSize: '1.125rem',
            fontWeight: 800,
            color: 'var(--text-primary, #111827)',
            letterSpacing: '0.04em',
          }}
        >
          {formPreview}
        </span>
      </div>

      <div style={seriesFieldGroupStyle} data-testid="series-form-document-type">
        <label style={seriesLabelStyle}>Document Type *</label>
        <Select
          value={formState.document_type}
          onChange={(val) => onUpdateField('document_type', String(val || ''))}
          options={docTypeOptions}
          disabled={isEditing}
          hideDropdownSearch={docTypeOptions.length <= 6}
          style={{ width: '100%' }}
        />
      </div>

      <div style={seriesFieldGroupStyle} data-testid="series-form-branch">
        <label style={seriesLabelStyle}>Branch Scope</label>
        <Select
          value={formState.business_code}
          onChange={(val) => onUpdateField('business_code', String(val || '*'))}
          options={branchOptions}
          disabled={isEditing}
          hideDropdownSearch={branchOptions.length <= 6}
          style={{ width: '100%' }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '12px' }}>
        <div style={seriesFieldGroupStyle}>
          <label style={seriesLabelStyle}>Series Code *</label>
          <input
            type="text"
            data-testid="series-form-code"
            disabled={isEditing}
            value={formState.series_code}
            onChange={(e) => onUpdateField('series_code', e.target.value.toUpperCase())}
            placeholder="e.g. A, B, C, GST"
            maxLength={20}
            style={{ ...seriesInputStyle, fontWeight: 700, opacity: isEditing ? 0.7 : 1 }}
          />
        </div>

        <div style={seriesFieldGroupStyle}>
          <label style={seriesLabelStyle}>Series Name *</label>
          <input
            type="text"
            data-testid="series-form-name"
            value={formState.name}
            onChange={(e) => onUpdateField('name', e.target.value)}
            placeholder="e.g. Wholesale Tax Series A"
            maxLength={150}
            style={seriesInputStyle}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
        <div style={seriesFieldGroupStyle}>
          <label style={seriesLabelStyle}>Prefix</label>
          <input
            type="text"
            data-testid="series-form-prefix"
            value={formState.prefix}
            onChange={(e) => onUpdateField('prefix', e.target.value.toUpperCase())}
            placeholder="e.g. C or INV"
            maxLength={30}
            style={seriesInputStyle}
          />
        </div>

        <div style={seriesFieldGroupStyle}>
          <label style={seriesLabelStyle}>Separator</label>
          <input
            type="text"
            data-testid="series-form-separator"
            value={formState.separator}
            onChange={(e) => onUpdateField('separator', e.target.value)}
            placeholder="(none), - or /"
            maxLength={10}
            style={seriesInputStyle}
          />
        </div>

        <div style={seriesFieldGroupStyle}>
          <label style={seriesLabelStyle}>Zero Padding Digits</label>
          <input
            type="number"
            data-testid="series-form-padding"
            min={1}
            max={12}
            value={formState.padding_digits}
            onChange={(e) =>
              onUpdateField('padding_digits', Math.min(12, Math.max(1, Number(e.target.value) || 5)))
            }
            style={seriesInputStyle}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div style={seriesFieldGroupStyle}>
          <label style={seriesLabelStyle}>Start Number</label>
          <input
            type="number"
            data-testid="series-form-start-number"
            disabled={isEditing}
            min={1}
            value={formState.start_number}
            onChange={(e) => {
              const val = Math.max(1, Number(e.target.value) || 1);
              onUpdateField('start_number', val);
              if (!isEditing && formState.next_number < val) {
                onUpdateField('next_number', val);
              }
            }}
            style={{ ...seriesInputStyle, opacity: isEditing ? 0.7 : 1 }}
          />
        </div>

        <div style={seriesFieldGroupStyle}>
          <label style={seriesLabelStyle}>Next Sequence Number</label>
          <input
            type="number"
            data-testid="series-form-next-number"
            min={1}
            value={formState.next_number}
            onChange={(e) =>
              onUpdateField('next_number', Math.max(1, Number(e.target.value) || 1))
            }
            style={seriesInputStyle}
          />
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          padding: '12px',
          borderRadius: 'var(--radius-md, 6px)',
          backgroundColor: 'var(--bg-tertiary, #f3f4f6)',
        }}
      >
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 500 }}>
          <input
            type="checkbox"
            data-testid="series-form-is-default"
            checked={formState.is_default}
            onChange={(e) => onUpdateField('is_default', e.target.checked)}
          />
          Set as default series for this document type & branch
        </label>

        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 500 }}>
          <input
            type="checkbox"
            data-testid="series-form-is-active"
            checked={formState.is_active}
            onChange={(e) => onUpdateField('is_active', e.target.checked)}
          />
          Series is active (available during billing & document entry)
        </label>

        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 500 }}>
          <input
            type="checkbox"
            data-testid="series-form-allow-manual"
            checked={formState.allow_manual_override}
            onChange={(e) => onUpdateField('allow_manual_override', e.target.checked)}
          />
          Allow manual bill/document number override
        </label>
      </div>
    </div>
  );
};
