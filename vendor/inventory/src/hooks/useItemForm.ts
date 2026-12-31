import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient, useToast } from '@geeksman/core-ui';
import { fetchCatalogueProducts } from '@geeksman/catalogue';

export interface CatalogueVariant {
  id: number;
  productName: string;
  skuCode: string;
  barcode?: string;
  attributes: Record<string, string>;
  isBatchTrackingEnabled: boolean;
  isSerialTrackingEnabled: boolean;
}

export interface ItemFormState {
  external_variant_id: string;
  external_source: string;
  sku_code: string;
  barcode: string;
  is_batch_tracking_enabled: boolean;
  is_serial_tracking_enabled: boolean;
  is_expiry_enabled: boolean;
  status: string;
}

export interface ItemFormViewProps {
  formData: ItemFormState;
  filteredVariants: CatalogueVariant[];
  searchQuery: string;
  showDropdown: boolean;
  showDiscardConfirm: boolean;
  onSearchChange: (value: string) => void;
  onDropdownVisibilityChange: (visible: boolean) => void;
  onChange: (fields: Partial<ItemFormState>) => void;
  onSelectVariant: (variant: CatalogueVariant) => void;
  onCancel: () => void;
  onConfirmDiscard: () => void;
  onCancelDiscard: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function useItemForm(): ItemFormViewProps {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [formData, setFormData] = useState<ItemFormState>({
    external_variant_id: '',
    external_source: 'catalogue',
    sku_code: '',
    barcode: '',
    is_batch_tracking_enabled: false,
    is_serial_tracking_enabled: false,
    is_expiry_enabled: false,
    status: 'active',
  });

  const [isDirty, setIsDirty] = useState(false);
  const [variantsList, setVariantsList] = useState<CatalogueVariant[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

  useEffect(() => {
    const loadCatalogueVariants = async () => {
      try {
        const res = await fetchCatalogueProducts({ limit: 100 });
        if (res.data?.data) {
          const flatVariants: CatalogueVariant[] = [];
          res.data.data.forEach((p: any) => {
            if (p.variants && p.variants.length > 0) {
              p.variants.forEach((v: any) => {
                const attrs = (v.attributes || []).reduce((acc: any, attr: any) => {
                  acc[attr.attribute_name || 'attribute'] = attr.value || '';
                  return acc;
                }, {});
                flatVariants.push({
                  id: v.id,
                  productName: p.name,
                  skuCode: v.sku_code || '',
                  barcode: v.barcodes?.[0] || '',
                  attributes: attrs,
                  isBatchTrackingEnabled: !!p.is_batch_tracking_enabled,
                  isSerialTrackingEnabled: !!p.is_serial_tracking_enabled,
                });
              });
            } else {
              flatVariants.push({
                id: p.id,
                productName: p.name,
                skuCode: p.sku_code || '',
                barcode: p.barcodes?.[0] || '',
                attributes: {},
                isBatchTrackingEnabled: !!p.is_batch_tracking_enabled,
                isSerialTrackingEnabled: !!p.is_serial_tracking_enabled,
              });
            }
          });
          setVariantsList(flatVariants);
        }
      } catch (err) {
        console.error('Failed to fetch catalogue variants', err);
      }
    };
    loadCatalogueVariants();
  }, []);

  const filteredVariants = useMemo(() => {
    if (!searchQuery) return variantsList.slice(0, 10);
    const q = searchQuery.toLowerCase();
    return variantsList
      .filter(
        (v) =>
          v.productName.toLowerCase().includes(q) ||
          v.skuCode.toLowerCase().includes(q) ||
          Object.values(v.attributes).some((val) => val.toLowerCase().includes(q))
      )
      .slice(0, 10);
  }, [variantsList, searchQuery]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const navigateBackToList = (highlightedId?: string) => {
    const currentParams = new URLSearchParams(window.location.search);
    if (highlightedId) {
      currentParams.set('highlightedId', highlightedId);
    } else {
      currentParams.delete('highlightedId');
    }
    const searchString = currentParams.toString();
    navigate(`/inventory-items${searchString ? '?' + searchString : ''}`);
  };

  const handleChange = (fields: Partial<ItemFormState>) => {
    setFormData((prev) => ({ ...prev, ...fields }));
    setIsDirty(true);
  };

  const handleSelectVariant = (v: CatalogueVariant) => {
    const attrsStr = Object.entries(v.attributes)
      .map(([key, val]) => `${key}: ${val}`)
      .join(', ');
    const displayLabel = `${v.productName} ${attrsStr ? `(${attrsStr})` : ''} [${v.skuCode || 'No SKU'}]`;

    setSearchQuery(displayLabel);
    setShowDropdown(false);

    setFormData((prev) => ({
      ...prev,
      external_variant_id: String(v.id),
      sku_code: v.skuCode,
      barcode: v.barcode || '',
      is_batch_tracking_enabled: v.isBatchTrackingEnabled,
      is_serial_tracking_enabled: v.isSerialTrackingEnabled,
    }));
    setIsDirty(true);
  };

  const handleCancel = () => {
    if (isDirty) {
      setShowDiscardConfirm(true);
      return;
    }
    navigateBackToList();
  };

  const handleConfirmDiscard = () => {
    setShowDiscardConfirm(false);
    setIsDirty(false);
    navigateBackToList();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.external_variant_id) {
      showToast('Please select a catalogue variant to register', 'error');
      return;
    }

    const payload = {
      external_variant_id: parseInt(formData.external_variant_id, 10),
      external_source: formData.external_source,
      sku_code: formData.sku_code || null,
      barcode: formData.barcode || null,
      is_batch_tracking_enabled: formData.is_batch_tracking_enabled,
      is_serial_tracking_enabled: formData.is_serial_tracking_enabled,
      is_expiry_enabled: formData.is_expiry_enabled,
      status: formData.status,
    };

    try {
      await apiClient.post('/inventory/items', payload);
      showToast('Inventory item registered successfully', 'success');
      setIsDirty(false);
      navigateBackToList(formData.external_variant_id);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to register inventory item', 'error');
    }
  };

  return {
    formData,
    filteredVariants,
    searchQuery,
    showDropdown,
    showDiscardConfirm,
    onSearchChange: (value: string) => {
      setSearchQuery(value);
      setShowDropdown(true);
    },
    onDropdownVisibilityChange: setShowDropdown,
    onChange: handleChange,
    onSelectVariant: handleSelectVariant,
    onCancel: handleCancel,
    onConfirmDiscard: handleConfirmDiscard,
    onCancelDiscard: () => setShowDiscardConfirm(false),
    onSubmit: handleSubmit,
  };
}
