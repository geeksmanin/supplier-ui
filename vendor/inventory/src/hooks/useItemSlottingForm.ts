import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { SelectOption, apiClient, useToast } from '@geeksman/core-ui';
import { fetchLocationsList } from '@geeksman/locations';
import { fetchCatalogueVariants } from '@geeksman/catalogue';
import { ItemSlottingRecord } from './useItemSlotting';

export interface ProductSearchResult {
  variant_id: string;
  sku_code: string;
  variant_name: string;
  current_stock?: number;
}

export interface UseItemSlottingFormOptions {
  isOpen: boolean;
  onClose: () => void;
  mode: 'create' | 'edit';
  initialRecord?: ItemSlottingRecord | null;
  roomOptions: SelectOption[];
  onSave: (
    variantId: string,
    locationId: string,
    slotType: string,
    isDefault: boolean,
    remarks?: string
  ) => Promise<boolean>;
}

export function useItemSlottingForm({
  isOpen,
  onClose,
  mode,
  initialRecord,
  roomOptions,
  onSave,
}: UseItemSlottingFormOptions) {
  const { showToast } = useToast();

  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [selectedSkuCode, setSelectedSkuCode] = useState<string>('');
  const [selectedVariantName, setSelectedVariantName] = useState<string>('');

  const [locationId, setLocationId] = useState<string>('');
  const [slotType, setSlotType] = useState<string>('PRIMARY');
  const [isDefaultPutaway, setIsDefaultPutaway] = useState<boolean>(true);
  const [remarks, setRemarks] = useState<string>('');

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<ProductSearchResult[]>([]);
  const [searching, setSearching] = useState<boolean>(false);
  const [allLocations, setAllLocations] = useState<SelectOption[]>([]);
  const [saving, setSaving] = useState<boolean>(false);

  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch full locations list
  useEffect(() => {
    if (!isOpen) return;

    let active = true;
    fetchLocationsList({ limit: 1000 })
      .then((locs) => {
        if (!active || !Array.isArray(locs)) return;
        const opts = locs
          .filter((l) => l && l.id)
          .map((l) => ({
            value: String(l.id),
            label: `📍 ${l.name || l.code || l.id}`,
          }));
        setAllLocations(opts);
      })
      .catch(() => { });

    return () => {
      active = false;
    };
  }, [isOpen]);

  // Merge accumulated and all fetched storage rooms
  const mergedRoomOptions = useMemo(() => {
    const map = new Map<string, string>();
    roomOptions.forEach((o) => {
      if (o.value) map.set(o.value, o.label);
    });
    allLocations.forEach((o) => {
      if (o.value && !map.has(o.value)) map.set(o.value, o.label);
    });

    const opts: SelectOption[] = [{ value: '', label: 'Select Storage Room / Bin...' }];
    map.forEach((label, val) => {
      opts.push({ value: val, label });
    });
    return opts;
  }, [roomOptions, allLocations]);

  // Reset or initialize values when modal opens
  useEffect(() => {
    if (!isOpen) return;

    if (mode === 'edit' && initialRecord) {
      setSelectedVariantId(initialRecord.variant_id);
      setSelectedSkuCode(initialRecord.sku_code || '');
      setSelectedVariantName(initialRecord.variant_name || `Variant #${initialRecord.variant_id}`);
      setLocationId(initialRecord.location_id);
      setSlotType(initialRecord.slot_type || 'PRIMARY');
      setIsDefaultPutaway(Boolean(initialRecord.is_default_putaway));
      setRemarks(initialRecord.remarks || '');
      setSearchQuery('');
      setSearchResults([]);
    } else {
      setSelectedVariantId('');
      setSelectedSkuCode('');
      setSelectedVariantName('');
      setLocationId('');
      setSlotType('PRIMARY');
      setIsDefaultPutaway(true);
      setRemarks('');
      setSearchQuery('');
      setSearchResults([]);
    }
  }, [isOpen, mode, initialRecord]);

  // Debounced product search
  useEffect(() => {
    if (!isOpen || mode !== 'create' || selectedVariantId) return;

    if (!searchQuery.trim()) {
      setSearchResults([]);
      setSearching(false);
      return;
    }

    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

    debounceTimerRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetchCatalogueVariants({ search: searchQuery.trim(), limit: 15 });
        const items = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []);
        const formatted: ProductSearchResult[] = items.map((it: any) => ({
          variant_id: String(it.variant_id || it.id),
          sku_code: it.sku_code || it.sku || '',
          variant_name: it.name || it.title || it.variant_name || `Variant #${it.variant_id || it.id}`,
          current_stock: Number(it.available_stock ?? it.current_stock ?? it.available_quantity ?? 0),
        }));
        setSearchResults(formatted);
      } catch (err) {
        console.warn('Product search failed:', err);
      } finally {
        setSearching(false);
      }
    }, 280);

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [searchQuery, isOpen, mode, selectedVariantId]);

  const selectProduct = useCallback((prod: ProductSearchResult) => {
    setSelectedVariantId(prod.variant_id);
    setSelectedSkuCode(prod.sku_code);
    setSelectedVariantName(prod.variant_name);
    setSearchQuery('');
    setSearchResults([]);
  }, []);

  const clearSelectedProduct = useCallback(() => {
    setSelectedVariantId('');
    setSelectedSkuCode('');
    setSelectedVariantName('');
    setSearchQuery('');
    setSearchResults([]);
  }, []);

  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      if (e) e.preventDefault();

      if (!selectedVariantId) {
        showToast('Please select a product/variant', 'error');
        return false;
      }
      if (!locationId) {
        showToast('Please select a storage room / bin', 'error');
        return false;
      }

      setSaving(true);
      const ok = await onSave(
        selectedVariantId,
        locationId,
        slotType,
        isDefaultPutaway,
        remarks.trim()
      );
      setSaving(false);

      if (ok) {
        onClose();
        return true;
      }
      return false;
    },
    [selectedVariantId, locationId, slotType, isDefaultPutaway, remarks, onSave, onClose, showToast]
  );

  return {
    selectedVariantId,
    selectedSkuCode,
    selectedVariantName,
    locationId,
    setLocationId,
    slotType,
    setSlotType,
    isDefaultPutaway,
    setIsDefaultPutaway,
    remarks,
    setRemarks,
    searchQuery,
    setSearchQuery,
    searchResults,
    searching,
    saving,
    mergedRoomOptions,
    selectProduct,
    clearSelectedProduct,
    handleSubmit,
  };
}
