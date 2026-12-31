import type { LocationType, LocationTypeTreeNode, LocationTypeRole } from '../hooks/useLocationTypes';

export const ROLE_CONFIG: Record<
  LocationTypeRole,
  { label: string; bg: string; color: string; border: string; icon: string }
> = {
  FACILITY: {
    label: 'Facility Container',
    bg: '#eff6ff',
    color: '#007AFF',
    border: '#bfdbfe',
    icon: '🏢',
  },
  SELLABLE_STORAGE: {
    label: 'Sellable Storage',
    bg: '#f0fdf4',
    color: '#34C759',
    border: '#bbf7d0',
    icon: '🟢',
  },
  QC_INSPECTION: {
    label: 'QC Inspection',
    bg: '#fffbeb',
    color: '#FF9500',
    border: '#fde68a',
    icon: '🟡',
  },
  DAMAGED_SCRAP: {
    label: 'Damaged & Scrap',
    bg: '#fef2f2',
    color: '#FF3B30',
    border: '#fecaca',
    icon: '🔴',
  },
  GATE_ENTRY: {
    label: 'Gate / Dock',
    bg: '#f5f3ff',
    color: '#5856D6',
    border: '#ddd6fe',
    icon: '🚪',
  },
};

export interface LocationTypeOrgChartProps {
  treeData: LocationTypeTreeNode[];
  expandedNodes: Record<string, boolean>;
  onToggleExpand: (id: string) => void;
  onExpandAll?: () => void;
  onCollapseAll?: () => void;
  onOpenCreate: (parentId?: string) => void;
  onOpenEdit: (item: LocationType) => void;
  onDelete: (id: string) => void;
}

export interface LocationTypeOrgChartViewProps extends LocationTypeOrgChartProps {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
}
