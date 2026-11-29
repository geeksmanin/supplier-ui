import React from 'react';
import { FileText, Plus, Trash2, Upload, Loader2, Check } from 'lucide-react';
import { Select, SelectOption } from '@geeksman/core-ui';
import { DocumentItemData } from './CreateOrganisationCard.types';
import { DOCUMENT_TYPE_OPTIONS } from '../hooks/useOrganisationFormCard';

export interface CreateOrgDocumentsSectionProps {
  documents: DocumentItemData[];
  documentTypeOptions?: SelectOption[];
  draftDocType: string;
  setDraftDocType: (v: string) => void;
  draftDocName: string;
  setDraftDocName: (v: string) => void;
  draftDocNumber: string;
  setDraftDocNumber: (v: string) => void;
  draftDocFile: File | null;
  uploadingDoc: boolean;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleAddDocument: () => void;
  handleRemoveDocument: (idx: number) => void;
}

export const CreateOrgDocumentsSection: React.FC<CreateOrgDocumentsSectionProps> = ({
  documents,
  documentTypeOptions,
  draftDocType,
  setDraftDocType,
  draftDocName,
  setDraftDocName,
  draftDocNumber,
  setDraftDocNumber,
  draftDocFile,
  uploadingDoc,
  handleFileChange,
  handleAddDocument,
  handleRemoveDocument,
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  return (
    <div className="business-create-section">
      <div className="business-section-title">
        <FileText size={16} color="var(--primary, #008069)" />
        <span>4. Document Attachments (GST Certificate, PAN Card, COI) ({documents.length})</span>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        id="card-org-doc-input"
        style={{ display: 'none' }}
        onChange={handleFileChange}
        accept=".pdf,.png,.jpg,.jpeg,.docx,.xlsx"
      />

      {/* Inline Entry Bar */}
      <div style={{ background: 'var(--bg-secondary)', padding: 14, borderRadius: 10, border: '1px solid var(--border-color)', marginBottom: 14 }}>
        <div className="business-form-grid-3" style={{ marginBottom: 10 }}>
          <div className="business-field-group">
            <label className="business-field-label">Document Type</label>
            <Select
              options={documentTypeOptions && documentTypeOptions.length > 0 ? documentTypeOptions : DOCUMENT_TYPE_OPTIONS}
              value={draftDocType}
              onChange={(val) => setDraftDocType(Array.isArray(val) ? val[0] : val)}
            />
          </div>

          <div className="business-field-group">
            <label className="business-field-label">File to Upload</label>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="business-field-input"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                cursor: 'pointer',
                background: 'var(--bg-primary)',
                color: draftDocFile ? 'var(--text-primary)' : 'var(--text-secondary)',
                textAlign: 'left',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              <Upload size={14} color="var(--primary)" />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {draftDocFile ? draftDocFile.name : 'Choose File (PDF, PNG, JPG)...'}
              </span>
            </button>
          </div>

          <div className="business-field-group">
            <label className="business-field-label">Document No. / Reference</label>
            <input
              type="text"
              value={draftDocNumber}
              onChange={(e) => setDraftDocNumber(e.target.value)}
              placeholder="e.g. GSTIN / Certificate #"
              className="business-field-input"
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
          <div className="business-field-group" style={{ flex: 1 }}>
            <label className="business-field-label">Custom Display Name (Optional)</label>
            <input
              type="text"
              value={draftDocName}
              onChange={(e) => setDraftDocName(e.target.value)}
              placeholder="e.g. FY 2026 GST Certificate"
              className="business-field-input"
            />
          </div>

          <button
            type="button"
            onClick={handleAddDocument}
            disabled={uploadingDoc}
            className="business-btn-create"
            style={{ padding: '9px 18px', fontSize: 13, height: 40, whiteSpace: 'nowrap' }}
          >
            {uploadingDoc ? (
              <>
                <Loader2 size={14} className="animate-spin" /> Uploading...
              </>
            ) : (
              <>
                <Plus size={14} /> Attach Document
              </>
            )}
          </button>
        </div>
      </div>

      {/* Uploaded Documents Table */}
      {documents.length > 0 && (
        <div style={{ overflowX: 'auto', border: '1px solid var(--border-color)', borderRadius: 8 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '8px 12px', fontWeight: 600 }}>Type</th>
                <th style={{ padding: '8px 12px', fontWeight: 600 }}>File Name / Display Name</th>
                <th style={{ padding: '8px 12px', fontWeight: 600 }}>Reference #</th>
                <th style={{ padding: '8px 12px', fontWeight: 600 }}>Size</th>
                <th style={{ padding: '8px 12px', fontWeight: 600 }}>Uploaded</th>
                <th style={{ padding: '8px 12px', fontWeight: 600, textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((doc, idx) => (
                <tr key={doc.id || idx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '8px 12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                    <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 4, background: 'var(--bg-secondary)', fontSize: 11, color: 'var(--text-secondary)' }}>
                      {doc.docType}
                    </span>
                  </td>
                  <td style={{ padding: '8px 12px', color: 'var(--text-primary)', fontWeight: 500 }}>
                    {doc.name}
                  </td>
                  <td style={{ padding: '8px 12px', color: 'var(--text-secondary)' }}>
                    {doc.number || '—'}
                  </td>
                  <td style={{ padding: '8px 12px', color: 'var(--text-secondary)' }}>
                    {doc.fileSize || 'N/A'}
                  </td>
                  <td style={{ padding: '8px 12px', color: 'var(--text-secondary)' }}>
                    {doc.uploadedAt}
                  </td>
                  <td style={{ padding: '8px 12px', textAlign: 'right' }}>
                    <button
                      type="button"
                      onClick={() => handleRemoveDocument(idx)}
                      title="Remove document"
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', padding: 4 }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
