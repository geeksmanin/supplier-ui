import React, { useRef, useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import { MoreVerticalIcon, DownloadIcon, SearchIcon, WrongIcon, FilterIcon, RefreshIcon, ArrowLeftIcon, DeleteIcon } from '../icons';
import { Loader } from './Loader';
import { saveDesktopExportFile } from '../utils/desktopExport';
import { isDesktopEnvironment } from '../utils/downloader';
import { subscribeExportProgress, type ExportProgress } from '../utils/paginationExport';
import { useShortcutAction, useShortcutScope } from '../shortcuts';

interface DebouncedFilterInputProps {
  value: string;
  placeholder: string;
  onChange: (val: string) => void;
}

const DebouncedFilterInput: React.FC<DebouncedFilterInputProps> = ({ value, placeholder, onChange }) => {
  const [localVal, setLocalVal] = useState(value || '');
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    setLocalVal(value || '');
  }, [value]);

  useEffect(() => {
    if (localVal === (value || '')) return;
    const handler = setTimeout(() => {
      onChangeRef.current(localVal);
    }, 500);
    return () => clearTimeout(handler);
  }, [localVal, value]);

  return (
    <input
      type="text"
      placeholder={placeholder}
      value={localVal}
      onChange={(e) => setLocalVal(e.target.value)}
      style={{
        width: '100%',
        padding: '6px 10px 6px 24px',
        fontSize: '0.75rem',
        border: '1px solid #d1d5db',
        borderRadius: '6px',
        outline: 'none',
        backgroundColor: '#ffffff',
        boxSizing: 'border-box',
        color: '#374151',
        fontWeight: 'normal',
        transition: 'border-color 0.15s ease'
      }}
    />
  );
};

export interface Column<T = any> {
  key: string;
  label: string;
  width?: string;
  sortable?: boolean;
  textTransformNone?: boolean;
  align?: 'left' | 'center' | 'right';
  render?: (val: any, row: T, idx: number) => React.ReactNode;
  filterType?: 'text' | 'select' | 'date' | 'none';
  filterOptions?: (string | { label: string; value: string })[];
  filterPlaceholder?: string;
  filterRender?: (columnFilters: Record<string, string>, setColumnFilters: (filters: Record<string, string>) => void) => React.ReactNode;
}

interface DataTableProps<T = any> {
  columns: Column<T>[];
  data: T[];
  searchVal?: string;
  setSearchVal?: (val: string) => void;
  hideSearch?: boolean;
  searchPlaceholder?: string;
  searchShortcutLabel?: string;
  pageSize?: number;
  setPageSize?: (size: number) => void;
  pageSizeOptions?: number[];
  currentPage?: number;
  setCurrentPage?: (page: number) => void;
  totalItems?: number;
  onRefresh?: () => void;
  actionButton?: React.ReactNode;
  filterDropdowns?: React.ReactNode;
  loading?: boolean;

  // Lifting states for backend-powered filtering
  columnFilters?: Record<string, string>;
  setColumnFilters?: (filters: Record<string, string>) => void;
  sortConfig?: { key: string; direction: 'asc' | 'desc' } | null;
  setSortConfig?: (sort: { key: string; direction: 'asc' | 'desc' } | null) => void;
  onRowClick?: (row: T) => void;
  onResetAll?: () => void;
  hideSerialNumberColumn?: boolean;
  hideAutoActionColumn?: boolean;
  hideFilterRow?: boolean;
  hideTableHeader?: boolean;
  hideItemCountMetadata?: boolean;
  infiniteScroll?: boolean;
  onLoadMore?: () => void;
  hasMore?: boolean;
  hidePagination?: boolean;
  onExportAll?: () => Promise<any[]> | any[];
  subToolbar?: React.ReactNode;
  seamless?: boolean;
  selectedRowId?: any;

  // Row selection (opt-in)
  selectable?: boolean;
  selectedIds?: Set<any>;
  onSelectChange?: (ids: Set<any>) => void;
  rowId?: (row: T) => any;
  onBulkDelete?: (ids: Set<any>) => void;
}

export const DataTable: React.FC<DataTableProps> = ({
  columns,
  data,
  searchVal = '',
  setSearchVal = (_val: string) => {},
  hideSearch = false,
  searchPlaceholder = "Search...",
  searchShortcutLabel,
  pageSize,
  setPageSize,
  pageSizeOptions = [10, 20, 50, 100],
  currentPage,
  setCurrentPage,
  totalItems,
  onRefresh,
  actionButton,
  filterDropdowns,
  loading = false,
  columnFilters: propColumnFilters,
  setColumnFilters: propSetColumnFilters,
  sortConfig: propSortConfig,
  setSortConfig: propSetSortConfig,
  onRowClick,
  onResetAll,
  hideSerialNumberColumn = false,
  hideAutoActionColumn = false,
  hideFilterRow = false,
  hideTableHeader = false,
  hideItemCountMetadata = false,
  infiniteScroll = false,
  onLoadMore,
  hasMore = false,
  hidePagination = false,
  onExportAll,
  subToolbar,
  seamless = false,
  selectedRowId,
  selectable = false,
  selectedIds: controlledSelectedIds,
  onSelectChange,
  rowId = (row: any) => row.id,
  onBulkDelete,
}) => {
  const localSearchInputRef = useRef<HTMLInputElement>(null);
  const [detectedShortcut, setDetectedShortcut] = useState('⌘/');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Internal selection state (used when uncontrolled)
  const [internalSelectedIds, setInternalSelectedIds] = useState<Set<any>>(new Set());
  const selectedIds = controlledSelectedIds !== undefined ? controlledSelectedIds : internalSelectedIds;
  const setSelectedIds = (next: Set<any>) => {
    if (onSelectChange) onSelectChange(next);
    else setInternalSelectedIds(next);
  };
  const handleToggleRow = (id: any, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelectedIds(next);
  };

  const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
  const [exportScopeStep, setExportScopeStep] = useState<'menu' | 'current' | 'all'>('menu');
  const exportDropdownRef = useRef<HTMLDivElement>(null);

  useShortcutScope('dropdown:datatable-export', exportDropdownOpen);
  useShortcutAction('dropdown.datatable_export.close', () => {
    setExportDropdownOpen(false);
    setExportScopeStep('menu');
  }, {
    scope: 'dropdown:datatable-export',
    defaultShortcut: 'escape',
    label: 'Close Export Menu',
    allowInInput: true,
    enabled: exportDropdownOpen,
  });

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (exportDropdownOpen && exportDropdownRef.current && !exportDropdownRef.current.contains(e.target as Node)) {
        setExportDropdownOpen(false);
        setExportScopeStep('menu');
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [exportDropdownOpen]);

  const [openSelectCol, setOpenSelectCol] = useState<string | null>(null);

  const [exportingAll, setExportingAll] = useState(false);
  const [exportProgress, setExportProgress] = useState<ExportProgress | null>(null);

  const exportDataList = async (exportData: any[], format: 'xlsx' | 'csv' | 'json' = 'xlsx') => {
    try {
      const exportCols = columns.filter(col => col.key !== 'action' && col.key !== 'actions' && col.key !== 'index');
      const headers = exportCols.map(col => col.label);
      const rows = exportData.map((row, rowIdx) => {
        const rowData: Record<string, any> = {};
        exportCols.forEach(col => {
          let val = (row as any)[col.key];
          if (col.render) {
            const rendered = col.render(val, row, rowIdx);
            if (typeof rendered === 'string' || typeof rendered === 'number') {
              val = rendered;
            } else if (React.isValidElement(rendered)) {
              const extractText = (el: any): string => {
                if (!el) return '';
                if (typeof el === 'string' || typeof el === 'number') return String(el);
                if (Array.isArray(el)) return el.map(extractText).join(' ');
                if (el.props && el.props.children) {
                  return extractText(el.props.children);
                }
                return '';
              };
              val = extractText(rendered);
            }
          }
          rowData[col.label] = val === undefined || val === null ? '' : val;
        });
        return rowData;
      });

      const dateStamp = new Date().toISOString().slice(0, 10);
      const rand = Math.floor(1000 + Math.random() * 9000);
      const baseName = `DataTable_Export_${dateStamp}_${rand}`;

      if (format === 'json') {
        const jsonStr = JSON.stringify(rows, null, 2);
        const filename = `${baseName}.json`;
        if (!isDesktopEnvironment()) {
          const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          a.click();
          URL.revokeObjectURL(url);
          return;
        }
        const worksheet = XLSX.utils.json_to_sheet(rows, { header: headers });
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Exported Data');
        await saveDesktopExportFile(workbook, filename, jsonStr, false);
        return;
      }

      const worksheet = XLSX.utils.json_to_sheet(rows, { header: headers });
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Exported Data');

      if (format === 'csv') {
        const csvStr = XLSX.utils.sheet_to_csv(worksheet);
        const filename = `${baseName}.csv`;
        if (!isDesktopEnvironment()) {
          const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          a.click();
          URL.revokeObjectURL(url);
          return;
        }
        await saveDesktopExportFile(workbook, filename, csvStr, false);
        return;
      }

      const b64 = XLSX.write(workbook, { bookType: 'xlsx', type: 'base64' });
      const filename = `${baseName}.xlsx`;

      if (!isDesktopEnvironment()) {
        XLSX.writeFile(workbook, filename);
        return;
      }

      await saveDesktopExportFile(workbook, filename, b64, true);
    } catch (err: any) {
      console.error('Failed to export:', err);
    }
  };

  const handleClientExport = (format: 'xlsx' | 'csv' | 'json' = 'xlsx') => {
    exportDataList(displayData, format);
  };

  const handleExportAll = async (format: 'xlsx' | 'csv' | 'json' = 'xlsx') => {
    if (!onExportAll) return;
    setExportingAll(true);
    setExportProgress(null);
    const unsubscribe = subscribeExportProgress((progress) => {
      setExportProgress(progress);
    });
    try {
      const allData = await onExportAll();
      await exportDataList(allData, format);
    } catch (err: any) {
      console.error('Failed to fetch all data for export:', err);
    } finally {
      unsubscribe();
      setExportProgress(null);
      setExportingAll(false);
    }
  };

  const handleExportAllPages = (format: 'xlsx' | 'csv' | 'json' = 'xlsx') => {
    if (onExportAll) {
      handleExportAll(format);
    } else if (!isServerPaged) {
      exportDataList(sortedData, format);
    }
  };
  const [selectQuery, setSelectQuery] = useState('');

  const [internalPage, setInternalPage] = useState<number>(currentPage || 1);
  const [internalPageSize, setInternalPageSize] = useState<number>(pageSize && pageSize > 0 ? pageSize : 10);

  useEffect(() => {
    if (currentPage !== undefined) {
      setInternalPage(currentPage);
    }
  }, [currentPage]);

  useEffect(() => {
    if (pageSize && pageSize > 0) {
      setInternalPageSize(pageSize);
    }
  }, [pageSize]);

  const effectivePage = (currentPage !== undefined && currentPage > 0) ? currentPage : internalPage;
  const effectivePageSize = (pageSize !== undefined && pageSize > 0) ? pageSize : internalPageSize;

  const [localSearchVal, setLocalSearchVal] = useState(searchVal || '');
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const setSearchValRef = useRef(setSearchVal);
  const setCurrentPageRef = useRef(setCurrentPage);
  const searchValRef = useRef(searchVal || '');
  const prevSearchValRef = useRef(searchVal);

  useEffect(() => {
    setSearchValRef.current = setSearchVal;
  }, [setSearchVal]);

  useEffect(() => {
    setCurrentPageRef.current = setCurrentPage;
  }, [setCurrentPage]);

  // Keep local search input in sync if cleared or changed from outside
  useEffect(() => {
    if (searchVal !== prevSearchValRef.current) {
      setLocalSearchVal(searchVal || '');
      searchValRef.current = searchVal || '';
      prevSearchValRef.current = searchVal;
    }
  }, [searchVal]);

  const commitSearch = (val: string) => {
    if (val === (searchValRef.current || '')) return;
    searchValRef.current = val;
    setSearchValRef.current?.(val);
    if (setCurrentPageRef.current) {
      setCurrentPageRef.current(1);
    } else {
      setInternalPage(1);
    }
  };

  // Debounce effect to update parent search state after user stops typing
  useEffect(() => {
    if (localSearchVal === (searchVal || '')) return;
    const handler = setTimeout(() => {
      commitSearch(localSearchVal);
    }, 500);
    return () => clearTimeout(handler);
  }, [localSearchVal, searchVal]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (dropdownRef.current && !dropdownRef.current.contains(target)) {
        setDropdownOpen(false);
      }
      if (!target.closest('.select-dropdown-container')) {
        setOpenSelectCol(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Detect OS for shortcut label
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const ua = window.navigator.userAgent || '';
      const platform = (window.navigator as any).platform || '';
      const userAgentDataPlatform = (window.navigator as any).userAgentData?.platform || '';
      const isMac = /Mac|iPod|iPhone|iPad/i.test(ua) ||
        /Mac|iPod|iPhone|iPad/i.test(platform) ||
        /Mac/i.test(userAgentDataPlatform);
      setDetectedShortcut(isMac ? '⌘/' : 'Ctrl+/');
    }
  }, []);

  // Focus input on shortcut keydown (e.g. Cmd+/ or Ctrl+/)
  useShortcutAction(
    'datatable.focus_search_mod',
    () => {
      if (!localSearchInputRef.current) return false;
      localSearchInputRef.current.focus();
    },
    {
      scope: 'list',
      defaultShortcut: 'mod+/',
      label: 'Focus Table Search (Cmd/Ctrl+/)',
      category: 'List',
      allowInInput: true,
    }
  );

  const processedColumns = React.useMemo(() => {
    let result = [...columns];
    const isSNoCol = (col: Column<any>) => {
      const k = (col.key || '').toLowerCase().replace(/[\s_\.]/g, '');
      const l = (col.label || '').toLowerCase().replace(/[\s_\.]/g, '');
      return k === 'sno' || k === 's_no' || k === 'index' || l === 'sno' || l === 's_no' || l === 'index';
    };
    const hasSNo = columns.some(col => isSNoCol(col));
    const renderSNo = (_val: any, _row: any, idx: number) => {
      if (infiniteScroll) return idx + 1;
      const currentPageNum = Math.max(1, Number(effectivePage) || 1);
      const pageSizeNum = Math.max(1, Number(effectivePageSize) || 10);
      return (currentPageNum - 1) * pageSizeNum + idx + 1;
    };

    if (!hasSNo && !hideSerialNumberColumn) {
      result.unshift({
        key: 's_no',
        label: 'S.No',
        width: '38px',
        align: 'center' as const,
        sortable: false,
        textTransformNone: true,
        filterType: 'none' as const,
        filterPlaceholder: '',
        filterOptions: [],
        render: renderSNo
      });
    }
    // Center-align serial number columns by default and backfill standard formula if render is missing
    result = result.map(col => {
      if (isSNoCol(col)) {
        return {
          ...col,
          align: col.align || ('center' as const),
          render: col.render || renderSNo
        };
      }
      return col;
    });
    const hasFiltersOrSorts = result.some(col => (col.filterType && col.filterType !== 'none') || col.sortable);
    const hasAction = result.some(col => col.key === 'action' || col.key === 'actions');
    if (hasFiltersOrSorts && !hasAction && !hideAutoActionColumn) {
      result.push({
        key: 'action',
        label: 'Actions',
        align: 'center' as const,
        width: '100px',
        sortable: false,
        textTransformNone: false,
        filterType: 'none' as const,
        filterPlaceholder: '',
        filterOptions: [],
        render: () => null // Default rendering returns null, but custom columns list can override it.
      });
    }
    return result;
  }, [columns, effectivePage, effectivePageSize, hideAutoActionColumn, hideSerialNumberColumn, infiniteScroll]);

  // Detect default Active filters for status columns
  const defaultStatusFilters = React.useMemo(() => {
    const defaults: Record<string, string> = {};
    for (const col of columns) {
      const keyLower = (col.key || '').toLowerCase();
      const labelLower = (col.label || '').toLowerCase();
      const isStatus = keyLower === 'status' || keyLower === 'is_active' || keyLower === 'state' || labelLower === 'status';
      if (isStatus && col.filterOptions && col.filterOptions.length > 0) {
        const activeOpt = col.filterOptions.find(opt => {
          if (!opt) return false;
          const val = typeof opt === 'string' ? opt : (opt as any).value;
          const lbl = typeof opt === 'string' ? opt : (opt as any).label;
          const vStr = String(val).toLowerCase();
          const lStr = String(lbl).toLowerCase();
          return vStr === 'active' || lStr === 'active' || vStr === 'true';
        });
        if (activeOpt) {
          const val = typeof activeOpt === 'string' ? activeOpt : (activeOpt as any).value;
          defaults[col.key] = String(val);
        }
      }
    }
    return defaults;
  }, [columns]);

  // Lift or declare state for filters
  const [internalColumnFilters, setInternalColumnFilters] = useState<Record<string, string>>(() => ({ ...defaultStatusFilters }));

  const defaultStatusSyncRef = useRef(false);
  useEffect(() => {
    if (!defaultStatusSyncRef.current && Object.keys(defaultStatusFilters).length > 0) {
      setInternalColumnFilters(prev => ({ ...defaultStatusFilters, ...prev }));
      defaultStatusSyncRef.current = true;
    }
  }, [defaultStatusFilters]);

  const columnFilters = React.useMemo(() => {
    if (propColumnFilters !== undefined) {
      const merged = { ...propColumnFilters };
      for (const [k, v] of Object.entries(defaultStatusFilters)) {
        if (merged[k] === undefined) {
          merged[k] = v;
        }
      }
      return merged;
    }
    return internalColumnFilters;
  }, [propColumnFilters, internalColumnFilters, defaultStatusFilters]);

  const setColumnFilters = propSetColumnFilters !== undefined ? propSetColumnFilters : setInternalColumnFilters;

  // Lift or declare state for sorting
  const [internalSortConfig, setInternalSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>({ key: 'created_at', direction: 'desc' });
  const sortConfig = propSortConfig !== undefined ? propSortConfig : internalSortConfig;
  const setSortConfig = propSetSortConfig !== undefined ? propSetSortConfig : setInternalSortConfig;

  // Local column filtering
  const filteredData = React.useMemo(() => {
    // If backend-powered filters are enabled, we do not filter locally
    if (propSetColumnFilters) return data;

    const activeSearch = (searchVal || localSearchVal || '').trim().toLowerCase();

    return data.filter(row => {
      if (activeSearch) {
        const matchesAnyColumn = columns.some(col => {
          let rawVal = row[col.key];
          if (rawVal && typeof rawVal === 'object' && rawVal.name) {
            rawVal = rawVal.name;
          }
          if (typeof rawVal === 'boolean') {
            rawVal = rawVal ? 'active' : 'inactive';
          }
          const rowVal = String(rawVal !== undefined && rawVal !== null ? rawVal : '').toLowerCase();
          return rowVal.includes(activeSearch);
        });
        if (!matchesAnyColumn) return false;
      }

      for (const col of columns) {
        if (!col.filterType || col.filterType === 'none') continue;
        const filterVal = columnFilters[col.key];
        if (filterVal === undefined || filterVal === '') continue;

        let rawVal = row[col.key];
        // handle nested structure or custom formatting
        if (rawVal && typeof rawVal === 'object' && rawVal.name) {
          rawVal = rawVal.name;
        }
        if (typeof rawVal === 'boolean') {
          rawVal = rawVal ? 'active' : 'inactive';
        }
        const rowVal = String(rawVal !== undefined && rawVal !== null ? rawVal : '').toLowerCase();
        const searchStr = filterVal.toLowerCase();

        if (col.filterType === 'text') {
          if (!rowVal.includes(searchStr)) {
            return false;
          }
        } else if (col.filterType === 'select') {
          const isMatch = rowVal === searchStr ||
            (rowVal === 'active' && (searchStr === 'active' || searchStr === 'true')) ||
            (rowVal === 'inactive' && (searchStr === 'inactive' || searchStr === 'false'));
          if (!isMatch) {
            return false;
          }
        }
      }
      return true;
    });
  }, [data, columns, columnFilters, propSetColumnFilters, searchVal, localSearchVal]);

  // Local sorting
  const sortedData = React.useMemo(() => {
    // If backend-powered sorting is enabled, we do not sort locally
    if (propSetSortConfig) return filteredData;

    if (!sortConfig) return filteredData;

    return [...filteredData].sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];

      // Handle date fields sorting
      if (sortConfig.key === 'created_at' || sortConfig.key === 'expiry' || sortConfig.key === 'updated_at') {
        const aTime = aVal ? new Date(aVal).getTime() : 0;
        const bTime = bVal ? new Date(bVal).getTime() : 0;
        return sortConfig.direction === 'asc' ? aTime - bTime : bTime - aTime;
      }

      if (aVal === undefined || aVal === null) return 1;
      if (bVal === undefined || bVal === null) return -1;

      const aStr = String(aVal).toLowerCase();
      const bStr = String(bVal).toLowerCase();

      if (aStr < bStr) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aStr > bStr) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortConfig, propSetSortConfig]);

  const handleSort = (key: string) => {
    if (!sortConfig || sortConfig.key !== key) {
      setSortConfig({ key, direction: 'asc' });
    } else if (sortConfig.direction === 'asc') {
      setSortConfig({ key, direction: 'desc' });
    } else {
      setSortConfig(null);
    }
  };

  const handleSetCurrentPage = (newPage: number) => {
    if (setCurrentPage) {
      setCurrentPage(newPage);
    } else {
      setInternalPage(newPage);
    }
  };

  const handleSetPageSize = (newSize: number) => {
    if (setPageSize) {
      setPageSize(newSize);
      // If parent is controlled via setCurrentPage and not on page 1, reset page on next tick to avoid URL state races
      if (setCurrentPage && (currentPage || 1) !== 1) {
        setTimeout(() => setCurrentPage(1), 0);
      }
    } else {
      setInternalPageSize(newSize);
      setInternalPage(1);
    }
  };

  const handleResetAll = () => {
    if (onResetAll) {
      onResetAll();
    } else {
      setColumnFilters({});
      setLocalSearchVal('');
      searchValRef.current = '';
      setSearchVal('');
      setSortConfig(null);
      if (setCurrentPage) {
        setCurrentPage(1);
      } else {
        setInternalPage(1);
      }
    }
  };

  // Server-paged: backend controls pagination. Data is already the correct page slice.
  // Client-paged: full dataset loaded, we slice locally.
  // Detect server-paged by: explicit backend column filters, OR totalItems provided and data is a subset.
  const isServerPaged = propSetColumnFilters !== undefined
    || (totalItems !== undefined && totalItems > data.length)
    || (totalItems !== undefined && data.length <= effectivePageSize && totalItems > effectivePageSize);

  const activeTotalItems = totalItems !== undefined ? totalItems : sortedData.length;
  const safePageSize = effectivePageSize;
  const totalPages = Math.max(1, Math.ceil(activeTotalItems / safePageSize));
  // Clamp currentPage within valid range without firing side-effects
  const safePage = Math.max(1, Math.min(effectivePage || 1, totalPages));

  const startIdx = (safePage - 1) * safePageSize;
  const startItemNum = activeTotalItems === 0 ? 0 : startIdx + 1;
  const endItemNum = isServerPaged
    ? Math.min(startIdx + sortedData.length, activeTotalItems)
    : Math.min(startIdx + safePageSize, activeTotalItems);

  const displayData = React.useMemo(() => {
    if (infiniteScroll) {
      return sortedData;
    }
    if (isServerPaged) {
      return sortedData; // backend already returned the correct page slice
    }
    return sortedData.slice(startIdx, startIdx + safePageSize);
  }, [sortedData, startIdx, safePageSize, isServerPaged, infiniteScroll]);


  // Select-all helpers — defined after displayData so they can reference it
  const handleSelectAll = () => {
    if (selectedIds.size === displayData.length && displayData.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(displayData.map((row: any) => rowId(row))));
    }
  };
  const allSelected = displayData.length > 0 && selectedIds.size === displayData.length;

  // Reset highlight index when displayed data changes
  useEffect(() => {
    setHighlightedIndex(-1);
  }, [displayData]);

  // Handle j/k navigation, / search focus, Enter to select row, and Esc to blur
  useShortcutAction(
    'datatable.focus_search_slash',
    () => {
      if (!localSearchInputRef.current) return false;
      localSearchInputRef.current.focus();
      localSearchInputRef.current.select();
    },
    {
      scope: 'list',
      defaultShortcut: '/',
      label: 'Focus Table Search',
      category: 'List',
      allowInInput: false,
    }
  );

  useShortcutAction(
    'datatable.blur_search',
    () => {
      if (document.activeElement !== localSearchInputRef.current) return false;
      localSearchInputRef.current?.blur();
    },
    {
      scope: 'list',
      defaultShortcut: 'escape',
      label: 'Blur Table Search',
      category: 'List',
      allowInInput: true,
    }
  );

  const moveRowDown = () => {
    if (displayData.length === 0) return false;
    setHighlightedIndex(prev => {
      const next = prev + 1;
      return next >= displayData.length ? displayData.length - 1 : next;
    });
  };

  const moveRowUp = () => {
    if (displayData.length === 0) return false;
    setHighlightedIndex(prev => {
      const next = prev - 1;
      return next < 0 ? 0 : next;
    });
  };

  useShortcutAction('datatable.row_down_arrow', moveRowDown, {
    scope: 'list',
    defaultShortcut: 'arrowdown',
    label: 'Next Table Row',
    allowRepeat: true,
    enabled: displayData.length > 0,
  });

  useShortcutAction('datatable.row_down_j', moveRowDown, {
    scope: 'list',
    defaultShortcut: 'j',
    label: 'Next Table Row (J)',
    allowRepeat: true,
    enabled: displayData.length > 0,
  });

  useShortcutAction('datatable.row_up_arrow', moveRowUp, {
    scope: 'list',
    defaultShortcut: 'arrowup',
    label: 'Previous Table Row',
    allowRepeat: true,
    enabled: displayData.length > 0,
  });

  useShortcutAction('datatable.row_up_k', moveRowUp, {
    scope: 'list',
    defaultShortcut: 'k',
    label: 'Previous Table Row (K)',
    allowRepeat: true,
    enabled: displayData.length > 0,
  });

  useShortcutAction(
    'datatable.row_open',
    () => {
      if (highlightedIndex >= 0 && highlightedIndex < displayData.length && onRowClick) {
        onRowClick(displayData[highlightedIndex]);
        return;
      }
      return false;
    },
    {
      scope: 'list',
      defaultShortcut: 'enter',
      label: 'Open Highlighted Row',
      enabled: highlightedIndex >= 0 && highlightedIndex < displayData.length && Boolean(onRowClick),
    }
  );

  const activeShortcutLabel = searchShortcutLabel !== undefined ? searchShortcutLabel : detectedShortcut;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', minHeight: 0 }}>
      {/* Search, Actions & SubToolbar Header */}
      {(!hideSearch || filterDropdowns || actionButton || subToolbar) && (
        <div style={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: seamless ? '0.45rem' : undefined,
          padding: seamless ? '0.75rem 0.75rem 0.6rem 0.75rem' : undefined,
          borderBottom: seamless ? '1px solid #e2e8f0' : undefined,
          backgroundColor: '#ffffff',
          flexShrink: 0
        }}>
          {(!hideSearch || filterDropdowns || actionButton) && (
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: seamless ? 0 : '0.75rem', width: '100%', justifyContent: hideSearch ? 'flex-end' : 'space-between' }}>
              {!hideSearch && (
                <div style={{ position: 'relative', flex: 1, display: 'flex', alignItems: 'center' }}>
                  <SearchIcon
                    size={14}
                    color="#9ca3af"
                    strokeWidth={2.5}
                    style={{ position: 'absolute', left: '12px', pointerEvents: 'none' }}
                  />
                  <input
                    ref={localSearchInputRef}
                    type="text"
                    placeholder={searchPlaceholder}
                    value={localSearchVal}
                    onChange={(e) => {
                      setLocalSearchVal(e.target.value);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        e.stopPropagation();
                        commitSearch(localSearchVal);
                      }
                    }}
                    style={{
                      padding: '0.5rem 5.5rem 0.5rem 2.25rem', // increase right padding to accommodate both shortcut and reset button
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '0.85rem',
                      width: '100%',
                      outline: 'none',
                      backgroundColor: seamless ? '#f8fafc' : '#ffffff',
                      boxSizing: 'border-box'
                    }}
                  />
                  {/* Reset Filters / Clear Search button */}
                  {(localSearchVal || searchVal || Object.values(columnFilters).some(v => v !== '') || sortConfig) && (
                    <button
                      onClick={handleResetAll}
                      style={{
                        position: 'absolute',
                        right: activeShortcutLabel ? '56px' : '12px',
                        color: '#94a3b8',
                        backgroundColor: '#f1f5f9',
                        border: 'none',
                        cursor: 'pointer',
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 0,
                        transition: 'all 0.15s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#e2e8f0';
                        e.currentTarget.style.color = '#475569';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#f1f5f9';
                        e.currentTarget.style.color = '#94a3b8';
                      }}
                      title="Clear search and filters"
                      aria-label="Clear search"
                    >
                      <WrongIcon size={10} strokeWidth={2.5} />
                    </button>
                  )}
                  {activeShortcutLabel && (
                    <span style={{
                      position: 'absolute',
                      right: '12px',
                      fontSize: '0.7rem',
                      color: '#9ca3af',
                      fontWeight: 600,
                      border: '1px solid #e5e7eb',
                      borderRadius: '4px',
                      padding: '0.1rem 0.3rem',
                      backgroundColor: '#f9fafb'
                    }}>
                      {activeShortcutLabel}
                    </span>
                  )}
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: hideSearch ? '100%' : 'auto' }}>
                {filterDropdowns}
                {onRefresh && (
                  <button
                    type="button"
                    onClick={() => onRefresh && onRefresh()}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '1px solid #bfdbfe',
                      width: '36px',
                      height: '36px',
                      borderRadius: '8px',
                      backgroundColor: '#eff6ff',
                      cursor: 'pointer',
                      fontSize: '1rem',
                      color: '#2563eb',
                      flexShrink: 0
                    }}
                    title="Refresh"
                    disabled={loading}
                  >
                    ↻
                  </button>
                )}
                {actionButton}
              </div>
            </div>
          )}

          {/* SubToolbar (e.g. Filter Chips below search bar) */}
          {subToolbar && (
            <div style={{ marginBottom: seamless ? 0 : '0.65rem', width: '100%', flexShrink: 0 }}>
              {subToolbar}
            </div>
          )}
        </div>
      )}

      {/* Items count metadata */}
      {!hideItemCountMetadata && (
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#6b7280', marginBottom: '1rem', fontWeight: 500 }}>
          <span>Showing {startItemNum}-{endItemNum} of {activeTotalItems} Items</span>
          <span style={{ cursor: 'pointer' }}>Showing {processedColumns.length} of {processedColumns.length} columns ▾</span>
        </div>
      )}

      {/* Table Container */}
      <div
        onScroll={(e) => {
          if (!infiniteScroll) return;
          const target = e.currentTarget;
          if (target.scrollHeight - target.scrollTop - target.clientHeight < 120) {
            if (onLoadMore && hasMore && !loading) {
              onLoadMore();
            }
          }
        }}
        style={{
          overflowY: 'auto',
          overflowX: 'auto',
          flex: 1,
          minHeight: 0,
          maxHeight: infiniteScroll ? 'none' : '600px',
          border: seamless ? 'none' : '1px solid #e5e7eb',
          borderRadius: seamless ? '0' : '14px',
          backgroundColor: '#ffffff'
        }}
      >
        <table className="erp-table erp-table-sticky-header" style={{ margin: 0, border: 'none' }}>
          {!hideTableHeader && (
          <thead>
            <tr>
              {processedColumns.map((col) => {
                const isAction = col.key === 'action' || col.key === 'actions';
                return (
                  <th
                    key={col.key}
                    className={isAction ? 'sticky-action-header' : undefined}
                    style={{
                      width: col.width,
                      minWidth: col.width,
                      maxWidth: col.width,
                      boxSizing: 'border-box',
                      textTransform: col.textTransformNone ? 'none' : 'capitalize',
                      textAlign: col.align || 'left',
                      padding: (col.key === 's_no' || col.key === 'sno' || col.key === 'index') ? '6px 2px' : undefined,
                      userSelect: 'none'
                    }}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => handleSort(col.key)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          cursor: 'pointer',
                          userSelect: 'none',
                          background: 'transparent',
                          border: 'none',
                          padding: 0,
                          color: 'inherit',
                          font: 'inherit'
                        }}
                      >
                        {col.label}
                        <span style={{ fontSize: '0.7rem', color: sortConfig?.key === col.key ? '#2563eb' : '#94a3b8', lineHeight: 1 }}>
                          {sortConfig?.key === col.key
                            ? sortConfig.direction === 'asc' ? '▲' : '▼'
                            : '⇅'}
                        </span>
                      </button>
                    ) : (
                      col.label
                    )}
                  </th>
                );
              })}
            </tr>
            {/* Inline Column Filters & Sorting Row */}
            {!hideFilterRow && processedColumns.some(col => (col.filterType && col.filterType !== 'none') || col.sortable || col.key === 'action' || col.key === 'actions') && (
              <tr style={{ backgroundColor: '#f1f5f9' }}>
                {processedColumns.map((col) => {
                  const isAction = col.key === 'action' || col.key === 'actions';
                  const isSortActive = sortConfig?.key === col.key;
                  return (
                    <th
                      key={`filter-${col.key}`}
                      className={isAction ? 'sticky-action-header' : undefined}
                      style={{
                        padding: (col.key === 's_no' || col.key === 'sno' || col.key === 'index') ? '6px 2px' : '6px 12px',
                        width: col.width,
                        minWidth: col.width,
                        maxWidth: col.width,
                        boxSizing: 'border-box',
                        textAlign: col.align || 'left',
                        verticalAlign: 'middle',
                        backgroundColor: '#f1f5f9',
                        position: 'sticky',
                        top: '48px',
                        zIndex: 9
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', width: '100%', justifyContent: col.align === 'center' ? 'center' : 'flex-start' }}>
                        {(col.key === 'index' || col.key === 'sno' || col.key === 's_no') && (
                          selectable ? (
                            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', userSelect: 'none' }} onClick={e => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                checked={allSelected}
                                onChange={handleSelectAll}
                                style={{ width: '14px', height: '14px', cursor: 'pointer', accentColor: '#6366f1', flexShrink: 0 }}
                              />
                              <span style={{ fontSize: '0.7rem', fontWeight: 600, color: '#4b5563', whiteSpace: 'nowrap' }}>
                                {allSelected ? 'Deselect All' : 'Select All'}
                              </span>
                              {selectedIds.size > 0 && (
                                <span style={{
                                  backgroundColor: '#ede9fe',
                                  color: '#6d28d9',
                                  fontSize: '0.65rem',
                                  fontWeight: 700,
                                  padding: '1px 7px',
                                  borderRadius: '999px',
                                  whiteSpace: 'nowrap'
                                }}>
                                  {selectedIds.size} selected
                                </span>
                              )}
                            </label>
                          ) : (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', color: '#94a3b8' }} title="Filters">
                              <FilterIcon size={12} color="#94a3b8" strokeWidth={2.5} />
                            </div>
                          )
                        )}
                        {col.filterRender ? col.filterRender(columnFilters, setColumnFilters) : (col.filterType === 'text' && (
                          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', flex: 1 }}>
                            <DebouncedFilterInput
                              value={columnFilters[col.key] || ''}
                              placeholder={col.filterPlaceholder || `Search ${col.label}...`}
                              onChange={(val) => {
                                setColumnFilters({
                                  ...columnFilters,
                                  [col.key]: val
                                });
                              }}
                            />
                            <SearchIcon
                              size={10}
                              color="#9ca3af"
                              strokeWidth={3}
                              style={{ position: 'absolute', left: '8px', pointerEvents: 'none' }}
                            />
                          </div>
                        ))
                        }

                        {!col.filterRender && col.filterType === 'date' && (
                          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', flex: 1 }}>
                            <input
                              type="date"
                              value={columnFilters[col.key] || ''}
                              onChange={(e) => {
                                setColumnFilters({
                                  ...columnFilters,
                                  [col.key]: e.target.value
                                });
                              }}
                              style={{
                                width: '100%',
                                padding: '4px 6px',
                                fontSize: '0.75rem',
                                border: '1px solid #d1d5db',
                                borderRadius: '6px',
                                outline: 'none',
                                backgroundColor: '#ffffff',
                                color: '#374151',
                                boxSizing: 'border-box',
                                minHeight: '28px'
                              }}
                            />
                            {columnFilters[col.key] && (
                              <button
                                type="button"
                                onClick={() => {
                                  const next = { ...columnFilters };
                                  delete next[col.key];
                                  setColumnFilters(next);
                                }}
                                style={{
                                  position: 'absolute',
                                  right: '6px',
                                  border: 'none',
                                  background: 'transparent',
                                  color: '#94a3b8',
                                  cursor: 'pointer',
                                  fontSize: '0.75rem',
                                  padding: 0
                                }}
                                title="Clear date"
                              >
                                ✕
                              </button>
                            )}
                          </div>
                        )}

                        {!col.filterRender && col.filterType === 'select' && (
                          <div className="select-dropdown-container" style={{ position: 'relative', flex: 1 }}>
                            <button
                              onClick={() => {
                                if (openSelectCol === col.key) {
                                  setOpenSelectCol(null);
                                } else {
                                  setOpenSelectCol(col.key);
                                  setSelectQuery('');
                                }
                              }}
                              style={{
                                width: '100%',
                                padding: '6px 20px 6px 8px',
                                fontSize: '0.75rem',
                                border: '1px solid #d1d5db',
                                borderRadius: '6px',
                                outline: 'none',
                                backgroundColor: '#ffffff',
                                color: '#374151',
                                fontWeight: 'normal',
                                boxSizing: 'border-box',
                                cursor: 'pointer',
                                textAlign: 'left',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                minHeight: '28px'
                              }}
                            >
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {(() => {
                                  const filterVal = columnFilters[col.key];
                                  if (!filterVal) return `All ${col.label}`;
                                  const found = col.filterOptions?.find(opt => {
                                    if (!opt) return false;
                                    const val = typeof opt === 'string' ? opt : opt.value;
                                    return String(val).toLowerCase() === String(filterVal).toLowerCase();
                                  });
                                  if (!found) return filterVal;
                                  return typeof found === 'string' ? found : found.label;
                                })()}
                              </span>
                              <span style={{ fontSize: '0.55rem', color: '#6b7280' }}>▼</span>
                            </button>

                            {openSelectCol === col.key && (
                              <div
                                style={{
                                  position: 'absolute',
                                  top: '100%',
                                  left: 0,
                                  right: 0,
                                  marginTop: '4px',
                                  backgroundColor: '#ffffff',
                                  border: '1px solid #e5e7eb',
                                  borderRadius: '6px',
                                  boxShadow: 'var(--shadow-md)',
                                  zIndex: 100,
                                  padding: '4px',
                                  minWidth: '160px'
                                }}
                              >
                                <div style={{ position: 'relative', marginBottom: '4px' }}>
                                  <input
                                    type="text"
                                    placeholder="Search..."
                                    value={selectQuery}
                                    onChange={(e) => setSelectQuery(e.target.value)}
                                    style={{
                                      width: '100%',
                                      padding: '4px 6px 4px 18px',
                                      fontSize: '0.7rem',
                                      border: '1px solid #d1d5db',
                                      borderRadius: '4px',
                                      outline: 'none',
                                      boxSizing: 'border-box'
                                    }}
                                    autoFocus
                                  />
                                  <SearchIcon strokeWidth={3} style={{ position: 'absolute', left: '6px', top: '7px', width: '8px', height: '8px', color: '#9ca3af' }} />
                                </div>

                                <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                                  {(!selectQuery || `all ${col.label}`.toLowerCase().includes(selectQuery.toLowerCase())) && (
                                    <div
                                      onClick={() => {
                                        setColumnFilters({ ...columnFilters, [col.key]: '' });
                                        setOpenSelectCol(null);
                                      }}
                                      style={{
                                        padding: '4px 8px',
                                        cursor: 'pointer',
                                        fontSize: '0.75rem',
                                        backgroundColor: !columnFilters[col.key] ? '#eff6ff' : 'transparent',
                                        color: !columnFilters[col.key] ? '#2563eb' : '#374151',
                                        fontWeight: !columnFilters[col.key] ? 'bold' : 'normal',
                                        borderRadius: '4px'
                                      }}
                                    >
                                      All {col.label}
                                    </div>
                                  )}
                                  {col.filterOptions
                                    ?.filter(opt => {
                                      if (!opt) return false;
                                      const val = typeof opt === 'string' ? opt : (opt as any).value;
                                      if (val === '' || val === null || val === undefined) return false;
                                      const lbl = typeof opt === 'string'
                                        ? opt
                                        : (typeof opt === 'object' && 'label' in opt ? (opt as any).label : String(opt));
                                      return lbl.toLowerCase().includes(selectQuery.toLowerCase());
                                    })
                                    .map((opt) => {
                                      const val = typeof opt === 'string' ? opt : opt.value;
                                      const lbl = typeof opt === 'string' ? opt : opt.label;
                                      const isSelected = String(columnFilters[col.key] || '').toLowerCase() === String(val).toLowerCase();
                                      return (
                                        <div
                                          key={val}
                                          onClick={() => {
                                            setColumnFilters({ ...columnFilters, [col.key]: val });
                                            setOpenSelectCol(null);
                                          }}
                                          style={{
                                            padding: '4px 8px',
                                            cursor: 'pointer',
                                            fontSize: '0.75rem',
                                            backgroundColor: isSelected ? '#eff6ff' : 'transparent',
                                            color: isSelected ? '#2563eb' : '#374151',
                                            fontWeight: isSelected ? 'bold' : 'normal',
                                            borderRadius: '4px'
                                          }}
                                        >
                                          {lbl}
                                        </div>
                                      );
                                    })}
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {col.sortable && (
                          <button
                            onClick={() => handleSort(col.key)}
                            style={{
                              border: '1px solid #d1d5db',
                              borderRadius: '6px',
                              background: '#ffffff',
                              cursor: 'pointer',
                              padding: '4px 8px',
                              color: isSortActive ? '#2563eb' : '#4b5563',
                              fontSize: '0.75rem',
                              fontWeight: 'bold',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '0.35rem',
                              width: (!col.filterType || col.filterType === 'none') ? '100%' : 'auto',
                              height: '28px',
                              transition: 'all 0.15s ease',
                              boxSizing: 'border-box'
                            }}
                            title={`Sort by ${col.label}`}
                          >
                            {(!col.filterType || col.filterType === 'none') && <span style={{ color: '#6b7280', fontSize: '0.7rem', fontWeight: 600 }}>Sort</span>}
                            <span>{isSortActive ? (sortConfig.direction === 'asc' ? '↑' : '↓') : '↕'}</span>
                          </button>
                        )}

                        {(col.key === 'action' || col.key === 'actions') && (
                          <div style={{ display: 'flex', gap: '0.375rem', justifyContent: 'center', alignItems: 'center' }}>
                            <div
                              ref={exportDropdownRef}
                              data-actions-open={exportDropdownOpen ? 'true' : undefined}
                              style={{ position: 'relative', display: 'inline-flex', zIndex: exportDropdownOpen ? 1050 : undefined }}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setExportScopeStep('menu');
                                  setExportDropdownOpen(!exportDropdownOpen);
                                }}
                                disabled={exportingAll}
                                aria-label="Export options"
                                style={{
                                  padding: '4px',
                                  fontSize: '0.7rem',
                                  fontWeight: 600,
                                  color: exportDropdownOpen ? '#2563eb' : '#475569',
                                  backgroundColor: exportDropdownOpen ? '#eff6ff' : '#ffffff',
                                  border: '1px solid #cbd5e1',
                                  borderRadius: '6px',
                                  cursor: exportingAll ? 'wait' : 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  width: '26px',
                                  height: '24px',
                                  boxSizing: 'border-box',
                                  transition: 'all 0.15s ease',
                                  margin: '0',
                                }}
                                title={exportingAll ? 'Exporting...' : 'Table actions & export'}
                              >
                                {exportingAll ? (
                                  exportProgress ? (
                                    exportProgress.total
                                      ? `Exporting ${exportProgress.fetched}/${exportProgress.total} (${Math.min(100, Math.round((exportProgress.fetched / exportProgress.total) * 100))}%)`
                                      : `Exporting ${exportProgress.fetched} rows...`
                                  ) : (
                                    'Exporting...'
                                  )
                                ) : (
                                  <MoreVerticalIcon size={14} />
                                )}
                              </button>

                              {exportDropdownOpen && (
                                <div style={{
                                  position: 'absolute',
                                  top: '100%',
                                  right: 0,
                                  marginTop: '4px',
                                  backgroundColor: '#ffffff',
                                  border: '1px solid #cbd5e1',
                                  borderRadius: '8px',
                                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.08)',
                                  zIndex: 9999,
                                  minWidth: '185px',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  padding: '4px',
                                  gap: '2px'
                                }}>
                                  {exportScopeStep === 'menu' ? (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setExportDropdownOpen(false);
                                          setExportScopeStep('menu');
                                          handleResetAll();
                                        }}
                                        style={{
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '8px',
                                          padding: '7px 10px',
                                          fontSize: '0.78rem',
                                          fontWeight: 500,
                                          color: '#dc2626',
                                          backgroundColor: 'transparent',
                                          border: 'none',
                                          borderRadius: '6px',
                                          textAlign: 'left',
                                          cursor: 'pointer',
                                          width: '100%',
                                          transition: 'background-color 0.15s ease'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fef2f2'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                      >
                                        <RefreshIcon size={13} color="#dc2626" />
                                        <span>Reset</span>
                                      </button>
                                      <div style={{ height: '1px', backgroundColor: '#e2e8f0', margin: '2px 4px' }} />
                                      <button
                                        type="button"
                                        onClick={() => setExportScopeStep('current')}
                                        style={{
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '8px',
                                          padding: '7px 10px',
                                          fontSize: '0.78rem',
                                          fontWeight: 500,
                                          color: '#374151',
                                          backgroundColor: 'transparent',
                                          border: 'none',
                                          borderRadius: '6px',
                                          textAlign: 'left',
                                          cursor: 'pointer',
                                          width: '100%',
                                          transition: 'background-color 0.15s ease'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                      >
                                        <DownloadIcon size={13} color="#10b981" />
                                        <span>Export Current Page</span>
                                      </button>
                                      <button
                                        type="button"
                                        disabled={isServerPaged && !onExportAll}
                                        title={isServerPaged && !onExportAll ? 'Export All Pages is not available for this table' : 'Export all pages'}
                                        onClick={() => setExportScopeStep('all')}
                                        style={{
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '8px',
                                          padding: '7px 10px',
                                          fontSize: '0.78rem',
                                          fontWeight: 500,
                                          color: isServerPaged && !onExportAll ? '#9ca3af' : '#374151',
                                          backgroundColor: 'transparent',
                                          border: 'none',
                                          borderRadius: '6px',
                                          textAlign: 'left',
                                          cursor: isServerPaged && !onExportAll ? 'not-allowed' : 'pointer',
                                          width: '100%',
                                          transition: 'background-color 0.15s ease'
                                        }}
                                        onMouseEnter={(e) => {
                                          if (!(isServerPaged && !onExportAll)) {
                                            e.currentTarget.style.backgroundColor = '#f1f5f9';
                                          }
                                        }}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                      >
                                        <DownloadIcon size={13} color={isServerPaged && !onExportAll ? '#9ca3af' : '#2563eb'} />
                                        <span>Export All Pages</span>
                                      </button>
                                    </>
                                  ) : (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => setExportScopeStep('menu')}
                                        style={{
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '6px',
                                          padding: '6px 10px',
                                          fontSize: '0.74rem',
                                          fontWeight: 600,
                                          color: '#64748b',
                                          backgroundColor: '#f8fafc',
                                          border: 'none',
                                          borderRadius: '6px',
                                          textAlign: 'left',
                                          cursor: 'pointer',
                                          width: '100%'
                                        }}
                                      >
                                        <ArrowLeftIcon size={12} />
                                        <span>{exportScopeStep === 'current' ? 'Format (Current Page)' : 'Format (All Pages)'}</span>
                                      </button>
                                      {([
                                        { id: 'xlsx' as const, label: 'Excel (.xlsx)', color: '#10b981' },
                                        { id: 'csv' as const, label: 'CSV (.csv)', color: '#2563eb' },
                                        { id: 'json' as const, label: 'JSON (.json)', color: '#7c3aed' },
                                      ]).map((fmt) => (
                                        <button
                                          key={fmt.id}
                                          type="button"
                                          onClick={() => {
                                            const scope = exportScopeStep;
                                            setExportDropdownOpen(false);
                                            setExportScopeStep('menu');
                                            if (scope === 'current') {
                                              handleClientExport(fmt.id);
                                            } else {
                                              handleExportAllPages(fmt.id);
                                            }
                                          }}
                                          style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            padding: '7px 10px',
                                            fontSize: '0.78rem',
                                            fontWeight: 500,
                                            color: '#374151',
                                            backgroundColor: 'transparent',
                                            border: 'none',
                                            borderRadius: '6px',
                                            textAlign: 'left',
                                            cursor: 'pointer',
                                            width: '100%',
                                            transition: 'background-color 0.15s ease'
                                          }}
                                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                        >
                                          <DownloadIcon size={13} color={fmt.color} />
                                          <span>{fmt.label}</span>
                                        </button>
                                      ))}
                                    </>
                                  )}
                                </div>
                              )}
                            </div>
                            {/* Bulk Delete button — shown when selectable and rows are selected */}
                            {selectable && selectedIds.size > 0 && onBulkDelete && (
                              <button
                                onClick={() => onBulkDelete(selectedIds)}
                                style={{
                                  padding: '4px 8px',
                                  fontSize: '0.7rem',
                                  fontWeight: 600,
                                  color: '#ffffff',
                                  backgroundColor: '#dc2626',
                                  border: 'none',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  minHeight: '24px',
                                  boxSizing: 'border-box',
                                  transition: 'all 0.15s ease',
                                  boxShadow: '0 1px 2px rgba(220, 38, 38, 0.3)'
                                }}
                                title={`Delete ${selectedIds.size} selected row${selectedIds.size > 1 ? 's' : ''}`}
                              >
                                <DeleteIcon width="11" height="11" strokeWidth="2.5" />
                                Delete ({selectedIds.size})
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </th>
                  );
                })}
              </tr>
            )}
          </thead>
          )}
          <tbody style={{ transition: 'opacity 0.15s ease', opacity: loading && displayData.length > 0 ? 0.65 : 1 }}>
            {loading && displayData.length === 0 ? (
              Array.from({ length: 5 }).map((_, rowIndex) => (
                <tr key={`skeleton-row-${rowIndex}`}>
                  {processedColumns.map((col, colIndex) => {
                    const widthPercent = colIndex === 0 ? '40%' : colIndex === processedColumns.length - 1 ? '50%' : '75%';
                    const shimmerStyles = `
                      @keyframes antigravity-shimmer {
                        0% { background-position: -200% 0; }
                        100% { background-position: 200% 0; }
                      }
                      .antigravity-skeleton-bar {
                        background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
                        background-size: 200% 100%;
                        animation: antigravity-shimmer 1.5s infinite linear;
                        border-radius: 6px;
                      }
                    `;
                    return (
                      <td key={`skeleton-cell-${colIndex}`} style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f1f5f9' }}>
                        <style dangerouslySetInnerHTML={{ __html: shimmerStyles }} />
                        <div className="antigravity-skeleton-bar" style={{ width: widthPercent, height: '14px' }} />
                      </td>
                    );
                  })}
                </tr>
              ))
            ) : displayData.length === 0 ? (
              Array.from({ length: 5 }).map((_, rowIndex) => (
                <tr key={`empty-static-row-${rowIndex}`}>
                  {processedColumns.map((col, colIndex) => {
                    const widthPercent = colIndex === 0 ? '40%' : colIndex === processedColumns.length - 1 ? '50%' : '75%';
                    return (
                      <td key={`empty-static-cell-${colIndex}`} style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f1f5f9' }}>
                        <div style={{ width: widthPercent, height: '14px', backgroundColor: '#f1f5f9', borderRadius: '6px' }} />
                      </td>
                    );
                  })}
                </tr>
              ))
            ) : (
              <>
                {displayData.map((row: any, rIdx) => (
                  <tr
                    key={row.id || rIdx}
                    id={row.id ? `row-${row.id}` : undefined}
                    onClick={() => onRowClick && onRowClick(row)}
                    tabIndex={onRowClick ? 0 : undefined}
                    onKeyDown={(e) => {
                      if (onRowClick && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        onRowClick(row);
                      } else if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        const nextRow = e.currentTarget.nextElementSibling as HTMLElement;
                        if (nextRow) nextRow.focus();
                      } else if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        const prevRow = e.currentTarget.previousElementSibling as HTMLElement;
                        if (prevRow) prevRow.focus();
                      }
                    }}
                    style={{
                      cursor: onRowClick ? 'pointer' : 'default',
                      outline: 'none',
                      backgroundColor: selectedRowId !== undefined && rowId(row) === selectedRowId
                        ? '#eff6ff'
                        : selectable && selectedIds.has(rowId(row))
                        ? '#f0f4ff'
                        : rIdx === highlightedIndex ? '#f1f5f9' : undefined,
                      boxShadow: selectedRowId !== undefined && rowId(row) === selectedRowId
                        ? 'inset 3px 0 0 0 #2563eb'
                        : rIdx === highlightedIndex ? 'inset 4px 0 0 0 #2563eb' : undefined,
                      transition: 'background-color 0.15s ease'
                    }}
                  >
                    {processedColumns.map((col) => {
                      const value = row[col.key];
                      return (
                        <td
                          key={col.key}
                          className={(col.key === 'action' || col.key === 'actions') ? 'sticky-action-col' : undefined}
                          style={{
                            textAlign: col.align || 'left',
                            width: col.width,
                            minWidth: col.width,
                            maxWidth: col.width,
                            boxSizing: 'border-box',
                            wordBreak: 'break-word',
                            overflowWrap: 'anywhere',
                            padding: (col.key === 's_no' || col.key === 'sno' || col.key === 'index') ? '6px 2px' : undefined
                          }}
                        >
                          {selectable && (col.key === 'index' || col.key === 'sno' || col.key === 's_no') ? (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: col.align === 'center' ? 'center' : 'flex-start', gap: '8px' }} onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                checked={selectedIds.has(rowId(row))}
                                onChange={() => {}}
                                onClick={(e) => handleToggleRow(rowId(row), e as any)}
                                style={{ cursor: 'pointer', width: '14px', height: '14px', accentColor: '#6366f1', flexShrink: 0 }}
                              />
                              {col.render ? col.render(value, row, rIdx) : (value !== undefined && value !== null ? String(value) : rIdx + 1)}
                            </div>
                          ) : (
                            col.render ? col.render(value, row, rIdx) : (value !== undefined && value !== null ? String(value) : '-')
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                {!infiniteScroll && Array.from({ length: Math.max(0, 5 - displayData.length) }).map((_, idx) => (
                  <tr key={`empty-${idx}`} style={{ height: '40px', cursor: 'default' }}>
                    {processedColumns.map((col) => (
                      <td
                        key={col.key}
                        className={(col.key === 'action' || col.key === 'actions') ? 'sticky-action-col' : undefined}
                        style={{ textAlign: col.align || 'left' }}
                      >
                        &nbsp;
                      </td>
                    ))}
                  </tr>
                ))}
              </>
            )}
          </tbody>
        </table>
      </div>
      {!infiniteScroll && !hidePagination && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#4b5563', position: 'relative' }}>
            <span>Rows per page:</span>
            <div ref={dropdownRef} style={{ position: 'relative', display: 'inline-block' }}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                style={{
                  padding: '0.35rem 1.75rem 0.35rem 0.65rem',
                  border: '1px solid #e5e7eb',
                  borderRadius: '6px',
                  outline: 'none',
                  backgroundColor: '#ffffff',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: 500,
                  color: '#374151',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  minWidth: '60px',
                  textAlign: 'left',
                  justifyContent: 'space-between',
                  transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                  boxShadow: dropdownOpen ? '0 0 0 3px rgba(59, 130, 246, 0.1)' : 'none',
                  borderColor: dropdownOpen ? '#3b82f6' : '#e5e7eb'
                }}
              >
                <span>{safePageSize}</span>
                <span style={{ fontSize: '0.65rem', color: '#6b7280' }}>▼</span>
              </button>
              {dropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: '100%',
                    left: 0,
                    marginBottom: '4px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '6px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                    zIndex: 1000,
                    minWidth: '60px',
                    overflow: 'hidden'
                  }}
                >
                  {pageSizeOptions.map((option) => (
                    <div
                      key={option}
                      onClick={() => {
                        handleSetPageSize(option);
                        setDropdownOpen(false);
                      }}
                      style={{
                        padding: '0.5rem 0.75rem',
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                        color: safePageSize === option ? '#2563eb' : '#374151',
                        backgroundColor: safePageSize === option ? '#eff6ff' : '#ffffff',
                        transition: 'background-color 0.15s ease',
                        fontWeight: safePageSize === option ? 600 : 400
                      }}
                      onMouseEnter={(e) => {
                        if (safePageSize !== option) {
                          e.currentTarget.style.backgroundColor = '#f3f4f6';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (safePageSize !== option) {
                          e.currentTarget.style.backgroundColor = '#ffffff';
                        }
                      }}
                    >
                      {option}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '0.85rem', color: '#6b7280', fontWeight: 500 }}>
              Page {safePage} of {totalPages} ({startItemNum}-{endItemNum} of {activeTotalItems} Items)
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <button
                disabled={safePage <= 1}
                onClick={() => handleSetCurrentPage(safePage - 1)}
                style={{
                  padding: '0.35rem 0.6rem',
                  border: '1px solid #e5e7eb',
                  borderRadius: '6px',
                  background: safePage <= 1 ? '#f9fafb' : '#ffffff',
                  cursor: safePage <= 1 ? 'not-allowed' : 'pointer',
                  color: safePage <= 1 ? '#d1d5db' : '#4b5563',
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minWidth: '32px',
                  height: '32px',
                  transition: 'all 0.15s ease'
                }}
              >
                ‹
              </button>
              {(() => {
                const pages: (number | string)[] = [];
                if (totalPages <= 7) {
                  for (let i = 1; i <= totalPages; i++) pages.push(i);
                } else {
                  pages.push(1);
                  if (safePage > 3) pages.push('...');
                  const start = Math.max(2, safePage - 1);
                  const end = Math.min(totalPages - 1, safePage + 1);
                  for (let i = start; i <= end; i++) pages.push(i);
                  if (safePage < totalPages - 2) pages.push('...');
                  pages.push(totalPages);
                }
                return pages.map((page, index) => {
                  if (page === '...') {
                    return (
                      <span
                        key={`ellipsis-${index}`}
                        style={{
                          padding: '0.35rem 0.5rem',
                          color: '#9ca3af',
                          fontSize: '0.85rem'
                        }}
                      >
                        ...
                      </span>
                    );
                  }
                  const isCurrent = page === safePage;
                  return (
                    <button
                      key={page}
                      onClick={() => handleSetCurrentPage(page as number)}
                      style={{
                        padding: '0.35rem 0.6rem',
                        border: isCurrent ? '1px solid #2563eb' : '1px solid #e5e7eb',
                        borderRadius: '6px',
                        background: isCurrent ? '#2563eb' : '#ffffff',
                        color: isCurrent ? '#ffffff' : '#4b5563',
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                        fontWeight: isCurrent ? '600' : '400',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minWidth: '32px',
                        height: '32px',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      {page}
                    </button>
                  );
                });
              })()}
              <button
                disabled={safePage >= totalPages}
                onClick={() => handleSetCurrentPage(safePage + 1)}
                style={{
                  padding: '0.35rem 0.6rem',
                  border: '1px solid #e5e7eb',
                  borderRadius: '6px',
                  background: safePage >= totalPages ? '#f9fafb' : '#ffffff',
                  cursor: safePage >= totalPages ? 'not-allowed' : 'pointer',
                  color: safePage >= totalPages ? '#d1d5db' : '#4b5563',
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minWidth: '32px',
                  height: '32px',
                  transition: 'all 0.15s ease'
                }}
              >
                ›
              </button>
            </div>
          </div>
        </div>
      )}
      {infiniteScroll && hasMore && loading && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '0.65rem', gap: '0.5rem', color: '#64748b', fontSize: '0.75rem' }}>
          <span>Loading more items...</span>
        </div>
      )}
    </div>
  );
};
