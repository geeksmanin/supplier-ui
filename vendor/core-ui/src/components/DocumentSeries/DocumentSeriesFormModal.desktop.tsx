import React from 'react';
import { X, Save } from 'lucide-react';
import { Button } from '../Button';
import { Z_INDEX } from '../../constants';
import { DocumentSeriesFormFields } from './DocumentSeriesFormFields';
import type { DocumentSeriesFormModalProps } from './DocumentSeriesFormModal.types';

export const DocumentSeriesFormModalDesktop: React.FC<DocumentSeriesFormModalProps> = ({
  isOpen,
  editingSeries,
  formState,
  formPreview,
  documentTypes,
  branchOptions,
  saving,
  onUpdateField,
  onSave,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      data-testid="document-series-form-modal"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.45)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: Z_INDEX?.MODAL ? Z_INDEX.MODAL + 10 : 10010,
        padding: '16px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '580px',
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: 'var(--bg-primary, #ffffff)',
          border: '1px solid var(--border-color, #d1d5db)',
          borderRadius: 'var(--radius-xl, 12px)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-color, #d1d5db)',
            backgroundColor: 'var(--bg-tertiary, #f3f4f6)',
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
              {editingSeries ? `Edit Series (${editingSeries.series_code})` : 'Create Document Series'}
            </h3>
            <p style={{ margin: '2px 0 0', fontSize: '0.75rem', color: 'var(--text-secondary, #6b7280)' }}>
              Configure sequential prefix, zero-padding, and branch default behavior.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            style={{
              border: 'none',
              backgroundColor: 'transparent',
              color: 'var(--text-secondary, #6b7280)',
              cursor: 'pointer',
              padding: '4px',
            }}
          >
            <X size={18} />
          </button>
        </div>

        <DocumentSeriesFormFields
          editingSeries={editingSeries}
          formState={formState}
          formPreview={formPreview}
          documentTypes={documentTypes}
          branchOptions={branchOptions}
          onUpdateField={onUpdateField}
        />

        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '10px',
            padding: '14px 20px',
            borderTop: '1px solid var(--border-color, #d1d5db)',
          }}
        >
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            data-testid="series-form-save-btn"
            onClick={onSave}
            isLoading={saving}
          >
            <Save size={15} />
            {editingSeries ? 'Save Changes' : 'Create Series'}
          </Button>
        </div>
      </div>
    </div>
  );
};
