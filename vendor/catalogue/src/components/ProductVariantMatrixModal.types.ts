import React from 'react';
import { VoucherLineItem } from '@geeksman/core-ui';

export interface ProductVariantMatrixModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: any;
  onAddVariants: (items: VoucherLineItem[]) => void;
}

export interface VariantRowState {
  id: string;
  name: string;
  sku_code: string;
  attributes: Array<{ name: string; value: string }>;
  mrp: number;
  unit_price: number;
  sale_price: number;
  quantity: number;
  selected: boolean;
  packagings?: any[];
  rawVariant: any;
}

export interface AttributeOptionItem {
  value: string;
  count: number;
  isAvailable: boolean;
}

export interface AttributeFilterMultiSelectProps {
  name: string;
  options: AttributeOptionItem[];
  selectedValues: string[];
  onChange: (newSelected: string[]) => void;
}

export interface ProductVariantMatrixViewProps extends ProductVariantMatrixModalProps {
  matrix: {
    rows: VariantRowState[];
    attributeFilters: Array<{ name: string; allValues: string[] }>;
    activeAttrFilters: Record<string, string[]>;
    setActiveAttrFilters: React.Dispatch<React.SetStateAction<Record<string, string[]>>>;
    searchFilter: string;
    setSearchFilter: (val: string) => void;
    quickFillQty: number;
    setQuickFillQty: (val: number) => void;
    filteredRows: VariantRowState[];
    isDragging: boolean;
    dragValue: number;
    selectedRows: VariantRowState[];
    totalSelectedUnits: number;
    totalEstimatedAmount: number;
    getOptionsForAttribute: (name: string, allValues: string[]) => AttributeOptionItem[];
    handleToggleRow: (id: string) => void;
    handleSelectAllFiltered: (checked: boolean) => void;
    handleQuantityChange: (id: string, qty: number) => void;
    handleRateChange: (id: string, rate: number) => void;
    handleApplyQuickFill: () => void;
    handleDoubleFillDown: (startIdx: number, val: number) => void;
    handleAddAndClose: () => void;
    isRowInDragRange: (idx: number) => boolean;
    isAllFilteredSelected: boolean;
    setDragStartIndex: (idx: number | null) => void;
    setDragCurrentIndex: (idx: number | null) => void;
    setDragValue: (val: number) => void;
    isQuickAddOpen: boolean;
    setIsQuickAddOpen: (open: boolean) => void;
    handleVariantCreated: (newVariant: any) => void;
  };
}

export function extractAttributeName(a: any): string {
  if (!a) return 'Attr';
  if (typeof a.attribute_name === 'string' && a.attribute_name.trim()) return a.attribute_name.trim();
  if (typeof a.name === 'string' && a.name.trim()) return a.name.trim();
  if (a.attribute && typeof a.attribute === 'object') {
    if (typeof a.attribute.name === 'string' && a.attribute.name.trim()) return a.attribute.name.trim();
  }
  if (a.Attribute && typeof a.Attribute === 'object') {
    if (typeof a.Attribute.Name === 'string' && a.Attribute.Name.trim()) return a.Attribute.Name.trim();
  }
  return 'Attr';
}

export function extractAttributeValue(a: any): string {
  if (!a) return '';
  if (typeof a.value === 'string' && a.value.trim()) return a.value.trim();
  if (typeof a.attribute_value === 'string' && a.attribute_value.trim()) return a.attribute_value.trim();
  if (a.attribute_value && typeof a.attribute_value === 'object') {
    const val = a.attribute_value.value ?? a.attribute_value.name ?? a.attribute_value.label;
    if (val !== undefined && val !== null) return String(val).trim();
  }
  if (a.AttributeValue && typeof a.AttributeValue === 'object') {
    const val = a.AttributeValue.Value ?? a.AttributeValue.Name ?? a.AttributeValue.Label;
    if (val !== undefined && val !== null) return String(val).trim();
  }
  if (a.value !== undefined && a.value !== null) {
    if (typeof a.value === 'object') {
      const val = a.value.value ?? a.value.name ?? a.value.label;
      if (val !== undefined && val !== null) return String(val).trim();
    } else {
      return String(a.value).trim();
    }
  }
  if (a.attribute_value_id) return String(a.attribute_value_id).trim();
  return '';
}

export function parseVariantAttributes(v: any): Array<{ name: string; value: string }> {
  const attrsList: Array<{ name: string; value: string }> = [];
  if (!v) return attrsList;

  const rawList = Array.isArray(v.attributes) ? v.attributes : (Array.isArray(v.attribute_values) ? v.attribute_values : null);
  if (rawList) {
    rawList.forEach((a: any) => {
      if (!a) return;
      const name = extractAttributeName(a);
      const val = extractAttributeValue(a);
      attrsList.push({ name, value: val });
    });
  } else if (v.attributes && typeof v.attributes === 'object') {
    Object.entries(v.attributes).forEach(([k, val]) => {
      let vStr = '';
      if (val !== undefined && val !== null) {
        if (typeof val === 'object') {
          const innerVal = (val as any).value ?? (val as any).name ?? (val as any).label;
          vStr = innerVal !== undefined && innerVal !== null ? String(innerVal).trim() : '';
        } else {
          vStr = String(val).trim();
        }
      }
      attrsList.push({ name: String(k).trim() || 'Attr', value: vStr });
    });
  }
  return attrsList;
}
