import { ImportJobLog } from './OrganisationImportHistoryTable';
import { DuplicateRecordItem } from './OrganisationImportPage';

export interface OrganisationImportPageProps {
  onGoBack: () => void;
  onClose?: () => void;
  importFile: File | null;
  setImportFile: (file: File | null) => void;
  isImportValidating: boolean;
  importResponse: any | null;
  importErrorMsg: string;
  activeStep: 1 | 2 | 3;
  setActiveStep: (step: 1 | 2 | 3) => void;
  selectedSheetFilter: string;
  setSelectedSheetFilter: (sheet: string) => void;
  errorSearchQuery: string;
  setErrorSearchQuery: (query: string) => void;
  activeTab: 'errors' | 'duplicates' | 'preview' | 'history';
  setActiveTab: (tab: 'errors' | 'duplicates' | 'preview' | 'history') => void;
  parsedDataSummary: { organisations: any[]; contacts: any[]; addresses: any[] };
  duplicateRecords: DuplicateRecordItem[];
  filteredErrors: any[];
  historyJobs: ImportJobLog[];
  loadingHistory: boolean;
  onRefreshHistory: () => void;
  onDownloadErrorSheet?: (job: ImportJobLog) => void;
  importStrategy: 'PARTIAL' | 'ALL_OR_NOTHING';
  setImportStrategy: (s: 'PARTIAL' | 'ALL_OR_NOTHING') => void;
  importProgress: {
    processed: number;
    total: number;
    status: string;
    errors_count: number;
    error_sheet_link: string;
  };
  handleFileChange: (file: File | null) => void;
  handleValidateImport: () => void;
  handleCommitImport: () => void;
  handlePurgeAllInvalidRows: () => void;
  handleRemoveSingleInvalidRow: (err: any) => void;
  handleDeduplicateKeepFirst: () => void;
  handleRemoveSingleDuplicateRow: (dup: DuplicateRecordItem) => void;
  handleDownloadSampleTemplate: () => void;
  handleDownloadErrorReport: () => void;
  handleDownloadCleanedExcel: () => void;
  handleDownloadInvalidRowsOnly: () => void;
  handleReset: () => void;
}

export type OrganisationImportPageDesktopProps = OrganisationImportPageProps;
export type OrganisationImportPageMobileProps = OrganisationImportPageProps;
