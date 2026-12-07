import React from 'react';
import { Plus, Star, Edit2, Trash2, RefreshCw } from 'lucide-react';
import { Button } from '../Button';
import { ConfirmModal } from '../ConfirmModal';
import { Select } from '../Select';
import { DocumentSeriesFormModal } from './DocumentSeriesFormModal';
import type { DocumentSeriesManagerViewProps } from './DocumentSeriesManager.types';

export type { DocumentSeriesManagerViewProps };

const thStyle: React.CSSProperties = {
  padding: '10px 12px',
  textAlign: 'left',
  fontSize: '0.75rem',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.03em',
  color: 'var(--text-secondary, #6b7280)',
  borderBottom: '1px solid var(--border-color, #d1d5db)',
  backgroundColor: 'var(--bg-tertiary, #f3f4f6)',
};

const tdStyle: React.CSSProperties = {
  padding: '10px 12px',
  fontSize: '0.875rem',
  color: 'var(--text-primary, #111827)',
  borderBottom: '1px solid var(--border-color, #d1d5db)',
  verticalAlign: 'middle',
};

export const DocumentSeriesManagerDesktop: React.FC<DocumentSeriesManagerViewProps> = ({
  documentTypes,
  docTypeLabels,
  selectedDocType,
  onDocTypeChange,
  branchFilter,
  onBranchFilterChange,
  branchOptions,
  searchTerm,
  onSearchChange,
  seriesList,
  loading,
  saving,
  isModalOpen,
  editingSeries,
  formState,
  formPreview,
  onOpenCreate,
  onOpenEdit,
  onCloseModal,
  onUpdateField,
  onSave,
  onSetDefault,
  deleteTarget,
  onRequestDelete,
  onConfirmDelete,
  onRefresh,
}) => {
  return (
    <div
      data-testid="document-series-manager-desktop"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        backgroundColor: 'var(--bg-primary, #ffffff)',
        border: '1px solid var(--border-color, #d1d5db)',
        borderRadius: 'var(--radius-lg, 8px)',
        padding: '16px',
      }}
    >
      {/* Integrated Filter & Action Toolbar (Rule 8: no duplicate title banner) */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          <input
            type="text"
            data-testid="series-search-input"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search series code, name, prefix..."
            style={{
              width: '220px',
              padding: '7px 10px',
              borderRadius: 'var(--radius-md, 6px)',
              border: '1px solid var(--border-color, #d1d5db)',
              fontSize: '0.8125rem',
              outline: 'none',
            }}
          />

          <div data-testid="series-doctype-filter" style={{ minWidth: '210px' }}>
            <Select
              value={selectedDocType}
              onChange={(val) => onDocTypeChange(String(val || 'ALL'))}
              options={[
                { value: 'ALL', label: 'All Document Types' },
                ...documentTypes.map((dt) => ({ value: dt.code, label: dt.label })),
              ]}
              hideDropdownSearch={documentTypes.length <= 6}
              style={{ minHeight: '34px', fontSize: '0.8125rem' }}
            />
          </div>

          <div data-testid="series-branch-filter" style={{ minWidth: '170px' }}>
            <Select
              value={branchFilter}
              onChange={(val) => onBranchFilterChange(String(val || 'ALL'))}
              options={[
                { value: 'ALL', label: 'All Branches' },
                ...branchOptions,
              ]}
              hideDropdownSearch={branchOptions.length <= 6}
              style={{ minHeight: '34px', fontSize: '0.8125rem' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Button type="button" variant="secondary" onClick={onRefresh} title="Refresh series list">
            <RefreshCw size={14} />
          </Button>
          <Button type="button" variant="primary" data-testid="new-series-btn" onClick={onOpenCreate}>
            <Plus size={15} />
            New Series
          </Button>
        </div>
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto', borderRadius: 'var(--radius-md, 6px)', border: '1px solid var(--border-color, #d1d5db)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={thStyle}>Code</th>
              <th style={thStyle}>Name</th>
              <th style={thStyle}>Document Type</th>
              <th style={thStyle}>Branch</th>
              <th style={thStyle}>Next Preview</th>
              <th style={thStyle}>Next Seq</th>
              <th style={thStyle}>Status</th>
              <th style={{ ...thStyle, textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [1, 2, 3].map((rowKey) => (
                <tr key={rowKey}>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((cellKey) => (
                    <td key={cellKey} style={tdStyle}>
                      <div
                        style={{
                          height: '16px',
                          borderRadius: '4px',
                          backgroundColor: 'var(--bg-tertiary, #f3f4f6)',
                        }}
                      />
                    </td>
                  ))}
                </tr>
              ))
            ) : seriesList.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  style={{
                    ...tdStyle,
                    textAlign: 'center',
                    padding: '28px 16px',
                    color: 'var(--text-secondary, #6b7280)',
                  }}
                >
                  No document series configured for this filter yet. Click &quot;New Series&quot; to add one.
                </td>
              </tr>
            ) : (
              seriesList.map((item) => (
                <tr key={item.id} data-testid={`series-row-${item.series_code}`}>
                  <td style={tdStyle}>
                    <span
                      style={{
                        display: 'inline-block',
                        fontWeight: 800,
                        fontSize: '0.8125rem',
                        color: 'var(--accent, #2563eb)',
                        backgroundColor: 'var(--accent-light, #eff6ff)',
                        padding: '3px 8px',
                        borderRadius: 'var(--radius-sm, 4px)',
                      }}
                    >
                      {item.series_code}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    <div style={{ fontWeight: 600 }}>{item.name}</div>
                    {item.allow_manual_override && (
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary, #6b7280)' }}>
                        Manual override allowed
                      </div>
                    )}
                  </td>
                  <td style={tdStyle}>{docTypeLabels[item.document_type] || item.document_type}</td>
                  <td style={tdStyle}>
                    <span style={{ fontFamily: 'monospace', fontSize: '0.8125rem' }}>
                      {item.business_code || '*'}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    <span
                      style={{
                        fontFamily: 'monospace',
                        fontWeight: 700,
                        backgroundColor: 'var(--bg-tertiary, #f3f4f6)',
                        padding: '3px 8px',
                        borderRadius: 'var(--radius-sm, 4px)',
                      }}
                    >
                      {item.next_preview}
                    </span>
                  </td>
                  <td style={{ ...tdStyle, fontFamily: 'monospace' }}>{item.next_number}</td>
                  <td style={tdStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {item.is_default && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            color: 'var(--warning, #f59e0b)',
                            backgroundColor: 'var(--bg-tertiary, #f3f4f6)',
                            padding: '2px 7px',
                            borderRadius: '9999px',
                          }}
                        >
                          <Star size={11} /> Default
                        </span>
                      )}
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          color: item.is_active ? 'var(--success, #10b981)' : 'var(--text-secondary, #6b7280)',
                        }}
                      >
                        {item.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </td>
                  <td style={{ ...tdStyle, textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      {!item.is_default && item.is_active && (
                        <button
                          type="button"
                          onClick={() => onSetDefault(item)}
                          title="Set as default series"
                          style={{
                            padding: '4px 8px',
                            borderRadius: 'var(--radius-sm, 4px)',
                            border: '1px solid var(--border-color, #d1d5db)',
                            backgroundColor: 'var(--bg-primary, #ffffff)',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          Set Default
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenEdit(item)}
                        title="Edit series"
                        style={{
                          padding: '5px',
                          borderRadius: 'var(--radius-sm, 4px)',
                          border: '1px solid var(--border-color, #d1d5db)',
                          backgroundColor: 'var(--bg-primary, #ffffff)',
                          cursor: 'pointer',
                        }}
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestDelete(item)}
                        title="Delete series"
                        style={{
                          padding: '5px',
                          borderRadius: 'var(--radius-sm, 4px)',
                          border: '1px solid var(--border-color, #d1d5db)',
                          backgroundColor: 'var(--bg-primary, #ffffff)',
                          color: 'var(--danger, #ef4444)',
                          cursor: 'pointer',
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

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
            ? `Delete series ${deleteTarget.series_code} (${deleteTarget.name})? Existing documents will keep their assigned numbers.`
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
