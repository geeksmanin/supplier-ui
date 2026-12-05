import React from 'react';
import { FileText, Upload, Plus, Trash2, ExternalLink } from 'lucide-react';
import { Select, resolveMediaUrl } from '@geeksman/core-ui';
import { CustomerSelfProfileTabViewProps } from './CustomerSelfProfileTab.types';
import './CustomerSelfProfileAgent.css';

interface SelfProfileDocumentsSectionProps extends CustomerSelfProfileTabViewProps {
  variant: 'desktop' | 'mobile';
}

export const SelfProfileDocumentsSection: React.FC<SelfProfileDocumentsSectionProps> = ({
  variant,
  formData,
  documentTypeOptions,
  documentDraft,
  uploadingDocument,
  setDeleteDocumentKey,
  handleDocumentDraftChange,
  handleAttachDocument,
}) => {
  const isMobile = variant === 'mobile';
  const idSuffix = isMobile ? '-mob' : '';
  const fileInputId = `self-profile-doc-file${idSuffix}`;
  const cardStyle = isMobile ? { padding: '14px' } : undefined;
  const inputStyle = isMobile ? { minHeight: '44px' } : undefined;

  return (
    <section className="self-profile-section-card" style={cardStyle}>
      <div className="self-profile-section-header">
        <h3 className="self-profile-section-title">
          <FileText size={16} />
          <span>Document Attachments ({formData.documents.length})</span>
        </h3>
        {!isMobile && (
          <span className="self-profile-section-sub">
            ID Proof, PAN Card, GST Certificate, Bank Proof, Contracts
          </span>
        )}
      </div>

      <div className="self-profile-subpanel">
        <div
          className={isMobile ? '' : 'self-profile-grid'}
          style={isMobile ? { display: 'flex', flexDirection: 'column', gap: '12px' } : undefined}
        >
          <div className="self-profile-field">
            <span className="self-profile-label">Document Type</span>
            <Select
              value={documentDraft.document_type}
              onChange={(val) => handleDocumentDraftChange('document_type', String(val || 'OTHER'))}
              options={documentTypeOptions}
              placeholder="Document Type"
            />
          </div>

          <div className="self-profile-field">
            <label className="self-profile-label" htmlFor={`self-doc-name${idSuffix}`}>
              Display Name
            </label>
            <input
              id={`self-doc-name${idSuffix}`}
              type="text"
              className="self-profile-input"
              style={inputStyle}
              placeholder="e.g. PAN Card Copy"
              value={documentDraft.name}
              onChange={(e) => handleDocumentDraftChange('name', e.target.value)}
            />
          </div>

          <div className="self-profile-field">
            <label className="self-profile-label" htmlFor={`self-doc-number${idSuffix}`}>
              Document Number
            </label>
            <input
              id={`self-doc-number${idSuffix}`}
              type="text"
              className="self-profile-input"
              style={inputStyle}
              placeholder="Optional reference / PAN / ID no."
              value={documentDraft.number}
              onChange={(e) => handleDocumentDraftChange('number', e.target.value)}
            />
          </div>

          {!isMobile && (
            <div className="self-profile-field">
              <label className="self-profile-label" htmlFor="self-doc-notes">
                Notes
              </label>
              <input
                id="self-doc-notes"
                type="text"
                className="self-profile-input"
                placeholder="Optional remarks"
                value={documentDraft.notes}
                onChange={(e) => handleDocumentDraftChange('notes', e.target.value)}
              />
            </div>
          )}
        </div>

        <div className="self-profile-actions" style={{ justifyContent: 'space-between' }}>
          <input
            id={fileInputId}
            type="file"
            style={{ display: 'none' }}
            accept=".pdf,.png,.jpg,.jpeg,.webp,.docx,.xlsx"
            onChange={(e) => {
              const selected = e.target.files?.[0] || null;
              handleDocumentDraftChange('file', selected);
            }}
          />
          <button
            type="button"
            className="self-profile-btn self-profile-btn-secondary"
            style={isMobile ? { width: '100%', minHeight: '44px' } : undefined}
            onClick={() => document.getElementById(fileInputId)?.click()}
            disabled={uploadingDocument}
          >
            <Upload size={14} />
            <span>{documentDraft.file ? documentDraft.file.name : 'Choose File to Upload'}</span>
          </button>

          <button
            type="button"
            className="self-profile-btn self-profile-btn-primary"
            style={isMobile ? { width: '100%', minHeight: '44px' } : undefined}
            onClick={() => void handleAttachDocument()}
            disabled={uploadingDocument}
          >
            <Plus size={14} />
            <span>{uploadingDocument ? 'Uploading...' : 'Attach Document'}</span>
          </button>
        </div>
      </div>

      {formData.documents.length === 0 ? (
        <div className="self-profile-empty">No documents attached yet.</div>
      ) : isMobile ? (
        <div className="self-address-list">
          {formData.documents.map((doc) => {
            const fileHref = doc.file_url
              ? resolveMediaUrl(doc.file_url)
              : doc.file_id
                ? resolveMediaUrl(doc.file_id)
                : '';
            return (
              <div key={doc.clientKey} className="self-address-item">
                <div>
                  <div className="self-address-badges">
                    <span className="self-address-type-badge">{doc.document_type}</span>
                    <strong>{doc.name}</strong>
                  </div>
                  {doc.number && <div className="self-address-text">Ref: {doc.number}</div>}
                  {fileHref && (
                    <a
                      href={fileHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="self-profile-link"
                      style={{ marginTop: '4px', fontSize: '12px' }}
                    >
                      <span>View Attached File</span>
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
                <button
                  type="button"
                  className="self-profile-btn self-profile-btn-danger"
                  style={{ minHeight: '38px', padding: '0 12px' }}
                  onClick={() => setDeleteDocumentKey(doc.clientKey)}
                  aria-label="Remove document"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="self-profile-table-wrap">
          <table className="self-profile-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Document Name</th>
                <th>Number</th>
                <th>File</th>
                <th>Notes</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {formData.documents.map((doc) => {
                const fileHref = doc.file_url
                  ? resolveMediaUrl(doc.file_url)
                  : doc.file_id
                    ? resolveMediaUrl(doc.file_id)
                    : '';
                return (
                  <tr key={doc.clientKey}>
                    <td>
                      <span className="self-address-type-badge">{doc.document_type}</span>
                    </td>
                    <td>{doc.name}</td>
                    <td>{doc.number || '—'}</td>
                    <td>
                      {fileHref ? (
                        <a
                          href={fileHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="self-profile-link"
                        >
                          <span>View File</span>
                          <ExternalLink size={12} />
                        </a>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>{doc.notes || '—'}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="self-profile-btn self-profile-btn-danger"
                        style={{ padding: '6px 10px' }}
                        onClick={() => setDeleteDocumentKey(doc.clientKey)}
                        aria-label="Remove document"
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
