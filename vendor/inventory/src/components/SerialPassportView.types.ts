import { SerialListItem, SerialCustodyEvent, SerialPassportData } from '../hooks/useSerialPassport';

export type { SerialListItem, SerialCustodyEvent };
export type SerialPassportResponse = SerialPassportData;

export const SERIAL_STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'AVAILABLE', label: 'Available' },
  { value: 'RESERVED', label: 'Reserved' },
  { value: 'IN_TRANSIT', label: 'In Transit' },
  { value: 'IN_QC', label: 'In QC' },
  { value: 'DEFECTIVE', label: 'Defective' },
  { value: 'SOLD', label: 'Sold' },
  { value: 'SCRAPPED', label: 'Scrapped' },
];

export function getSerialStatusBadgeClass(status: string): string {
  switch (status) {
    case 'AVAILABLE':
      return 'serial-status serial-status--avail';
    case 'RESERVED':
      return 'serial-status serial-status--reserved';
    case 'IN_TRANSIT':
    case 'IN_QC':
      return 'serial-status serial-status--transit';
    case 'DEFECTIVE':
    case 'SCRAPPED':
      return 'serial-status serial-status--defect';
    case 'SOLD':
      return 'serial-status serial-status--sold';
    default:
      return 'serial-status serial-status--default';
  }
}

export interface SerialPassportRenderProps {
  barcode: string;
  setBarcode: (val: string) => void;
  searchVal: string;
  setSearchVal: (val: string) => void;
  statusFilter: string;
  setStatusFilter: (val: string) => void;
  serials: SerialListItem[];
  total: number;
  listLoading: boolean;
  currentPage: number;
  setCurrentPage: (val: number) => void;
  pageSize: number;
  setPageSize: (val: number) => void;
  fetchSerials: () => void;
  onExportAll?: () => Promise<SerialListItem[]>;
  passportLoading: boolean;
  passportData: SerialPassportData | null;
  error: string | null;
  onSearch: (code?: string) => void;
  onResetFilters: () => void;
  onClearSelected: () => void;
}
