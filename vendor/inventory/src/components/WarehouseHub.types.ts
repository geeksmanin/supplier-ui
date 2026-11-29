export interface WarehouseSummaryMetrics {
  totalGateEntries?: number;
  pendingGateEntries?: number;
  totalGRNs?: number;
  pendingGRNApproval?: number;
  totalLocations?: number;
  totalStockItems?: number;
}

export interface InwardStageCard {
  id: string;
  stageNumber: number;
  title: string;
  subtitle: string;
  description: string;
  path: string;
  actionLabel: string;
  createPath?: string;
  createLabel?: string;
  iconName: string;
  badgeCount?: number;
  accentColor: string;
}
