import type {
  DocumentSeries,
  DocumentType,
  DocumentTypeMeta,
} from '../../services/documentSeriesService';
import type { SeriesFormState } from '../../hooks/useDocumentSeriesManager';

export interface DocumentSeriesManagerViewProps {
  documentTypes: DocumentTypeMeta[];
  docTypeLabels: Record<string, string>;
  selectedDocType: DocumentType | 'ALL';
  onDocTypeChange: (val: DocumentType | 'ALL') => void;
  branchFilter: string;
  onBranchFilterChange: (val: string) => void;
  branchOptions: { value: string; label: string }[];
  searchTerm: string;
  onSearchChange: (val: string) => void;
  seriesList: DocumentSeries[];
  loading: boolean;
  saving: boolean;
  isModalOpen: boolean;
  editingSeries: DocumentSeries | null;
  formState: SeriesFormState;
  formPreview: string;
  onOpenCreate: () => void;
  onOpenEdit: (item: DocumentSeries) => void;
  onCloseModal: () => void;
  onUpdateField: <K extends keyof SeriesFormState>(field: K, value: SeriesFormState[K]) => void;
  onSave: () => void;
  onSetDefault: (item: DocumentSeries) => void;
  deleteTarget: DocumentSeries | null;
  onRequestDelete: (item: DocumentSeries | null) => void;
  onConfirmDelete: () => void;
  onRefresh: () => void;
}
