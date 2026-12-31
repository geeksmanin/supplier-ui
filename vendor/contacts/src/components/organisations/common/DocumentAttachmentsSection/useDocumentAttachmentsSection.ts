import { useRef, useState, useEffect, useCallback } from 'react';
import { uploadMediaFile, resolveMediaUrl, useToast } from '@geeksman/core-ui';
import { usePicklistMaster } from '../../../../hooks/usePicklistMaster';
import {
  DocumentAttachmentsSectionProps,
  OrganisationDocItem,
} from './DocumentAttachmentsSection.types';

export function useDocumentAttachmentsSection({
  documents = [],
  onDocumentsChange,
  documentTypeOptions,
  disabled = false,
  title,
}: DocumentAttachmentsSectionProps) {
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
      setDraftDocType((prev) => prev || documentTypeOptions[0].value);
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
          setDraftDocType((prev) => prev || (opts.length > 0 ? opts[0].value : ''));
        }
      })
      .catch(() => {
        // Ignore picklist load failure; parent may supply options
      });

    return () => {
      isMounted = false;
    };
  }, [documentTypeOptions, fetchPicklist]);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        setDraftDocFile(file);
        setDraftDocName((prev) => prev || file.name);
      }
    },
    []
  );

  const handleAddDocument = useCallback(async () => {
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
      showToast(err?.message || 'Failed to upload file', 'error');
    } finally {
      setUploading(false);
    }
  }, [
    availableDocTypeOptions,
    documents,
    draftDocFile,
    draftDocName,
    draftDocNumber,
    draftDocType,
    onDocumentsChange,
    showToast,
  ]);

  const handleRemoveDocument = useCallback(
    (index: number) => {
      onDocumentsChange(documents.filter((_, i) => i !== index));
    },
    [documents, onDocumentsChange]
  );

  return {
    documents,
    disabled,
    title,
    fileInputRef,
    availableDocTypeOptions,
    draftDocType,
    setDraftDocType,
    draftDocName,
    setDraftDocName,
    draftDocNumber,
    setDraftDocNumber,
    draftDocFile,
    uploading,
    handleFileChange,
    handleAddDocument,
    handleRemoveDocument,
    resolveDocUrl: resolveMediaUrl,
  };
}

export type DocumentAttachmentsSectionViewProps = ReturnType<typeof useDocumentAttachmentsSection>;
