import type React from 'react';
import type { DocumentSeries, DocumentTypeMeta } from '../../services/documentSeriesService';
import type { SeriesFormState } from '../../hooks/useDocumentSeriesManager';

export interface DocumentSeriesFormModalProps {
  isOpen: boolean;
  editingSeries: DocumentSeries | null;
  formState: SeriesFormState;
  formPreview: string;
  documentTypes: DocumentTypeMeta[];
  branchOptions: { value: string; label: string }[];
  saving: boolean;
  onUpdateField: <K extends keyof SeriesFormState>(field: K, value: SeriesFormState[K]) => void;
  onSave: () => void;
  onClose: () => void;
}

export const seriesFieldGroupStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
};

export const seriesLabelStyle: React.CSSProperties = {
  fontSize: '0.8125rem',
  fontWeight: 600,
  color: 'var(--text-primary, #111827)',
};

export const seriesInputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 12px',
  borderRadius: 'var(--radius-md, 6px)',
  border: '1px solid var(--border-color, #d1d5db)',
  backgroundColor: 'var(--bg-primary, #ffffff)',
  color: 'var(--text-primary, #111827)',
  fontSize: '0.875rem',
  outline: 'none',
};
