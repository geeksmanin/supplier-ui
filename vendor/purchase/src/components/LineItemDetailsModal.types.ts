export interface LineItemDetailsData {
  id?: number | string;
  variant_id?: number | string;
  product_id?: number | string;
  sku_code?: string;
  variant_name?: string;
  image_url?: string;
  pack_qty?: number;
  packaging_name?: string;
  packaging_size?: number;
  pass_qty_received?: number;
  fail_qty_received?: number;
  unit_cost?: number;
  line_total?: number;
  remarks?: string;
  metadata?: any;
}

export interface LineItemDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: LineItemDetailsData | null;
  itemIndex?: number;
  isLocked?: boolean;
  onEdit?: (item: LineItemDetailsData, index?: number) => void;
  onOpenVariant?: () => void;
}

export function computeLineItemSummary(item: LineItemDetailsData) {
  const packQty = Number(item.pack_qty || 0);
  const packagingSize = Number(item.packaging_size || 1) > 0 ? Number(item.packaging_size || 1) : 1;
  const packagingName = item.packaging_name || 'Unit';
  const totalUnits = packQty * packagingSize;
  const unitCost = Number(item.unit_cost || 0);
  const lineTotal = item.line_total !== undefined ? Number(item.line_total) : packQty * unitCost;
  const passRecvd = Number(item.pass_qty_received || 0);
  const failRecvd = Number(item.fail_qty_received || 0);
  const pendingUnits = Math.max(0, totalUnits - passRecvd);

  let badge = { label: 'Pending Inward', bg: '#f1f5f9', text: '#475569', border: '#e2e8f0' };
  if (totalUnits > 0 && passRecvd >= totalUnits) {
    badge = { label: 'Fully Received', bg: '#dcfce7', text: '#15803d', border: '#bbf7d0' };
  } else if (passRecvd > 0) {
    badge = { label: 'Partially Received', bg: '#fef9c3', text: '#854d0e', border: '#fef08a' };
  }

  return {
    packQty,
    packagingSize,
    packagingName,
    totalUnits,
    unitCost,
    lineTotal,
    passRecvd,
    failRecvd,
    pendingUnits,
    badge,
  };
}
