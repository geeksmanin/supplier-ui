import React, { useCallback } from 'react';
import { uploadMediaFile } from '@geeksman/core-ui';

export interface CustomerTicketReferenceItem {
  id: string;
  number: string;
  type: 'order' | 'invoice' | 'enquiry' | 'subscription';
  name?: string;
}

export interface CustomerTicketFormProps {
  selectedReferenceType: 'order' | 'invoice' | 'enquiry' | 'general' | 'subscription' | '';
  setSelectedReferenceType: (val: 'order' | 'invoice' | 'enquiry' | 'general' | 'subscription' | '') => void;
  selectedReferenceID: string;
  setSelectedReferenceID: (val: string) => void;
  subscriptions?: any[];
  selectedSubscriptionID?: string;
  setSelectedSubscriptionID?: (val: string) => void;
  references: CustomerTicketReferenceItem[];
  loadingLines: boolean;
  orderLines: any[];
  selectedProducts: string[];
  setSelectedProducts: (val: string[]) => void;
  subject: string;
  setSubject: (val: string) => void;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  setPriority: (val: 'LOW' | 'MEDIUM' | 'HIGH') => void;
  description: string;
  setDescription: (val: string) => void;
  uploadedImages: string[];
  setUploadedImages: (val: string[]) => void;
  submitting: boolean;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  setShowCreatePanel?: (val: boolean) => void;
  setShowModal?: (val: boolean) => void;
}

export interface CustomerTicketFormViewProps extends CustomerTicketFormProps {
  onProductToggle: (lineId: string) => void;
  onPaste: (e: React.ClipboardEvent<HTMLTextAreaElement>) => void;
  onDragOver: (e: React.DragEvent<HTMLTextAreaElement>) => void;
  onDrop: (e: React.DragEvent<HTMLTextAreaElement>) => void;
  onFormSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

const getExtensionFromMime = (mimeType: string): string => {
  if (!mimeType) return 'bin';
  const subType = mimeType.split('/')[1] || '';
  if (subType.includes('pdf')) return 'pdf';
  if (subType.includes('png')) return 'png';
  if (subType.includes('jpeg') || subType.includes('jpg')) return 'jpg';
  if (subType.includes('webp')) return 'webp';
  if (subType.includes('svg')) return 'svg';
  if (subType.includes('gif')) return 'gif';
  if (subType.includes('word')) return 'docx';
  if (subType.includes('excel') || subType.includes('sheet')) return 'xlsx';
  if (subType.includes('zip')) return 'zip';
  if (subType.includes('text') || subType.includes('plain')) return 'txt';
  return subType.split('+')[0] || 'bin';
};

export const useCustomerTicketForm = (props: CustomerTicketFormProps): CustomerTicketFormViewProps => {
  const {
    selectedProducts,
    setSelectedProducts,
    uploadedImages,
    setUploadedImages,
    handleSubmit,
    setShowCreatePanel,
    setShowModal,
  } = props;

  const onProductToggle = useCallback(
    (lineId: string) => {
      if (selectedProducts.includes(lineId)) {
        setSelectedProducts(selectedProducts.filter((id) => id !== lineId));
      } else {
        setSelectedProducts([...selectedProducts, lineId]);
      }
    },
    [selectedProducts, setSelectedProducts]
  );

  const uploadFiles = useCallback(
    (files: File[]) => {
      const run = async () => {
        try {
          const next = [...uploadedImages];
          let idx = 0;
          for (const file of files) {
            if (next.length >= 5) break;
            let fileToUpload = file;
            if (!file.name || file.name === 'blob' || file.name === 'file' || file.name === 'image.png') {
              const ext = getExtensionFromMime(file.type);
              const prefix = file.type?.startsWith('image/') ? 'pasted-image' : 'pasted-file';
              fileToUpload = new File([file], `${prefix}-${Date.now()}-${idx}.${ext}`, {
                type: file.type || 'application/octet-stream',
              });
            }
            const uploadUrl = await uploadMediaFile(fileToUpload, 'tickets');
            if (uploadUrl) next.push(String(uploadUrl));
            idx++;
          }
          setUploadedImages(next);
        } catch (err) {
          console.error('Failed to upload pasted/dropped file:', err);
        }
      };
      void run();
    },
    [uploadedImages, setUploadedImages]
  );

  const onPaste = useCallback(
    (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
      const clipboardData = e.clipboardData;
      if (!clipboardData) return;

      const filesToUpload: File[] = [];
      if (clipboardData.items && clipboardData.items.length > 0) {
        for (let i = 0; i < clipboardData.items.length; i++) {
          const item = clipboardData.items[i];
          if (item.kind === 'file') {
            const file = item.getAsFile();
            if (file) filesToUpload.push(file);
          }
        }
      }
      if (filesToUpload.length === 0 && clipboardData.files && clipboardData.files.length > 0) {
        for (let i = 0; i < clipboardData.files.length; i++) {
          const file = clipboardData.files[i];
          if (file) filesToUpload.push(file);
        }
      }
      if (filesToUpload.length > 0) {
        e.preventDefault();
        uploadFiles(filesToUpload);
      }
    },
    [uploadFiles]
  );

  const onDragOver = useCallback((e: React.DragEvent<HTMLTextAreaElement>) => {
    e.preventDefault();
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLTextAreaElement>) => {
      e.preventDefault();
      const files = e.dataTransfer?.files;
      if (!files) return;
      const filesToUpload: File[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.type.indexOf('image') !== -1) filesToUpload.push(file);
      }
      if (filesToUpload.length > 0) uploadFiles(filesToUpload);
    },
    [uploadFiles]
  );

  const onClose = useCallback(() => {
    if (setShowCreatePanel) setShowCreatePanel(false);
    if (setShowModal) setShowModal(false);
  }, [setShowCreatePanel, setShowModal]);

  const onFormSubmit = useCallback(
    (e: React.FormEvent) => {
      const run = async () => {
        await handleSubmit(e);
        onClose();
      };
      void run();
    },
    [handleSubmit, onClose]
  );

  return {
    ...props,
    onProductToggle,
    onPaste,
    onDragOver,
    onDrop,
    onFormSubmit,
    onClose,
  };
};
