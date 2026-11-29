export interface OrganisationDocItem {
  id?: string;
  name: string;
  docType: string;
  fileSize?: string;
  number?: string;
  fileUrl?: string;
  uploadedAt: string;
}

export interface DocumentAttachmentsSectionProps {
  documents: OrganisationDocItem[];
  onDocumentsChange: (docs: OrganisationDocItem[]) => void;
  documentTypeOptions?: { value: string; label: string }[];
  disabled?: boolean;
  title?: string;
}
