import type React from 'react';
import type { SelectOption } from '@geeksman/core-ui';

export interface LocationNode {
  id: string;
  code: string;
  name: string;
  location_type_id: string;
  location_type_name?: string;
  role?: 'FACILITY' | 'SELLABLE_STORAGE' | 'QC_INSPECTION' | 'DAMAGED_SCRAP' | 'GATE_ENTRY';
  is_sellable?: boolean;
  parent_id: string | null;
  path?: string;
  is_active: boolean;
  children?: LocationNode[];
}

export interface LocationTreeListDesktopProps {
  treeData: LocationNode[];
  types: SelectOption[];
  allLocations: SelectOption[];
  loading: boolean;
  expandedNodes: Record<string, boolean>;
  toggleExpand: (id: string) => void;
  zoom?: number;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onResetZoom?: () => void;
  onExpandAll?: () => void;
  onCollapseAll?: () => void;
  viewMode: 'tree' | 'list';
  setViewMode: (mode: 'tree' | 'list') => void;
  listData: any[];
  listTotal: number;
  listPage: number;
  setListPage: (page: number) => void;
  listPageSize: number;
  setListPageSize: (size: number) => void;
  listSearch: string;
  setListSearch: (s: string) => void;
  listColumnFilters?: Record<string, string>;
  setListColumnFilters?: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  listLoading: boolean;
  onRefreshList: () => void;
  onExportAllList?: () => Promise<any[]>;
  onOpenCreate: (parentId?: string) => void;
  onOpenEdit: (item: any) => void;
  onDelete: (id: string) => void;
  onNavigate?: (path: string) => void;
}

export const getRoleConfig = (node: LocationNode) => {
  switch (node.role) {
    case 'FACILITY':
      return { label: 'Warehouse / Facility', color: '#4F46E5', bg: '#EEF2FF', border: '#C7D2FE', icon: '🏢' };
    case 'SELLABLE_STORAGE':
      return { label: 'Sellable Storage', color: '#16A34A', bg: '#DCFCE7', border: '#BBF7D0', icon: '📦' };
    case 'DAMAGED_SCRAP':
      return { label: 'Damaged & Expired', color: '#DC2626', bg: '#FEE2E2', border: '#FECACA', icon: '⚠️' };
    case 'QC_INSPECTION':
      return { label: 'QC Inspection', color: '#D97706', bg: '#FEF3C7', border: '#FDE68A', icon: '🔬' };
    case 'GATE_ENTRY':
      return { label: 'Entry Gate', color: '#0284C7', bg: '#E0F2FE', border: '#BAE6FD', icon: '🚪' };
    default:
      return {
        label: node.location_type_name || 'Location',
        color: '#64748B',
        bg: '#F1F5F9',
        border: '#E2E8F0',
        icon: node.parent_id === null ? '🏢' : '📦',
      };
  }
};
