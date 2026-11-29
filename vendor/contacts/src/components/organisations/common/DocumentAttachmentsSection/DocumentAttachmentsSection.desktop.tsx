import React, { useRef, useState, useEffect } from 'react';
import { FileText, Trash2, ExternalLink, Loader2, Upload } from 'lucide-react';
import { Select, uploadMediaFile, resolveMediaUrl, useToast } from '@geeksman/core-ui';
import { usePicklistMaster } from '../../../../hooks/usePicklistMaster';
import {
  DocumentAttachmentsSectionProps,
  OrganisationDocItem,
} from './DocumentAttachmentsSection.types';
import { orgFormStyles } from '../../OrganisationForm.styles';

export const DocumentAttachmentsSectionDesktop: React.FC<DocumentAttachmentsSectionProps> = ({
  documents = [],
  onDocumentsChange,
  documentTypeOptions,
  disabled = false,
  title = 'Document Attachments (GST Certificate, PAN Card, COI, etc.)',
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();
  const { fetchPicklist } = usePicklistMaster();

  const [availableDocTypeOptions, setAvailableDocTypeOptions] = useState<{ value: string; label: string }[]>(
    documentTypeOptions || []
  );
  const [draftDocType, setDraftDocType] = useState('');
  const [draftDocName, setDraftDocName] = useState('');
  const [draftDocNumber, setDraftDocNumber] = useState('');
  const [draftDocFile, setDraftDocFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Dynamic Picklist Resolution: Fetch from /contacts/document-types if not provided by parent
  useEffect(() => {
    if (documentTypeOptions && documentTypeOptions.length > 0) {
      setAvailableDocTypeOptions(documentTypeOptions);
      if (!draftDocType) {
        setDraftDocType(documentTypeOptions[0].value);
      }
      return;
    }

    let isMounted = true;
    fetchPicklist('document-types')
      .then((res: any) => {
        if (!isMounted) return;
        const list = Array.isArray(res) ? res : res?.data || [];
        if (list.length > 0) {
          const opts = list.map((d: any) => ({
            value: d.name || d.title || d.type || d.value,
            label: d.name || d.title || d.type || d.label,
          }));
          setAvailableDocTypeOptions(opts);
          if (!draftDocType && opts.length > 0) {
            setDraftDocType(opts[0].value);
          }
        }
      })
      .catch((err) => {
        console.error('Failed to load document-types picklist:', err);
      });

    return () => {
      isMounted = false;
    };
  }, [documentTypeOptions, fetchPicklist]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setDraftDocFile(file);
      if (!draftDocName) {
        setDraftDocName(file.name);
      }
    }
  };

  const handleAddDocument = async () => {
    if (!draftDocFile) {
      showToast('Please select a file to upload', 'error');
      return;
    }

    setUploading(true);
    try {
      const uploadedUrl = await uploadMediaFile(draftDocFile, 'organisations');
      const sizeStr =
        draftDocFile.size > 1024 * 1024
          ? (draftDocFile.size / (1024 * 1024)).toFixed(2) + ' MB'
          : (draftDocFile.size / 1024).toFixed(1) + ' KB';

      const resolvedType =
        draftDocType || (availableDocTypeOptions.length > 0 ? availableDocTypeOptions[0].value : 'Document');

      const newDoc: OrganisationDocItem = {
        id: String(Date.now()),
        docType: resolvedType,
        name: draftDocName.trim() || draftDocFile.name,
        number: draftDocNumber.trim() || undefined,
        fileSize: sizeStr,
        fileUrl: uploadedUrl || '',
        uploadedAt: new Date().toLocaleDateString('en-GB'),
      };

      onDocumentsChange([...documents, newDoc]);
      setDraftDocFile(null);
      setDraftDocName('');
      setDraftDocNumber('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      showToast('Document uploaded and added', 'success');
    } catch (err: any) {
      console.error('Failed to upload document:', err);
      showToast(err.message || 'Failed to upload file', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveDocument = (index: number) => {
    onDocumentsChange(documents.filter((_, i) => i !== index));
  };

  return (
    <div style={{ marginBottom: 20 }}>
      <div style={orgFormStyles.sectionTitleWrap}>
        <FileText size={18} color="#2563EB" />
        <span style={orgFormStyles.sectionTitle}>{title}</span>
      </div>

      {/* Upload Draft Control Card */}
      <div
        style={{
          backgroundColor: '#F8FAFC',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          padding: '16px',
          marginBottom: 16,
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '12px',
            alignItems: 'flex-end',
          }}
        >
          {/* Document Type Dropdown (Live Picklist) */}
          <div>
            <label style={orgFormStyles.labelStyle}>Document Type</label>
            <Select
              value={draftDocType}
              onChange={(val) => setDraftDocType(Array.isArray(val) ? val[0] : (val as string))}
              options={availableDocTypeOptions}
              disabled={disabled || uploading}
              placeholder="Select document type..."
              style={orgFormStyles.selectStyle}
            />
          </div>

          {/* Document Name / Title */}
          <div>
            <label style={orgFormStyles.labelStyle}>Document Title / Label</label>
            <input
              type="text"
              value={draftDocName}
              onChange={(e) => setDraftDocName(e.target.value)}
              placeholder="e.g. GST Registration Certificate"
              disabled={disabled || uploading}
              style={orgFormStyles.inputStyle}
            />
          </div>

          {/* Document / Registration Number */}
          <div>
            <label style={orgFormStyles.labelStyle}>Doc / License Number (Optional)</label>
            <input
              type="text"
              value={draftDocNumber}
              onChange={(e) => setDraftDocNumber(e.target.value)}
              placeholder="e.g. 27AAAAA0000A1Z5"
              disabled={disabled || uploading}
              style={orgFormStyles.inputStyle}
            />
          </div>

          {/* File Selector & Add Button */}
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileChange}
              disabled={disabled || uploading}
              style={{ display: 'none' }}
              id="org-doc-file-input"
            />
            <label
              htmlFor="org-doc-file-input"
              style={{
                ...orgFormStyles.inputStyle,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                cursor: disabled || uploading ? 'not-allowed' : 'pointer',
                backgroundColor: '#FFFFFF',
                color: '#374151',
                fontWeight: 500,
                fontSize: '13px',
                textOverflow: 'ellipsis',
                overflow: 'hidden',
                whiteSpace: 'nowrap',
                flex: 1,
              }}
            >
              <Upload size={14} color="#6B7280" />
              {draftDocFile ? draftDocFile.name : 'Choose File...'}
            </label>

            <button
              type="button"
              onClick={handleAddDocument}
              disabled={disabled || uploading || !draftDocFile}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '10px 16px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: disabled || !draftDocFile ? '#94A3B8' : '#2563EB',
                color: '#FFFFFF',
                fontWeight: 600,
                fontSize: '13px',
                cursor: disabled || !draftDocFile || uploading ? 'not-allowed' : 'pointer',
                whiteSpace: 'nowrap',
                height: '42px',
              }}
            >
              {uploading ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Uploading...
                </>
              ) : (
                'Attach'
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Attached Documents Table */}
      {documents.length > 0 ? (
        <div
          style={{
            border: '1px solid #E2E8F0',
            borderRadius: 10,
            overflow: 'hidden',
            backgroundColor: '#FFFFFF',
          }}
        >
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', textAlign: 'left' }}>
                <th style={{ padding: '10px 14px', color: '#64748B', fontWeight: 600 }}>Type</th>
                <th style={{ padding: '10px 14px', color: '#64748B', fontWeight: 600 }}>Name</th>
                <th style={{ padding: '10px 14px', color: '#64748B', fontWeight: 600 }}>Doc Number</th>
                <th style={{ padding: '10px 14px', color: '#64748B', fontWeight: 600 }}>Size</th>
                <th style={{ padding: '10px 14px', color: '#64748B', fontWeight: 600 }}>Uploaded</th>
                <th style={{ padding: '10px 14px', color: '#64748B', fontWeight: 600, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((doc, idx) => (
                <tr
                  key={doc.id || idx}
                  style={{
                    borderBottom: idx === documents.length - 1 ? 'none' : '1px solid #F1F5F9',
                  }}
                >
                  <td style={{ padding: '10px 14px', fontWeight: 600, color: '#1E293B' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '2px 8px',
                        borderRadius: 6,
                        backgroundColor: '#EFF6FF',
                        color: '#1D4ED8',
                        fontSize: '12px',
                      }}
                    >
                      {doc.docType}
                    </span>
                  </td>
                  <td style={{ padding: '10px 14px', color: '#334155' }}>{doc.name}</td>
                  <td style={{ padding: '10px 14px', color: '#64748B', fontFamily: 'monospace' }}>
                    {doc.number || '—'}
                  </td>
                  <td style={{ padding: '10px 14px', color: '#64748B' }}>{doc.fileSize || '—'}</td>
                  <td style={{ padding: '10px 14px', color: '#64748B' }}>{doc.uploadedAt}</td>
                  <td style={{ padding: '10px 14px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '8px', alignItems: 'center' }}>
                      {doc.fileUrl && (
                        <a
                          href={resolveMediaUrl(doc.fileUrl)}
                          target="_blank"
                          rel="noreferrer"
                          style={{
                            padding: '4px',
                            color: '#2563EB',
                            display: 'inline-flex',
                            alignItems: 'center',
                          }}
                          title="View Document"
                        >
                          <ExternalLink size={15} />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveDocument(idx)}
                        disabled={disabled}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: '4px',
                          color: '#EF4444',
                          cursor: disabled ? 'not-allowed' : 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                        }}
                        title="Remove Document"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          style={{
            border: '1px dashed #CBD5E1',
            borderRadius: 10,
            padding: '20px',
            textAlign: 'center',
            color: '#64748B',
            fontSize: '13px',
            backgroundColor: '#F8FAFC',
          }}
        >
          No documents attached yet. Attach your GST Certificate, PAN Card, COI, or licenses above.
        </div>
      )}
    </div>
  );
};
