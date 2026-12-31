import React from 'react';

export interface VariantForm {
  id?: string;
  name: string;
  sku_code: string;
  price: number;
  min_order_qty: number;
  packings: string; // JSON string input
}

export interface SupplierProductFormProps {
  id?: string;
  isEdit: boolean;
  loading: boolean;
  submitting: boolean;
  name: string;
  setName: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;
  brandName: string;
  setBrandName: (v: string) => void;
  category: string;
  setCategory: (v: string) => void;
  isActive: boolean;
  setIsActive: (v: boolean) => void;
  selectedVendor: string;
  setSelectedVendor: (v: string) => void;
  suppliers: Array<{ value: string; label: string }>;
  variants: VariantForm[];
  setVariants: React.Dispatch<React.SetStateAction<VariantForm[]>>;

  // Catalogue alignments
  brandsList: any[];
  categoriesList: any[];
  localAttributesList: any[];
  activeAttributeIds: string[];
  setActiveAttributeIds: React.Dispatch<React.SetStateAction<string[]>>;
  bulkSelectedValues: Record<string, string[]>;
  setBulkSelectedValues: React.Dispatch<React.SetStateAction<Record<string, string[]>>>;
  hasVariants: boolean;
  setHasVariants: (v: boolean) => void;
  showAddAttributeInline: boolean;
  setShowAddAttributeInline: (v: boolean) => void;
  inlineAttrName: string;
  setInlineAttrName: (v: string) => void;
  inlineAttrValues: string;
  setInlineAttrValues: (v: string) => void;

  handleAddVariant: () => void;
  handleRemoveVariant: (index: number) => void;
  handleVariantChange: (index: number, field: keyof VariantForm, value: any) => void;
  handleSubmit: (e: React.FormEvent) => void;
  handleCancel: () => void;
  handleAddAttributeInline: (e: React.MouseEvent) => void;

  // Draft-related
  hasDraft: boolean;
  draftTime: string | null;
  handleRestoreDraft: () => void;
  handleDismissDraft: () => void;
  handleClearForm: () => void;
}
