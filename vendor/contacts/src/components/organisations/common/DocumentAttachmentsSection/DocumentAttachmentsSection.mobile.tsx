import React, { useRef, useState, useEffect } from 'react';
import { FileText, Trash2, ExternalLink, Loader2, Upload, Plus } from 'lucide-react';
import { Select, uploadMediaFile, resolveMediaUrl, useToast } from '@geeksman/core-ui';
import { usePicklistMaster } from '../../../../hooks/usePicklistMaster';
import {
  DocumentAttachmentsSectionProps,
  OrganisationDocItem,
} from './DocumentAttachmentsSection.types';
import { orgFormStyles } from '../../OrganisationForm.styles';

export const DocumentAttachmentsSectionMobile: React.FC<DocumentAttachmentsSectionProps> = ({
  documents = [],
  onDocumentsChange,
  documentTypeOptions,
  disabled = false,
  title = 'Document Attachments',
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

      {/* Mobile Upload Box */}
      <div
        style={{
          backgroundColor: '#F8FAFC',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          padding: '14px',
          marginBottom: 14,
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        <div>
          <label style={orgFormStyles.labelStyle}>Document Type</label>
          <Select
            value={draftDocType}
            onChange={(val) => setDraftDocType(Array.isArray(val) ? val[0] : (val as string))}
            options={availableDocTypeOptions}
            disabled={disabled || uploading}
            placeholder="Select type..."
          />
        </div>

        <div>
          <label style={orgFormStyles.labelStyle}>Document Title</label>
          <input
            type="text"
            value={draftDocName}
            onChange={(e) => setDraftDocName(e.target.value)}
            placeholder="e.g. GST Certificate"
            disabled={disabled || uploading}
            style={orgFormStyles.inputStyle}
          />
        </div>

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

        <div>
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileChange}
            disabled={disabled || uploading}
            style={{ display: 'none' }}
            id="org-doc-file-input-mobile"
          />
          <label
            htmlFor="org-doc-file-input-mobile"
            style={{
              ...orgFormStyles.inputStyle,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: disabled || uploading ? 'not-allowed' : 'pointer',
              backgroundColor: '#FFFFFF',
              color: '#374151',
              fontWeight: 500,
              fontSize: '13px',
              marginBottom: '8px',
            }}
          >
            <Upload size={14} color="#6B7280" />
            {draftDocFile ? draftDocFile.name : 'Choose File to Upload...'}
          </label>

          <button
            type="button"
            onClick={handleAddDocument}
            disabled={disabled || uploading || !draftDocFile}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '12px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: disabled || !draftDocFile ? '#94A3B8' : '#2563EB',
              color: '#FFFFFF',
              fontWeight: 600,
              fontSize: '14px',
              cursor: disabled || !draftDocFile || uploading ? 'not-allowed' : 'pointer',
            }}
          >
            {uploading ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Uploading...
              </>
            ) : (
              <>
                <Plus size={16} /> Attach Document
              </>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Attached Cards List */}
      {documents.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {documents.map((doc, idx) => (
            <div
              key={doc.id || idx}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: 10,
                padding: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '1px 6px',
                      borderRadius: 4,
                      backgroundColor: '#EFF6FF',
                      color: '#1D4ED8',
                      fontSize: '11px',
                      fontWeight: 600,
                    }}
                  >
                    {doc.docType}
                  </span>
                  <span
                    style={{
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#1E293B',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {doc.name}
                  </span>
                </div>
                <div style={{ fontSize: '11px', color: '#64748B' }}>
                  {doc.number ? `No: ${doc.number} • ` : ''}
                  {doc.fileSize || ''} {doc.uploadedAt ? `• ${doc.uploadedAt}` : ''}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                {doc.fileUrl && (
                  <a
                    href={resolveMediaUrl(doc.fileUrl)}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      padding: '6px',
                      color: '#2563EB',
                      display: 'inline-flex',
                      alignItems: 'center',
                    }}
                  >
                    <ExternalLink size={16} />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => handleRemoveDocument(idx)}
                  disabled={disabled}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: '6px',
                    color: '#EF4444',
                    cursor: disabled ? 'not-allowed' : 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          style={{
            border: '1px dashed #CBD5E1',
            borderRadius: 10,
            padding: '16px',
            textAlign: 'center',
            color: '#64748B',
            fontSize: '12px',
            backgroundColor: '#F8FAFC',
          }}
        >
          No documents attached yet.
        </div>
      )}
    </div>
  );
};
