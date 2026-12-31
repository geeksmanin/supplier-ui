import type React from 'react';
import type { VariantSelectOption } from './PricelistList.types';

export interface RuleCreateFormFieldsProps {
  variantId: string;
  setVariantId: (val: string) => void;
  priceLevel: string;
  setPriceLevel: (val: string) => void;
  priceType: string;
  setPriceType: (val: string) => void;
  unitPrice: number;
  setUnitPrice: (val: number) => void;
  markupPercent: number;
  setMarkupPercent: (val: number) => void;
  minQty: number;
  setMinQty: (val: number) => void;
  maxQty: number;
  setMaxQty: (val: number) => void;
  sequence: number;
  setSequence: (val: number) => void;
  variantsList: VariantSelectOption[];
  priceLevelsList: string[];
  isEditing: boolean;
}

export interface RuleCreateDrawerViewProps extends RuleCreateFormFieldsProps {
  loading: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}
