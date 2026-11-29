export interface DuplicateContactItem {
  id: string;
  sheet_name: string;
  field: string;
  value: string;
  first_row_index: number;
  duplicate_row_index: number;
  array_index: number;
}

export interface ImportJobLog {
  id: string;
  job_id: string;
  entity_type: string;
  status: string;
  total_rows?: number;
  imported_rows?: number;
  failed_rows?: number;
  created_at: string;
  error_sheet_link?: string;
  filename?: string;
}

export interface ContactImportErrorsTableProps {
  errors: any[];
  filteredErrors: any[];
  selectedSheetFilter: string;
  setSelectedSheetFilter: (sheet: string) => void;
  errorSearchQuery: string;
  setErrorSearchQuery: (query: string) => void;
  isImportValidating?: boolean;
  onPurgeAllInvalidRows: () => void;
  onRemoveSingleInvalidRow: (err: any) => void;
  onDownloadErrorReport: () => void;
  onDownloadInvalidRowsOnly: () => void;
}

export interface ContactImportDuplicatesTableProps {
  duplicateRecords: DuplicateContactItem[];
  onDeduplicateKeepFirst: () => void;
  onRemoveSingleDuplicateRow: (dup: DuplicateContactItem) => void;
}

export interface ContactImportPreviewTableProps {
  parsedDataSummary: {
    organisations: any[];
    contacts: any[];
    addresses: any[];
  };
  onDownloadCleanedExcel: () => void;
}

export interface ContactImportHistoryTableProps {
  historyJobs: ImportJobLog[];
  loadingHistory: boolean;
  onRefreshHistory: () => void;
  onDownloadErrorSheet?: (job: ImportJobLog) => void;
  onRetryFailed?: (job: ImportJobLog) => void;
}
