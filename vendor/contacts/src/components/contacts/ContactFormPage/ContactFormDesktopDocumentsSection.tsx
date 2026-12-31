import React from 'react';
import { Trash2 } from 'lucide-react';
import { Button, Select } from '@geeksman/core-ui';
import { contactFormStyles } from './ContactForm.styles';

interface ContactFormDesktopDocumentsSectionProps {
  formData: any;
  isView: boolean;
  documentTypeOptions: Array<{ value: string; label: string }>;
  draftDocType: string;
  setDraftDocType: (v: string) => void;
  draftDocFile: File | null;
  draftDocName: string;
  setDraftDocName: (v: string) => void;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleAddDocument: () => void;
  handleRemoveDocument: (idx: number) => void;
  showAddDocTypeModal: boolean;
  setShowAddDocTypeModal: (v: boolean) => void;
  newDocTypeName: string;
  setNewDocTypeName: (v: string) => void;
  addingDocType: boolean;
  handleCreateDocType: () => void;
}

export const ContactFormDesktopDocumentsSection: React.FC<ContactFormDesktopDocumentsSectionProps> = ({
  formData,
  isView,
  documentTypeOptions,
  draftDocType,
  setDraftDocType,
  draftDocFile,
  draftDocName,
  setDraftDocName,
  handleFileChange,
  handleAddDocument,
  handleRemoveDocument,
  showAddDocTypeModal,
  setShowAddDocTypeModal,
  newDocTypeName,
  setNewDocTypeName,
  addingDocType,
  handleCreateDocType,
}) => {
  const { inputStyle, sectionDiv: sectionDivStyle, sectionTitle: sectionTitleStyle, inlineBox: inlineBoxStyle } = contactFormStyles;

  return (
    <>
      <div style={sectionDivStyle}>
        <h3 style={sectionTitleStyle}>Document Attachments (ID Proof, GST Certificate, PAN Card)</h3>
        <div style={inlineBoxStyle}>
          {/* Always-visible draft entry bar */}
          <div style={contactFormStyles.entryBar}>
            <div style={contactFormStyles.docTypeWrap}>
              <Select
                placeholder="Document Type"
                options={[
                  ...(documentTypeOptions || []),
                  { value: '__ADD_NEW_DOC_TYPE__', label: '➕ Add New Document Type...' }
                ]}
                value={draftDocType}
                onChange={val => {
                  const selected = Array.isArray(val) ? val[0] : val;
                  if (selected === '__ADD_NEW_DOC_TYPE__') {
                    setShowAddDocTypeModal(true);
                  } else {
                    setDraftDocType(selected);
                  }
                }}
              />
            </div>
            <input
              type="file"
              id="contact-doc-file-input"
              style={{ display: 'none' }}
              onChange={handleFileChange}
              accept=".pdf,.png,.jpg,.jpeg,.docx,.xlsx"
            />
            <button
              type="button"
              onClick={() => document.getElementById('contact-doc-file-input')?.click()}
              style={contactFormStyles.fileUploadBtn}
            >
              📁 {draftDocFile ? draftDocFile.name : 'Choose File to Upload...'}
            </button>
            <input
              type="text"
              value={draftDocName}
              onChange={e => setDraftDocName(e.target.value)}
              placeholder="Custom Display Name (Optional)"
              style={contactFormStyles.docNameInput}
            />
            <button
              type="button"
              onClick={handleAddDocument}
              style={contactFormStyles.primaryBtnAdd}
            >
              + Attach Document
            </button>
          </div>

          {/* Document list table */}
          {(formData.documents || []).length > 0 && (
            <table style={contactFormStyles.table}>
              <thead>
                <tr style={contactFormStyles.tableHeaderRow}>
                  <th style={contactFormStyles.th}>Type</th>
                  <th style={contactFormStyles.th}>File Name</th>
                  <th style={contactFormStyles.th}>File Size</th>
                  <th style={contactFormStyles.th}>Date</th>
                  {!isView && <th style={contactFormStyles.thRight}>Action</th>}
                </tr>
              </thead>
              <tbody>
                {(formData.documents || []).map((doc: any, idx: number) => (
                  <tr key={doc.id || idx} style={contactFormStyles.tr}>
                    <td style={contactFormStyles.tdBold}>{doc.docType || doc.document_type}</td>
                    <td style={contactFormStyles.td}>{doc.name}</td>
                    <td style={contactFormStyles.td}>
                      <span style={contactFormStyles.badgeTag}>
                        {doc.fileSize || 'N/A'}
                      </span>
                    </td>
                    <td style={contactFormStyles.td}>{doc.uploadedAt || '—'}</td>
                    {!isView && (
                      <td style={contactFormStyles.tdRight}>
                        <button type="button" onClick={() => handleRemoveDocument(idx)} style={contactFormStyles.trashBtn}>
                          <Trash2 size={16} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Inline Add Document Type Modal */}
      {showAddDocTypeModal && (
        <div style={contactFormStyles.modalOverlay}>
          <div style={contactFormStyles.modalBox}>
            <h3 style={contactFormStyles.modalTitle}>Add New Document Type</h3>
            <input
              type="text"
              autoFocus
              value={newDocTypeName}
              onChange={e => setNewDocTypeName(e.target.value)}
              placeholder="e.g. Employment Contract"
              style={{ ...inputStyle, marginBottom: '1rem' }}
              onKeyDown={e => { if (e.key === 'Enter') handleCreateDocType(); if (e.key === 'Escape') setShowAddDocTypeModal(false); }}
            />
            <div style={contactFormStyles.modalFooter}>
              <Button variant="secondary" onClick={() => setShowAddDocTypeModal(false)} type="button">Cancel</Button>
              <Button variant="primary" onClick={handleCreateDocType} disabled={addingDocType} type="button">
                {addingDocType ? 'Creating...' : 'Create'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
