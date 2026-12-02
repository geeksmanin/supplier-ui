import { TableData } from '../../types/table';

export interface TablePreset {
  id: string;
  name: string;
  description: string;
  data: TableData;
}

export const ORDER_ITEMS_PRESET: TablePreset = {
  id: 'order_items',
  name: 'Order Items & Qty',
  description: 'Standard product, quantity, unit and price matrix',
  data: {
    columns: [
      { id: 'item', header: 'Item Name', width: '40%', align: 'left', type: 'text' },
      { id: 'qty', header: 'Qty', width: '15%', align: 'right', type: 'number' },
      { id: 'unit', header: 'Unit', width: '15%', align: 'center', type: 'text' },
      { id: 'rate', header: 'Rate', width: '15%', align: 'right', type: 'currency' },
      { id: 'amount', header: 'Amount', width: '15%', align: 'right', type: 'currency' },
    ],
    rows: [
      { id: 'row_1', cells: { item: '', qty: '', unit: '', rate: '', amount: '' } },
      { id: 'row_2', cells: { item: '', qty: '', unit: '', rate: '', amount: '' } },
    ],
  },
};

export const SIMPLE_KEY_VALUE_PRESET: TablePreset = {
  id: 'key_value',
  name: 'Key / Value Details',
  description: 'Two-column specification or attribute list',
  data: {
    columns: [
      { id: 'key', header: 'Property', width: '40%', align: 'left' },
      { id: 'value', header: 'Details', width: '60%', align: 'left' },
    ],
    rows: [
      { id: 'row_1', cells: { key: '', value: '' } },
      { id: 'row_2', cells: { key: '', value: '' } },
    ],
  },
};

export const TABLE_PRESETS: TablePreset[] = [
  ORDER_ITEMS_PRESET,
  SIMPLE_KEY_VALUE_PRESET,
];
