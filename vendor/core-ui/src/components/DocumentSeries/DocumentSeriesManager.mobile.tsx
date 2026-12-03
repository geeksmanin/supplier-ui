import React from 'react';
import { Plus, Star, Edit2, Trash2 } from 'lucide-react';
import { Button } from '../Button';
import { ConfirmModal } from '../ConfirmModal';
import { Select } from '../Select';
import { DocumentSeriesFormModal } from './DocumentSeriesFormModal';
import type { DocumentSeriesManagerViewProps } from './DocumentSeriesManager.types';

export const DocumentSeriesManagerMobile: React.FC<DocumentSeriesManagerViewProps> = ({
  documentTypes,
  docTypeLabels,
  selectedDocType,
  onDocTypeChange,
  searchTerm,
  onSearchChange,
  seriesList,
  loading,
  saving,
  isModalOpen,
  editingSeries,
  formState,
  formPreview,
  branchOptions,
  onOpenCreate,
  onOpenEdit,
  onCloseModal,
  onUpdateField,
  onSave,
  onSetDefault,
  deleteTarget,
  onRequestDelete,
  onConfirmDelete,
}) => {
  return (
    <div
      data-testid="document-series-manager-mobile"
      style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search series..."
            style={{
              flex: 1,
              padding: '8px 10px',
              borderRadius: 'var(--radius-md, 6px)',
              border: '1px solid var(--border-color, #d1d5db)',
              fontSize: '0.875rem',
            }}
          />
          <Button type="button" variant="primary" onClick={onOpenCreate}>
            <Plus size={15} /> Add
          </Button>
        </div>

        <Select
          value={selectedDocType}
          onChange={(val) => onDocTypeChange(String(val || 'ALL'))}
          options={[
            { value: 'ALL', label: 'All Document Types' },
            ...documentTypes.map((dt) => ({ value: dt.code, label: dt.label })),
          ]}
          hideDropdownSearch={documentTypes.length <= 6}
          style={{ width: '100%', fontSize: '0.875rem' }}
        />
      </div>

      {loading ? (
        [1, 2].map((k) => (
          <div
            key={k}
            style={{
              height: '92px',
              borderRadius: 'var(--radius-lg, 8px)',
              backgroundColor: 'var(--bg-tertiary, #f3f4f6)',
            }}
          />
        ))
      ) : seriesList.length === 0 ? (
        <div
          style={{
            padding: '24px',
            textAlign: 'center',
            color: 'var(--text-secondary, #6b7280)',
            border: '1px dashed var(--border-color, #d1d5db)',
            borderRadius: 'var(--radius-lg, 8px)',
          }}
        >
          No series found. Tap Add to configure a series.
        </div>
      ) : (
        seriesList.map((item) => (
          <div
            key={item.id}
            style={{
              border: '1px solid var(--border-color, #d1d5db)',
              borderRadius: 'var(--radius-lg, 8px)',
              padding: '12px',
              backgroundColor: 'var(--bg-primary, #ffffff)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    fontWeight: 800,
                    color: 'var(--accent, #2563eb)',
                    backgroundColor: 'var(--accent-light, #eff6ff)',
                    padding: '2px 8px',
                    borderRadius: 'var(--radius-sm, 4px)',
                  }}
                >
                  {item.series_code}
                </span>
                <span style={{ fontWeight: 700 }}>{item.name}</span>
              </div>
              {item.is_default && <Star size={14} style={{ color: 'var(--warning, #f59e0b)' }} />}
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.8125rem',
                color: 'var(--text-secondary, #6b7280)',
              }}
            >
              <span>{docTypeLabels[item.document_type] || item.document_type}</span>
              <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--text-primary, #111827)' }}>
                Next: {item.next_preview}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              {!item.is_default && item.is_active && (
                <Button type="button" variant="secondary" onClick={() => onSetDefault(item)}>
                  Default
                </Button>
              )}
              <Button type="button" variant="secondary" onClick={() => onOpenEdit(item)}>
                <Edit2 size={14} /> Edit
              </Button>
              <Button type="button" variant="danger" onClick={() => onRequestDelete(item)}>
                <Trash2 size={14} />
              </Button>
            </div>
          </div>
        ))
      )}

      <DocumentSeriesFormModal
        key={editingSeries ? editingSeries.id : 'new'}
        isOpen={isModalOpen}
        editingSeries={editingSeries}
        formState={formState}
        formPreview={formPreview}
        documentTypes={documentTypes}
        branchOptions={branchOptions}
        saving={saving}
        onUpdateField={onUpdateField}
        onSave={onSave}
        onClose={onCloseModal}
      />

      <ConfirmModal
        key={deleteTarget ? `del-${deleteTarget.id}` : 'del-none'}
        isOpen={Boolean(deleteTarget)}
        title="Delete Document Series"
        message={
          deleteTarget
            ? `Delete series ${deleteTarget.series_code} (${deleteTarget.name})?`
            : ''
        }
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={onConfirmDelete}
        onCancel={() => onRequestDelete(null)}
      />
    </div>
  );
};
