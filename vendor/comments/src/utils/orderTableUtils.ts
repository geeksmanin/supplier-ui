import { TableData, TableColumn, TableRow } from '../types/table';
import { tableDataToHtml } from './tableHtmlConverter';

export interface OrderItemLine {
  itemName?: string;
  name?: string;
  drugName?: string;
  qty?: number | string;
  quantity?: number | string;
  unit?: string;
  rate?: number | string;
  price?: number | string;
  amount?: number | string;
  total?: number | string;
}

/**
 * Converts order/cart items into a structured TableData.
 */
export function createOrderItemsTableData(items: OrderItemLine[], caption?: string): TableData {
  const columns: TableColumn[] = [
    { id: 'item', header: 'Product Name', width: '50%', align: 'left', type: 'text' },
    { id: 'ordered_qty', header: 'Ordered Qty', width: '25%', align: 'right', type: 'number' },
    { id: 'packed_qty', header: 'Packed Qty', width: '25%', align: 'right', type: 'number' },
  ];

  let totalOrdered = 0;
  let totalPacked = 0;

  const rows: TableRow[] = (items || []).map((item, idx) => {
    const itemName = item.itemName || item.name || item.drugName || (item as any).productName || `Item ${idx + 1}`;
    const qtyVal = Number(item.qty || item.quantity || (item as any).orderedQty || 0);
    const unit = (item.unit || (item as any).uom) ? ` ${item.unit || (item as any).uom}` : '';
    const packedVal = (item as any).packed_qty ?? (item as any).packedQty ?? '';

    totalOrdered += isNaN(qtyVal) ? 0 : qtyVal;
    if (packedVal && !isNaN(Number(packedVal))) {
      totalPacked += Number(packedVal);
    }

    return {
      id: `row_${idx + 1}`,
      cells: {
        item: itemName,
        ordered_qty: `${qtyVal}${unit}`,
        packed_qty: packedVal ? String(packedVal) : '0',
      },
    };
  });

  const totalRow: Record<string, string> = {
    item: 'Total Items',
    ordered_qty: String(totalOrdered),
    packed_qty: String(totalPacked),
  };

  return {
    columns,
    rows,
    caption: caption || 'Order Items & Packing Details',
    totalRow,
  };
}

/**
 * Converts order items directly into standardized chat HTML table markup.
 */
export function createOrderItemsTableHtml(items: OrderItemLine[], caption?: string): string {
  const data = createOrderItemsTableData(items, caption);
  return tableDataToHtml(data);
}
