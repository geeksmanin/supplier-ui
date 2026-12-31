import React from 'react';

export interface MobileTableColumn<T = any> {
  id: string;
  header: string;
  accessor?: (row: T, index: number) => React.ReactNode;
  width?: string;
  align?: 'left' | 'center' | 'right';
  type?: 'text' | 'number' | 'currency' | 'badge' | 'date';
  isPrimary?: boolean;
}

export interface MobileTableProps<T = any> {
  columns: MobileTableColumn<T>[];
  data: T[];
  keyExtractor?: (row: T, index: number) => string;
  caption?: string;
  totalRow?: Record<string, React.ReactNode>;
  defaultViewMode?: 'stacked' | 'table';
  showViewToggle?: boolean;
  onRowClick?: (row: T, index: number) => void;
  colorCoding?: boolean;
  emptyText?: string;
  maxHeight?: string;
}

export interface ColumnColorTheme {
  bg: string;
  border: string;
  labelColor: string;
  valueColor: string;
}

export function getColumnColorTheme(colId: string, colHeader: string, type?: string): ColumnColorTheme {
  const text = (colId + ' ' + colHeader + ' ' + (type || '')).toLowerCase();

  if (text.includes('qty') || text.includes('quantity') || text.includes('count') || text.includes('pcs') || text.includes('packed')) {
    return { bg: '#ecfdf5', border: '#a7f3d0', labelColor: '#047857', valueColor: '#065f46' };
  }
  if (text.includes('rate') || text.includes('price') || text.includes('mrp') || type === 'currency') {
    return { bg: '#eff6ff', border: '#bfdbfe', labelColor: '#1d4ed8', valueColor: '#1e40af' };
  }
  if (text.includes('amount') || text.includes('total') || text.includes('net') || text.includes('taxable')) {
    return { bg: '#fffbeb', border: '#fde68a', labelColor: '#b45309', valueColor: '#92400e' };
  }
  if (text.includes('unit') || text.includes('uom') || text.includes('pack')) {
    return { bg: '#f5f3ff', border: '#ddd6fe', labelColor: '#6d28d9', valueColor: '#5b21b6' };
  }
  return { bg: '#f8fafc', border: '#e2e8f0', labelColor: '#64748b', valueColor: '#1e293b' };
}
