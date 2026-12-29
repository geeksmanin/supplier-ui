import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { SelectOption, useToast, uploadMediaFile, useShortcutAction, useShortcutScope } from '@geeksman/core-ui';
import { fetchCatalogueVariants as searchVariantsAPI } from '@geeksman/catalogue';
import { AgentProductItem, AgentLocation, StockMovementPayload, StockBreakdownResponse, AgentStockSettings, resolveItemUnit } from './useInventoryAgent';
import { useItemLocations, PutawayResolutionResult } from './useItemLocations';
import { parsePackingString } from './useStockAssistant';

export interface PhotoItem {
  id: string;
  previewUrl: string;
  serverPath: string;
  uploading?: boolean;
  remark?: string;
}

export interface UseStockMovementFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialOperation?: 'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER';
  initialProduct?: AgentProductItem | null;
  productsList?: AgentProductItem[];
  locationsList: AgentLocation[];
  agentSettings?: AgentStockSettings | null;
  isProductLocked?: boolean;
  freezeProductSelection?: boolean;
  isPhotoMandatory?: boolean;
  isBalancePhotoMandatory?: boolean;
  isReferenceMandatory?: boolean;
  isNarrationMandatory?: boolean;
  isOnlyDefaultLocationAllowed?: boolean;
  resolveDefaultLocations?: (
    locations: AgentLocation[],
    op: 'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER',
    product?: AgentProductItem | null
  ) => { sourceId: string; destId: string };
  onFetchLocations?: () => Promise<any>;
  onSearchProducts?: (query: string, locationId?: string) => Promise<AgentProductItem[]>;
  onFetchStockBreakdown?: (variantId: string) => Promise<StockBreakdownResponse | null>;
  onSubmit: (payload: StockMovementPayload & { photo_remarks?: Record<string, string> }) => Promise<{ success: boolean; error?: string }>;
  enableImageEditor?: boolean;
  enableDocumentViewer?: boolean;
  isMobile?: boolean;
}

export function useStockMovementForm({
  isOpen,
  onClose,
  initialOperation = 'STOCK_IN',
  initialProduct = null,
  productsList = [],
  locationsList = [],
  agentSettings = null,
  isProductLocked = false,
  freezeProductSelection = false,
  isPhotoMandatory = false,
  isBalancePhotoMandatory: isBalancePhotoMandatoryProp = false,
  isReferenceMandatory: isReferenceMandatoryProp = false,
  isNarrationMandatory: isNarrationMandatoryProp = false,
  isOnlyDefaultLocationAllowed: isOnlyDefaultLocationAllowedProp = false,
  resolveDefaultLocations: resolveDefaultLocationsProp,
  onFetchLocations,
  onSearchProducts,
  onFetchStockBreakdown,
  onSubmit,
  enableImageEditor = true,
  enableDocumentViewer = true,
  isMobile = false,
}: UseStockMovementFormProps) {
  const { showToast } = useToast();
  const [isCameraModalOpen, setIsCameraModalOpen] = useState(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const pushedRef = useRef(false);

  useShortcutScope('modal:stock-movement', isOpen);
  useShortcutAction('modal.stock_movement.close', () => onCloseRef.current(), {
    scope: 'modal:stock-movement',
    defaultShortcut: 'escape',
    label: 'Close Stock Movement Sheet',
    allowInInput: true,
    enabled: isOpen,
  });

  useEffect(() => {
    if (!isOpen || !isMobile) return;
    pushedRef.current = false;
    const handlePopState = () => {
      pushedRef.current = false;
      onCloseRef.current();
    };
    if (typeof window !== 'undefined') {
      window.history.pushState({ modal: 'stock-movement-sheet' }, '');
      pushedRef.current = true;
      window.addEventListener('popstate', handlePopState);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('popstate', handlePopState);
        if (pushedRef.current && window.history.state && window.history.state.modal === 'stock-movement-sheet') {
          pushedRef.current = false;
          window.history.back();
        }
      }
    };
  }, [isOpen, isMobile]);
  const isValidInitialProduct = Boolean(
    initialProduct &&
    typeof initialProduct === 'object' &&
    !('nativeEvent' in (initialProduct as any)) &&
    !('_reactName' in (initialProduct as any)) &&
    (initialProduct.variant_id || (initialProduct as any).id || initialProduct.variant_name)
  );
  const cleanInitialProduct = isValidInitialProduct ? initialProduct : null;

  const [operation, setOperation] = useState<'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER'>(initialOperation);
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    cleanInitialProduct ? String(cleanInitialProduct.variant_id || (cleanInitialProduct as any).id) : ''
  );
  const [selectedProductEntity, setSelectedProductEntity] = useState<any>(cleanInitialProduct);
  const [breakdown, setBreakdown] = useState<StockBreakdownResponse | null>(null);
  const [qtyMode, setQtyMode] = useState<'FREE_TEXT' | 'MULTIPLIER'>('FREE_TEXT');
  const [freeTextQty, setFreeTextQty] = useState<string>('1');
  const [packCount, setPackCount] = useState<string>('1');
  const [selectedMultiplierKey, setSelectedMultiplierKey] = useState<string>('UNIT');
  const [selectedLocationId, setSelectedLocationId] = useState<string>('');
  const [destinationLocationId, setDestinationLocationId] = useState<string>('');
  const [hasUserSelectedDestLocation, setHasUserSelectedDestLocation] = useState<boolean>(false);
  const handleSetDestinationLocationId = useCallback((id: string) => {
    setHasUserSelectedDestLocation(true);
    setDestinationLocationId(id);
  }, []);
  const [batchCode, setBatchCode] = useState<string>('DEFAULT');
  const [refNumber, setRefNumber] = useState<string>('');
  const [narration, setNarration] = useState<string>('');
  const [photoItems, setPhotoItems] = useState<PhotoItem[]>([]);
  const [balancePhotoItems, setBalancePhotoItems] = useState<PhotoItem[]>([]);
  const [zoomPhoto, setZoomPhoto] = useState<string | null>(null);
  const [editingPhoto, setEditingPhoto] = useState<{
    file: File;
    blobUrl: string;
    type: 'photo' | 'balance_photo';
  } | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const isOnlyDefaultLocationAllowed = Boolean(isOnlyDefaultLocationAllowedProp || agentSettings?.only_default_location_allowed);
  const isReferenceMandatory = Boolean(isReferenceMandatoryProp || agentSettings?.is_reference_mandatory);
  const isNarrationMandatory = Boolean(isNarrationMandatoryProp || agentSettings?.is_narration_mandatory);
  const isBalancePhotoMandatory = Boolean(isBalancePhotoMandatoryProp || agentSettings?.is_balance_photo_mandatory);
  const { locations: allottedLocations, resolvePutaway } = useItemLocations(
    selectedVariantId,
    selectedProductEntity?.sku_code || cleanInitialProduct?.sku_code
  );
  const [resolvedPutaway, setResolvedPutaway] = useState<PutawayResolutionResult | null>(null);

  // Auto-fetch locations if the form is open and locationsList is empty
  useEffect(() => {
    if (isOpen && locationsList.length === 0 && onFetchLocations) {
      onFetchLocations().catch((err) => console.warn('Failed to auto-fetch locations in useStockMovementForm', err));
    }
  }, [isOpen, locationsList.length, onFetchLocations]);

  const selectedProductEntityRef = useRef<any>(selectedProductEntity);
  selectedProductEntityRef.current = selectedProductEntity;

  const findLocationMatch = useCallback(
    (locIdOrCode?: string, locName?: string): AgentLocation | undefined => {
      if (!locIdOrCode && !locName) return undefined;
      const clean = locIdOrCode ? String(locIdOrCode).trim() : '';
      const cleanStripped = clean.replace(/^LOC-/, '');
      const upperName = locName ? String(locName).trim().toUpperCase() : '';

      return locationsList.find((l) => {
        if (!l) return false;
        if (clean && (l.id === clean || l.code === clean)) return true;
        if (cleanStripped && (l.id === cleanStripped || l.code === cleanStripped)) return true;
        if (cleanStripped && (l.id === `LOC-${cleanStripped}` || l.code === `LOC-${cleanStripped}`)) return true;
        if (upperName && (l.name || '').trim().toUpperCase() === upperName) return true;
        return false;
      });
    },
    [locationsList]
  );

  const getMappedDestinationLocation = useCallback((): AgentLocation | undefined => {
    // 1. Tier 1 Resolved Putaway
    if (resolvedPutaway && resolvedPutaway.tier === 'TIER_1_ITEM_DEFAULT' && resolvedPutaway.location_id) {
      const matched = findLocationMatch(resolvedPutaway.location_id, resolvedPutaway.location_name);
      if (matched) return matched;
    }

    // 2. Allotted Locations from slotting
    if (Array.isArray(allottedLocations) && allottedLocations.length > 0) {
      const defaultPutaway =
        allottedLocations.find((l) => l.is_default_putaway) ||
        allottedLocations.find((l) => l.slot_type === 'PRIMARY') ||
        allottedLocations[0];
      if (defaultPutaway?.location_id) {
        const matched = findLocationMatch(defaultPutaway.location_id, defaultPutaway.location_name);
        if (matched) return matched;
      }
    }

    // 3. Product Entity attributes (default_location_id, preferred_location_id, etc.)
    const prod = selectedProductEntityRef.current || initialProduct;
    const prodLocId =
      prod?.default_location_id ||
      prod?.preferred_location_id ||
      prod?.storage_location_id ||
      prod?.location_id;
    if (prodLocId) {
      const matched = findLocationMatch(prodLocId);
      if (matched) return matched;
    }

    return undefined;
  }, [resolvedPutaway, allottedLocations, initialProduct, findLocationMatch]);

  const resolveDefaultLocations = useCallback(
    (op: 'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER') => {
      if (!locationsList || locationsList.length === 0) {
        return { sourceId: '', destId: '' };
      }

      // If parent passed a custom location resolution function, delegate to it
      if (resolveDefaultLocationsProp) {
        return resolveDefaultLocationsProp(locationsList, op, selectedProductEntityRef.current || initialProduct);
      }

      const isDamagedOrScrap = (l: AgentLocation) => {
        const name = (l.name || '').toUpperCase();
        const code = (l.code || '').toUpperCase();
        const role = (l.role || '').toUpperCase();
        return (
          role === 'DAMAGED_SCRAP' ||
          name.includes('DAMAGED') ||
          name.includes('SCRAP') ||
          name.includes('REJECT') ||
          code.includes('DAMAGED') ||
          code.includes('SCRAP')
        );
      };

      const isSellableOrStorage = (l: AgentLocation) => {
        if (isDamagedOrScrap(l)) return false;
        const name = (l.name || '').toUpperCase();
        const code = (l.code || '').toUpperCase();
        const role = (l.role || '').toUpperCase();
        if (role === 'SELLABLE_STORAGE' || l.is_sellable === true) return true;
        if (name.includes('STORAGE') || code.includes('STORAGE')) return true;
        if (name.includes('SELLABLE') || code.includes('SELLABLE')) return true;
        if (name.includes('MAIN') || code.includes('MAIN')) return true;
        if (name.includes('STORE') || code.includes('STORE')) return true;
        if (name.includes('WAREHOUSE') || code.includes('WH')) return true;
        return false;
      };

      // 1. Storage Location (sellable): prioritize agentSettings, then explicit sellable/storage, then first non-damaged location
      const defaultStorage =
        (agentSettings?.default_storage_location_id &&
          !isDamagedOrScrap(
            locationsList.find(
              (l) =>
                l.id === agentSettings.default_storage_location_id ||
                l.code === agentSettings.default_storage_location_id
            ) || ({} as any)
          ) &&
          locationsList.find(
            (l) =>
              l.id === agentSettings.default_storage_location_id ||
              l.code === agentSettings.default_storage_location_id
          )) ||
        locationsList.find(isSellableOrStorage) ||
        locationsList.find((l) => !isDamagedOrScrap(l)) ||
        locationsList[0];

      // 2. Secondary Location for Transfers (e.g. QC, Gate, Dock, or non-storage)
      const defaultAlt =
        (agentSettings?.default_qc_location_id && locationsList.find((l) => l.id === agentSettings.default_qc_location_id)) ||
        (agentSettings?.default_gate_location_id && locationsList.find((l) => l.id === agentSettings.default_gate_location_id)) ||
        locationsList.find((l) => l.id !== defaultStorage?.id && !isDamagedOrScrap(l)) ||
        locationsList.find((l) => l.id !== defaultStorage?.id) ||
        locationsList[0];

      if (op === 'STOCK_IN') {
        // Priority 1: Destination mapped location (allotted slotting / product default)
        const mapped = getMappedDestinationLocation();
        return { sourceId: '', destId: mapped?.id || defaultStorage?.id || '' };
      } else if (op === 'STOCK_OUT') {
        // Outward is deducted FROM storage
        return { sourceId: defaultStorage?.id || '', destId: '' };
      } else {
        // Transfer is FROM storage TO another location
        return { sourceId: defaultStorage?.id || '', destId: defaultAlt?.id || '' };
      }
    },
    [locationsList, agentSettings, resolveDefaultLocationsProp, initialProduct, getMappedDestinationLocation]
  );

  // Identify the configured root sellable storage
  const rootStorageLoc = useMemo(() => {
    const isDamagedOrScrap = (l: AgentLocation) => {
      const name = (l.name || '').toUpperCase();
      const code = (l.code || '').toUpperCase();
      const role = (l.role || '').toUpperCase();
      return (
        role === 'DAMAGED_SCRAP' ||
        name.includes('DAMAGED') ||
        name.includes('SCRAP') ||
        name.includes('REJECT') ||
        code.includes('DAMAGED') ||
        code.includes('SCRAP')
      );
    };

    return (
      (agentSettings?.default_storage_location_id &&
        !isDamagedOrScrap(
          locationsList.find(
            (l) =>
              l.id === agentSettings.default_storage_location_id ||
              l.code === agentSettings.default_storage_location_id
          ) || ({} as any)
        ) &&
        locationsList.find(
          (l) =>
            l.id === agentSettings.default_storage_location_id ||
            l.code === agentSettings.default_storage_location_id
        )) ||
      locationsList.find((l) => {
        if (isDamagedOrScrap(l)) return false;
        const role = (l.role || '').toUpperCase();
        const name = (l.name || '').toUpperCase();
        const code = (l.code || '').toUpperCase();
        return (
          role === 'SELLABLE_STORAGE' ||
          l.is_sellable === true ||
          name.includes('STORAGE') ||
          code.includes('STORAGE')
        );
      }) ||
      locationsList.find((l) => !isDamagedOrScrap(l)) ||
      locationsList[0]
    );
  }, [locationsList, agentSettings]);

  const handleOperationChange = useCallback(
    (newOp: 'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER') => {
      setOperation(newOp);
      setHasUserSelectedDestLocation(false);
      const { sourceId, destId } = resolveDefaultLocations(newOp);
      setSelectedLocationId(sourceId);
      setDestinationLocationId(destId);
    },
    [resolveDefaultLocations]
  );

  const prevOpenRef = useRef(false);
  const prevInitialProductRef = useRef<any>(initialProduct);

  useEffect(() => {
    const justOpened = isOpen && !prevOpenRef.current;
    const initialProductChanged = isOpen && initialProduct !== prevInitialProductRef.current;
    prevOpenRef.current = isOpen;
    prevInitialProductRef.current = initialProduct;

    if (justOpened || initialProductChanged) {
      setOperation(initialOperation);
      const targetProd = initialProduct || null;
      const cleanVId = targetProd ? String(targetProd.variant_id || (targetProd as any).id || (targetProd as any).sku_code || '') : '';
      setSelectedVariantId(cleanVId);
      setSelectedProductEntity(targetProd || null);
      setQtyMode('FREE_TEXT');
      setFreeTextQty('1');
      setPackCount('1');
      setSelectedMultiplierKey('UNIT');
      setBatchCode('DEFAULT');
      setRefNumber('');
      setNarration('');
      // Revoke any existing object URLs to free memory
      photoItems.forEach((p) => {
        if (p.previewUrl?.startsWith('blob:')) {
          try {
            URL.revokeObjectURL(p.previewUrl);
          } catch { }
        }
      });
      setPhotoItems([]);
      balancePhotoItems.forEach((p) => {
        if (p.previewUrl?.startsWith('blob:')) {
          try {
            URL.revokeObjectURL(p.previewUrl);
          } catch { }
        }
      });
      setBalancePhotoItems([]);
      setZoomPhoto(null);

      const { sourceId, destId } = resolveDefaultLocations(initialOperation);
      setSelectedLocationId(sourceId);
      setHasUserSelectedDestLocation(false);
      setDestinationLocationId(destId);
    }
  }, [isOpen, initialOperation, initialProduct, resolveDefaultLocations]);

  // Reactive default location resolver when locationsList is populated or changes
  useEffect(() => {
    if (!isOpen) return;
    if (!selectedLocationId && locationsList && locationsList.length > 0) {
      const { sourceId, destId } = resolveDefaultLocations(operation);
      if (sourceId) setSelectedLocationId(sourceId);
      if (destId && !destinationLocationId) setDestinationLocationId(destId);
    }
  }, [isOpen, locationsList, operation, selectedLocationId, destinationLocationId, resolveDefaultLocations]);

  // Fetch 5-location stock breakdown for live quantities
  useEffect(() => {
    if (!isOpen || !selectedVariantId) {
      setBreakdown(null);
      return;
    }
    let cancelled = false;
    if (onFetchStockBreakdown) {
      onFetchStockBreakdown(selectedVariantId)
        .then((data) => {
          if (!cancelled) setBreakdown(data);
        })
        .catch(() => {
          if (!cancelled) setBreakdown(null);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [isOpen, selectedVariantId, onFetchStockBreakdown]);

  // Priority 1: When allottedLocations loads or changes for STOCK_IN, auto-select the mapped destination location if user has not picked one
  useEffect(() => {
    if (!isOpen || operation !== 'STOCK_IN' || hasUserSelectedDestLocation) return;
    const mapped = getMappedDestinationLocation();
    if (mapped) {
      setDestinationLocationId(mapped.id);
    }
  }, [isOpen, operation, allottedLocations, getMappedDestinationLocation, hasUserSelectedDestLocation]);

  // Refs keep callback dependencies out of the network putaway resolution effect (prevents fetch loops on setResolvedPutaway)
  const findLocationMatchRef = useRef(findLocationMatch);
  findLocationMatchRef.current = findLocationMatch;
  const getMappedDestinationLocationRef = useRef(getMappedDestinationLocation);
  getMappedDestinationLocationRef.current = getMappedDestinationLocation;
  const rootStorageLocRef = useRef(rootStorageLoc);
  rootStorageLocRef.current = rootStorageLoc;
  const hasUserSelectedDestLocationRef = useRef(hasUserSelectedDestLocation);
  hasUserSelectedDestLocationRef.current = hasUserSelectedDestLocation;

  const selectedSkuCode = selectedProductEntity?.sku_code ? String(selectedProductEntity.sku_code) : '';

  // Auto-resolve 3-tier default destination location for STOCK_IN
  useEffect(() => {
    if (!isOpen || (!selectedVariantId && !selectedSkuCode) || operation !== 'STOCK_IN' || hasUserSelectedDestLocationRef.current) {
      return;
    }
    let cancelled = false;
    const vLookup = selectedSkuCode || selectedVariantId;
    resolvePutaway(vLookup).then(async (result) => {
      let finalResult = result;
      // If Tier 3 fallback and we have an alternate ID, query alternate ID
      if ((!result || result.tier === 'TIER_3_BRANCH_STORAGE') && selectedVariantId && selectedVariantId !== vLookup) {
        const altResult = await resolvePutaway(selectedVariantId);
        if (altResult && altResult.tier !== 'TIER_3_BRANCH_STORAGE') {
          finalResult = altResult;
        }
      }
      if (cancelled || !finalResult) return;
      setResolvedPutaway(finalResult);
      if (hasUserSelectedDestLocationRef.current) return;

      // Priority 1: Explicit item default putaway location takes top precedence
      if (finalResult.tier === 'TIER_1_ITEM_DEFAULT' && finalResult.location_id) {
        const matched = findLocationMatchRef.current(finalResult.location_id, finalResult.location_name);
        if (matched) {
          setDestinationLocationId(matched.id);
          return;
        }
      }

      // If mapped location already found from allottedLocations or product entity, DO NOT overwrite with Tier 2 or Tier 3
      const mapped = getMappedDestinationLocationRef.current();
      if (mapped) {
        setDestinationLocationId(mapped.id);
        return;
      }

      // Priority 2: Tier 2 active stock location
      if (finalResult.tier === 'TIER_2_ACTIVE_STOCK' && finalResult.location_id) {
        const matched = findLocationMatchRef.current(finalResult.location_id, finalResult.location_name);
        if (matched) {
          setDestinationLocationId(matched.id);
          return;
        }
      }

      // Priority 3: Fallback to root warehouse storage
      if (rootStorageLocRef.current) {
        setDestinationLocationId(rootStorageLocRef.current.id);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen, selectedVariantId, selectedSkuCode, operation, resolvePutaway]);

  const packingData = useMemo(() => {
    const prod = selectedProductEntity || initialProduct;
    const rawPackingStr = (typeof (prod as any)?.packings === 'string' ? (prod as any).packings : '') ||
      (prod as any)?.packing ||
      (prod as any)?.Packing ||
      (prod as any)?.custom_fields?.Packing ||
      '';
    return parsePackingString(rawPackingStr);
  }, [selectedProductEntity, initialProduct]);

  const unitName = (
    (selectedProductEntity?.unit && selectedProductEntity.unit.toLowerCase() !== 'units' ? selectedProductEntity.unit : null) ||
    ((selectedProductEntity as any)?.base_unit && (selectedProductEntity as any).base_unit.toLowerCase() !== 'units' ? (selectedProductEntity as any).base_unit : null) ||
    (selectedProductEntity?.unit_name && selectedProductEntity.unit_name.toLowerCase() !== 'units' ? selectedProductEntity.unit_name : null) ||
    (initialProduct?.unit && initialProduct.unit.toLowerCase() !== 'units' ? initialProduct.unit : null) ||
    ((initialProduct as any)?.base_unit && (initialProduct as any).base_unit.toLowerCase() !== 'units' ? (initialProduct as any).base_unit : null) ||
    (initialProduct?.unit_name && initialProduct.unit_name.toLowerCase() !== 'units' ? initialProduct.unit_name : null) ||
    packingData.baseUnit ||
    selectedProductEntity?.unit ||
    (selectedProductEntity as any)?.base_unit ||
    selectedProductEntity?.unit_name ||
    initialProduct?.unit ||
    (initialProduct as any)?.base_unit ||
    initialProduct?.unit_name ||
    'Units'
  );

  const sourceBalance = useMemo(() => {
    if (!selectedLocationId) return selectedProductEntity?.available_quantity ?? 0;
    if (breakdown?.locations?.[selectedLocationId]?.balance !== undefined) {
      return breakdown.locations[selectedLocationId].balance;
    }
    const loc = locationsList.find((l) => l.id === selectedLocationId);
    if (loc?.name.toUpperCase().includes('STORAGE') && breakdown?.storage !== undefined) {
      return breakdown.storage;
    }
    return selectedProductEntity?.available_quantity ?? 0;
  }, [breakdown, selectedLocationId, selectedProductEntity, locationsList]);

  const destBalance = useMemo(() => {
    if (!destinationLocationId) return 0;
    if (breakdown?.locations?.[destinationLocationId]?.balance !== undefined) {
      return breakdown.locations[destinationLocationId].balance;
    }
    return 0;
  }, [breakdown, destinationLocationId]);

  const totalAvailableStock = useMemo(() => {
    if (breakdown?.total_stock !== undefined) return breakdown.total_stock;
    return selectedProductEntity?.available_quantity ?? 0;
  }, [breakdown, selectedProductEntity]);

  // Search catalogue variants
  const fetchCatalogueVariants = useCallback(async (query: string): Promise<any[]> => {
    try {
      if (onSearchProducts) {
        const results = await onSearchProducts(query, selectedLocationId);
        if (Array.isArray(results) && results.length > 0) {
          return results;
        }
      }

      // Authoritative backend search across all catalogue variants
      if (query && query.trim()) {
        const catRes = await searchVariantsAPI({ search: query.trim(), limit: 50 });
        const catData = Array.isArray(catRes?.data) ? catRes.data : (Array.isArray(catRes) ? catRes : []);
        if (catData.length > 0) {
          return catData.map((item: any) => {
            const vId = String(item.id || item.variant_id || '');
            let parsedPackings: any[] = [];
            if (Array.isArray(item.packings)) {
              parsedPackings = item.packings;
            } else if (typeof item.packings === 'string' && item.packings.trim()) {
              try {
                parsedPackings = JSON.parse(item.packings);
              } catch { }
            }
            return {
              id: vId,
              variant_id: vId,
              variant_name: item.name || item.title || item.variant_name || `Variant #${vId}`,
              sku_code: item.sku_code || item.sku || '',
              barcode: item.barcode || (Array.isArray(item.barcodes) ? item.barcodes[0] : '') || '',
              available_quantity: Number(item.available_stock ?? item.available_quantity ?? 0),
              unit: item.unit || item.base_unit || item.unit_name || item.uom || 'Units',
              base_unit: item.base_unit || item.unit || item.unit_name || item.uom || 'Units',
              unit_name: item.unit || item.base_unit || item.unit_name || item.uom || 'Units',
              packings: parsedPackings,
            };
          });
        }
      }

      // Local fallback from productsList
      const q = query.toLowerCase().trim();
      return productsList
        .filter((p) => !q || p.variant_name.toLowerCase().includes(q) || (p.sku_code && p.sku_code.toLowerCase().includes(q)))
        .map((p) => {
          const u = (p as any).unit || (p as any).base_unit || p.unit_name || (p as any).uom || 'Units';
          return {
            id: String(p.variant_id),
            variant_id: String(p.variant_id),
            variant_name: p.variant_name,
            sku_code: p.sku_code,
            barcode: p.barcode,
            available_quantity: p.available_quantity,
            unit: u,
            base_unit: u,
            unit_name: u,
            packings: p.packings || [],
          };
        });
    } catch (err) {
      console.warn('Search error in stock movement sheet:', err);
      return [];
    }
  }, [onSearchProducts, selectedLocationId, productsList]);

  // For STOCK_OUT, check children and great-children of Sellable Storage for active stock
  useEffect(() => {
    if (!isOpen || operation !== 'STOCK_OUT' || !breakdown?.locations || !rootStorageLoc) return;

    const currentBal = breakdown.locations[selectedLocationId]?.balance ?? 0;
    if (currentBal > 0) return;

    const rootIds = new Set([rootStorageLoc.id, rootStorageLoc.code].filter(Boolean));
    const children = locationsList.filter(
      (l) => l.id !== rootStorageLoc.id && l.parent_id && rootIds.has(l.parent_id)
    );
    const childIds = new Set(children.flatMap((c) => [c.id, c.code]).filter(Boolean));
    const grandchildren = locationsList.filter(
      (l) =>
        l.id !== rootStorageLoc.id &&
        !rootIds.has(l.id) &&
        l.parent_id &&
        childIds.has(l.parent_id)
    );

    const descendants = [...children, ...grandchildren];
    let bestLoc: AgentLocation | null = null;
    let maxBal = 0;

    descendants.forEach((l) => {
      const b = breakdown.locations[l.id]?.balance ?? 0;
      if (b > maxBal) {
        maxBal = b;
        bestLoc = l;
      }
    });

    if (bestLoc) {
      setSelectedLocationId(bestLoc.id);
    }
  }, [isOpen, operation, breakdown, selectedLocationId, rootStorageLoc, locationsList]);

  // For STOCK_IN, if putaway wasn't explicitly assigned to a room, check if product has active stock in children/grandchildren
  useEffect(() => {
    if (!isOpen || operation !== 'STOCK_IN' || !breakdown?.locations || !rootStorageLoc || hasUserSelectedDestLocation) return;

    // Never overwrite an explicit item-mapped destination location with active stock
    if (getMappedDestinationLocation()) return;
    if (resolvedPutaway && resolvedPutaway.tier === 'TIER_1_ITEM_DEFAULT') return;

    const rootIds = new Set([rootStorageLoc.id, rootStorageLoc.code].filter(Boolean));
    const children = locationsList.filter(
      (l) => l.id !== rootStorageLoc.id && l.parent_id && rootIds.has(l.parent_id)
    );
    const childIds = new Set(children.flatMap((c) => [c.id, c.code]).filter(Boolean));
    const grandchildren = locationsList.filter(
      (l) =>
        l.id !== rootStorageLoc.id &&
        !rootIds.has(l.id) &&
        l.parent_id &&
        childIds.has(l.parent_id)
    );

    const descendants = [...children, ...grandchildren];
    let bestLoc: AgentLocation | null = null;
    let maxBal = 0;

    descendants.forEach((l) => {
      const b = breakdown.locations[l.id]?.balance ?? 0;
      if (b > maxBal) {
        maxBal = b;
        bestLoc = l;
      }
    });

    if (bestLoc && destinationLocationId === rootStorageLoc.id) {
      setDestinationLocationId(bestLoc.id);
    }
  }, [isOpen, operation, breakdown, resolvedPutaway, destinationLocationId, rootStorageLoc, locationsList, getMappedDestinationLocation]);

  const locationOptions: SelectOption[] = useMemo(() => {
    if (!rootStorageLoc) {
      return locationsList.map((l) => ({
        value: l.id,
        label: `📍 ${l.name}`,
      }));
    }

    // Strict Allotted Location Only Policy for Stock In & Stock Out
    if (isOnlyDefaultLocationAllowed && (operation === 'STOCK_IN' || operation === 'STOCK_OUT')) {
      const allottedSet = new Set<string>();
      (allottedLocations || []).forEach((al) => {
        if (al.location_id) allottedSet.add(al.location_id.replace(/^LOC-/, ''));
        if (al.location_code) allottedSet.add(al.location_code.replace(/^LOC-/, ''));
        if (al.location_name) {
          const match = locationsList.find((l) => l.name.toUpperCase() === al.location_name?.toUpperCase());
          if (match) allottedSet.add(match.id);
        }
      });

      if (resolvedPutaway && (resolvedPutaway.tier === 'TIER_1_ITEM_DEFAULT' || allottedSet.size === 0)) {
        if (resolvedPutaway.location_id) allottedSet.add(resolvedPutaway.location_id.replace(/^LOC-/, ''));
        if (resolvedPutaway.location_code) allottedSet.add(resolvedPutaway.location_code.replace(/^LOC-/, ''));
        if (resolvedPutaway.location_name) {
          const match = locationsList.find((l) => l.name.toUpperCase() === resolvedPutaway.location_name?.toUpperCase());
          if (match) allottedSet.add(match.id);
        }
      }

      let filtered = locationsList.filter((l) => allottedSet.has(l.id) || allottedSet.has(l.code));
      if (filtered.length === 0) {
        filtered = [rootStorageLoc];
      }

      return filtered.map((l) => {
        const bal = breakdown?.locations?.[l.id]?.balance;
        const balText = bal !== undefined ? ` (${bal} ${unitName})` : '';
        const isDefault =
          resolvedPutaway?.location_id === l.id ||
          resolvedPutaway?.location_code === l.code ||
          resolvedPutaway?.location_name?.toUpperCase() === l.name?.toUpperCase();
        const tag = isDefault ? ' ⭐ [Default Putaway]' : ' ⭐ [Allotted]';
        return {
          value: l.id,
          label: `📍 ${l.name}${tag}${balText}`,
        };
      });
    }

    const rootIds = new Set([rootStorageLoc.id, rootStorageLoc.code].filter(Boolean));
    const children = locationsList.filter(
      (l) => l.id !== rootStorageLoc.id && l.parent_id && rootIds.has(l.parent_id)
    );
    const childIds = new Set(children.flatMap((c) => [c.id, c.code]).filter(Boolean));
    const grandchildren = locationsList.filter(
      (l) =>
        l.id !== rootStorageLoc.id &&
        !rootIds.has(l.id) &&
        l.parent_id &&
        childIds.has(l.parent_id)
    );

    const handledIds = new Set([
      rootStorageLoc.id,
      ...children.map((c) => c.id),
      ...grandchildren.map((g) => g.id),
    ]);

    const otherLocations = locationsList.filter((l) => !handledIds.has(l.id));

    const buildLabel = (l: AgentLocation, prefix: string, icon: string) => {
      const bal = breakdown?.locations?.[l.id]?.balance;
      const balText = bal !== undefined ? ` (${bal} ${unitName})` : '';
      const cleanLocId = (l.id || '').replace(/^LOC-/, '');
      const isAllottedDefault = allottedLocations?.some(
        (al) =>
          al.is_default_putaway &&
          (al.location_id === l.id || al.location_id?.replace(/^LOC-/, '') === cleanLocId || al.location_code === l.code)
      );
      const isAllottedMapped = allottedLocations?.some(
        (al) =>
          al.location_id === l.id || al.location_id?.replace(/^LOC-/, '') === cleanLocId || al.location_code === l.code
      );
      const isDefault =
        (resolvedPutaway?.tier === 'TIER_1_ITEM_DEFAULT' &&
          (resolvedPutaway?.location_id === l.id ||
            resolvedPutaway?.location_code === l.code ||
            (resolvedPutaway?.location_id || '').replace(/^LOC-/, '') === cleanLocId)) ||
        isAllottedDefault;
      const defaultTag =
        isDefault && operation === 'STOCK_IN'
          ? ' ⭐ [Default Putaway]'
          : isAllottedMapped && operation === 'STOCK_IN'
            ? ' ⭐ [Mapped]'
            : '';
      return `${prefix}${icon} ${l.name}${defaultTag}${balText}`;
    };

    const options: SelectOption[] = [];

    // 1. Root Storage
    options.push({
      value: rootStorageLoc.id,
      label: buildLabel(rootStorageLoc, '', '🏢'),
    });

    // 2. Child Rooms and Grandchild Bins
    children.forEach((c) => {
      options.push({
        value: c.id,
        label: buildLabel(c, '  └ ', '🚪'),
      });

      const gList = grandchildren.filter(
        (g) => g.parent_id === c.id || g.parent_id === c.code
      );
      gList.forEach((g) => {
        options.push({
          value: g.id,
          label: buildLabel(g, '    └ ', '📦'),
        });
      });
    });

    // 3. Other areas (Dock, QC, Damaged, Transit)
    otherLocations.forEach((o) => {
      options.push({
        value: o.id,
        label: buildLabel(o, '', '📍'),
      });
    });

    return options;
  }, [locationsList, rootStorageLoc, breakdown, unitName, resolvedPutaway, operation, isOnlyDefaultLocationAllowed, allottedLocations]);

  // When restricted to allotted locations, automatically snap selected ID to first allotted option if current selection is invalid
  useEffect(() => {
    if (!isOpen || !isOnlyDefaultLocationAllowed || locationOptions.length === 0) return;
    if (operation === 'STOCK_IN') {
      const exists = locationOptions.some((o) => o.value === destinationLocationId);
      if (!exists && locationOptions[0]) {
        setDestinationLocationId(String(locationOptions[0].value));
      }
    } else if (operation === 'STOCK_OUT') {
      const exists = locationOptions.some((o) => o.value === selectedLocationId);
      if (!exists && locationOptions[0]) {
        setSelectedLocationId(String(locationOptions[0].value));
      }
    }
  }, [isOpen, isOnlyDefaultLocationAllowed, operation, locationOptions, destinationLocationId, selectedLocationId]);

  const availableMultipliers = useMemo(() => {
    const prod = selectedProductEntity || initialProduct;
    let packings: any[] = [];
    if (Array.isArray(prod?.packings)) {
      packings = prod.packings;
    } else if (typeof prod?.packings === 'string' && prod.packings.trim()) {
      try {
        packings = JSON.parse(prod.packings);
      } catch { }
    }

    const rawPackingStr = (typeof (prod as any)?.packings === 'string' ? (prod as any).packings : '') ||
      (prod as any)?.packing ||
      (prod as any)?.Packing ||
      (prod as any)?.custom_fields?.Packing ||
      '';
    const parsed = parsePackingString(rawPackingStr);
    const effectivePackings = (Array.isArray(packings) && packings.length > 0) ? packings : parsed.packings;

    const list: Array<{ key: string; name: string; size: number }> = [];

    if (Array.isArray(effectivePackings) && effectivePackings.length > 0) {
      effectivePackings.forEach((p: any, idx: number) => {
        const size = Number(p.size || p.quantity || 1);
        const name = String(p.name || p.packing || '').trim();
        if (size > 0 && name) {
          list.push({
            key: `pack-${idx}-${name}-${size}`,
            name: size === 1 ? name : `${name} (${size})`,
            size: size,
          });
        }
      });
      // Sort ascending by pack size
      list.sort((a, b) => a.size - b.size);
    }

    const resolvedBaseUnit = (
      ((prod as any)?.unit && (prod as any).unit.toLowerCase() !== 'units' ? (prod as any).unit : null) ||
      ((prod as any)?.base_unit && (prod as any).base_unit.toLowerCase() !== 'units' ? (prod as any).base_unit : null) ||
      ((prod as any)?.unit_name && (prod as any).unit_name.toLowerCase() !== 'units' ? (prod as any).unit_name : null) ||
      ((initialProduct as any)?.unit && (initialProduct as any).unit.toLowerCase() !== 'units' ? (initialProduct as any).unit : null) ||
      ((initialProduct as any)?.base_unit && (initialProduct as any).base_unit.toLowerCase() !== 'units' ? (initialProduct as any).base_unit : null) ||
      (initialProduct?.unit_name && initialProduct.unit_name.toLowerCase() !== 'units' ? initialProduct.unit_name : null) ||
      parsed.baseUnit ||
      (prod as any)?.unit ||
      (prod as any)?.base_unit ||
      (prod as any)?.unit_name ||
      initialProduct?.unit ||
      (initialProduct as any)?.base_unit ||
      initialProduct?.unit_name ||
      'Units'
    );

    // If no size 1 base unit exists in packings, ensure base unit is present
    const hasBaseUnit = list.some((item) => item.size === 1);
    if (!hasBaseUnit) {
      list.unshift({
        key: 'UNIT',
        name: resolvedBaseUnit,
        size: 1,
      });
    }

    // Deduplicate by key or size if names match
    const uniqueList: Array<{ key: string; name: string; size: number }> = [];
    const seen = new Set<string>();
    for (const item of list) {
      const k = `${item.size}-${item.name}`;
      if (!seen.has(k)) {
        seen.add(k);
        uniqueList.push(item);
      }
    }

    return uniqueList.length > 0 ? uniqueList : [{ key: 'UNIT', name: resolvedBaseUnit, size: 1 }];
  }, [selectedProductEntity, initialProduct]);

  useEffect(() => {
    if (availableMultipliers.length > 0) {
      const exists = availableMultipliers.some((m) => m.key === selectedMultiplierKey);
      if (!exists) {
        setSelectedMultiplierKey(availableMultipliers[0].key);
      }
    }
  }, [availableMultipliers, selectedMultiplierKey]);

  const activeMultiplier = useMemo(() => {
    return availableMultipliers.find((m) => m.key === selectedMultiplierKey) || availableMultipliers[0];
  }, [availableMultipliers, selectedMultiplierKey]);

  // Total computed movement quantity
  const computedTotalQuantity = useMemo(() => {
    const rawVal = qtyMode === 'FREE_TEXT' ? freeTextQty : packCount;
    if (!rawVal || rawVal.trim() === '') {
      return 0;
    }
    const num = parseFloat(rawVal);
    if (isNaN(num) || num <= 0) {
      return 0;
    }
    if (qtyMode === 'FREE_TEXT') {
      return num;
    }
    const multSize = activeMultiplier?.size || 1;
    return num * multSize;
  }, [qtyMode, freeTextQty, packCount, activeMultiplier]);

  const handleStepQty = (delta: number) => {
    if (qtyMode === 'FREE_TEXT') {
      const cur = parseFloat(freeTextQty) || 0;
      const next = Math.max(0, cur + delta);
      setFreeTextQty(next === 0 ? '' : String(next));
    } else {
      const cur = parseFloat(packCount) || 0;
      const next = Math.max(0, cur + delta);
      setPackCount(next === 0 ? '' : String(next));
    }
  };

  const handlePhotoUpload = async (eOrFile: React.ChangeEvent<HTMLInputElement> | File) => {
    let files: File[] = [];
    if (eOrFile instanceof File) {
      files = [eOrFile];
    } else if (eOrFile && 'target' in eOrFile && eOrFile.target.files) {
      files = Array.from(eOrFile.target.files);
      eOrFile.target.value = '';
    }
    if (files.length === 0) return;

    if (enableImageEditor !== false && files[0]) {
      const file = files[0];
      setEditingPhoto({
        file,
        blobUrl: URL.createObjectURL(file),
        type: 'photo',
      });
      return;
    }

    for (const file of files) {
      const localPreview = URL.createObjectURL(file);
      const tempId = `photo-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

      setPhotoItems((prev) => [
        ...prev,
        {
          id: tempId,
          previewUrl: localPreview,
          serverPath: '',
          uploading: true,
        },
      ]);

      const compressionOpts = {
        maxSizeKB: agentSettings?.image_max_size_kb || 100,
        format: (agentSettings?.image_format === 'webp' || !agentSettings?.image_format ? 'image/webp' : 'image/jpeg') as any,
      };

      uploadMediaFile(file, 'stock', { compression: compressionOpts })
        .then((uploadedUrl) => {
          if (uploadedUrl) {
            setPhotoItems((prev) =>
              prev.map((item) =>
                item.id === tempId ? { ...item, serverPath: uploadedUrl, uploading: false } : item
              )
            );
          } else {
            setPhotoItems((prev) =>
              prev.map((item) =>
                item.id === tempId ? { ...item, uploading: false } : item
              )
            );
          }
        })
        .catch((err) => {
          console.warn('Photo media upload failed:', err);
          showToast('Failed to upload photo proof. Please try again.', 'error');
          setPhotoItems((prev) =>
            prev.map((item) =>
              item.id === tempId ? { ...item, uploading: false } : item
            )
          );
        });
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotoItems((prev) => {
      const target = prev[index];
      if (target?.previewUrl?.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(target.previewUrl);
        } catch { }
      }
      return prev.filter((_, idx) => idx !== index);
    });
  };

  const handlePhotoRemarkChange = (index: number, remark: string, isBalance?: boolean) => {
    const setter = isBalance ? setBalancePhotoItems : setPhotoItems;
    setter((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, remark } : item))
    );
  };

  const handleBalancePhotoUpload = async (eOrFile: React.ChangeEvent<HTMLInputElement> | File) => {
    let files: File[] = [];
    if (eOrFile instanceof File) {
      files = [eOrFile];
    } else if (eOrFile && 'target' in eOrFile && eOrFile.target.files) {
      files = Array.from(eOrFile.target.files);
      eOrFile.target.value = '';
    }
    if (files.length === 0) return;

    if (enableImageEditor !== false && files[0]) {
      const file = files[0];
      setEditingPhoto({
        file,
        blobUrl: URL.createObjectURL(file),
        type: 'balance_photo',
      });
      return;
    }

    for (const file of files) {
      const localPreview = URL.createObjectURL(file);
      const tempId = `bal-photo-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

      setBalancePhotoItems((prev) => [
        ...prev,
        {
          id: tempId,
          previewUrl: localPreview,
          serverPath: '',
          uploading: true,
        },
      ]);

      const compressionOpts = {
        maxSizeKB: agentSettings?.image_max_size_kb || 100,
        format: (agentSettings?.image_format === 'webp' || !agentSettings?.image_format ? 'image/webp' : 'image/jpeg') as any,
      };

      uploadMediaFile(file, 'stock', { compression: compressionOpts })
        .then((uploadedUrl) => {
          if (uploadedUrl) {
            setBalancePhotoItems((prev) =>
              prev.map((item) =>
                item.id === tempId ? { ...item, serverPath: uploadedUrl, uploading: false } : item
              )
            );
          } else {
            setBalancePhotoItems((prev) =>
              prev.map((item) =>
                item.id === tempId ? { ...item, uploading: false } : item
              )
            );
          }
        })
        .catch((err) => {
          console.warn('Balance photo media upload failed:', err);
          showToast('Failed to upload balance stock photo. Please try again.', 'error');
          setBalancePhotoItems((prev) =>
            prev.map((item) =>
              item.id === tempId ? { ...item, uploading: false } : item
            )
          );
        });
    }
  };

  const handleRemoveBalancePhoto = (index: number) => {
    setBalancePhotoItems((prev) => {
      const target = prev[index];
      if (target?.previewUrl?.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(target.previewUrl);
        } catch { }
      }
      return prev.filter((_, idx) => idx !== index);
    });
  };

  const handleApplyEditedPhoto = async (resultBlob: Blob, targetType?: 'photo' | 'balance_photo') => {
    const isBalance = targetType
      ? targetType === 'balance_photo'
      : (editingPhoto?.type === 'balance_photo' || (editingPhoto?.type as string) === 'balance');
    const fileName = editingPhoto?.file?.name || (resultBlob instanceof File ? resultBlob.name : `stock_proof_${Date.now()}.jpg`);
    const finalFile = resultBlob instanceof File ? resultBlob : new File([resultBlob], fileName, {
      type: resultBlob.type || 'image/jpeg',
    });
    if (editingPhoto?.blobUrl) URL.revokeObjectURL(editingPhoto.blobUrl);
    setEditingPhoto(null);

    const localPreview = URL.createObjectURL(finalFile);
    const tempId = `photo-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const setter = isBalance ? setBalancePhotoItems : setPhotoItems;

    setter((prev) => [
      ...prev,
      {
        id: tempId,
        previewUrl: localPreview,
        serverPath: '',
        uploading: true,
      },
    ]);

    const compressionOpts = {
      maxSizeKB: agentSettings?.image_max_size_kb || 100,
      format: (agentSettings?.image_format === 'webp' || !agentSettings?.image_format ? 'image/webp' : 'image/jpeg') as any,
    };

    uploadMediaFile(finalFile, 'stock', { compression: compressionOpts })
      .then((uploadedUrl) => {
        setter((prev) =>
          prev.map((item) =>
            item.id === tempId ? { ...item, serverPath: uploadedUrl || '', uploading: false } : item
          )
        );
      })
      .catch((err) => {
        console.warn('Edited photo upload failed:', err);
        showToast('Failed to upload edited photo. Please try again.', 'error');
        setter((prev) => prev.filter((item) => item.id !== tempId));
      });
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedVariantId) {
      showToast('Please select a catalogue item', 'warning');
      return;
    }
    if (computedTotalQuantity <= 0) {
      showToast('Quantity must be greater than 0', 'warning');
      return;
    }
    if (operation === 'STOCK_TRANSFER') {
      if (!selectedLocationId) {
        showToast('Please select a source location', 'warning');
        return;
      }
      if (!destinationLocationId) {
        showToast('Please select a destination location', 'warning');
        return;
      }
      if (selectedLocationId === destinationLocationId) {
        showToast('Source and destination locations cannot be identical', 'warning');
        return;
      }
    }
    // Guard against in-flight photo uploads
    const isUploadingAny = photoItems.some((p) => p.uploading) || balancePhotoItems.some((p) => p.uploading);
    if (isUploadingAny) {
      showToast('Please wait for photos to finish compressing and uploading before saving', 'info');
      return;
    }

    // Filter to only uploaded server paths (exclude raw data URLs and local blob preview URLs)
    const finalPhotos = photoItems
      .map((p) => p.serverPath)
      .filter((path): path is string => Boolean(path && !path.startsWith('data:') && !path.startsWith('blob:')));

    const finalBalancePhotos = balancePhotoItems
      .map((p) => p.serverPath)
      .filter((path): path is string => Boolean(path && !path.startsWith('data:') && !path.startsWith('blob:')));

    if (isPhotoMandatory && finalPhotos.length === 0) {
      showToast('Photo proof is mandatory according to warehouse settings', 'warning');
      return;
    }
    if (operation === 'STOCK_OUT' && isBalancePhotoMandatory && finalBalancePhotos.length === 0) {
      showToast('Balance stock photo is mandatory for Stock Out according to warehouse settings', 'warning');
      return;
    }
    if (isReferenceMandatory && !refNumber.trim()) {
      showToast('Reference number is mandatory according to warehouse settings', 'warning');
      return;
    }
    if (isNarrationMandatory && !narration.trim()) {
      showToast('Remarks / narration is mandatory according to warehouse settings', 'warning');
      return;
    }

    const photoRemarks: Record<string, string> = {};
    photoItems.forEach((p) => {
      const pKey = p.serverPath || p.previewUrl;
      if (pKey && p.remark) {
        photoRemarks[pKey] = p.remark;
      }
    });
    balancePhotoItems.forEach((p) => {
      const pKey = p.serverPath || p.previewUrl;
      if (pKey && p.remark) {
        photoRemarks[pKey] = p.remark;
      }
    });

    setSubmitting(true);
    try {
      const prod = selectedProductEntity || initialProduct;
      const baseUnit = resolveItemUnit(prod);
      const resolvedUnit = (activeMultiplier?.name && activeMultiplier.name.toLowerCase() !== 'units')
        ? activeMultiplier.name
        : (baseUnit && baseUnit.toLowerCase() !== 'units')
          ? baseUnit
          : (prod as any)?.unit || (prod as any)?.base_unit || prod?.unit_name || 'Units';
      const res = await onSubmit({
        operation,
        variant_id: selectedVariantId,
        quantity: computedTotalQuantity,
        unit: resolvedUnit,
        unit_name: resolvedUnit,
        location_id: operation === 'STOCK_IN' ? (destinationLocationId || selectedLocationId) : (selectedLocationId || undefined),
        location_name: locationsList.find((l) => l.id === (operation === 'STOCK_IN' ? (destinationLocationId || selectedLocationId) : selectedLocationId))?.name,
        destination_location_id: (operation === 'STOCK_TRANSFER' || operation === 'STOCK_IN') ? destinationLocationId : undefined,
        destination_location_name: (operation === 'STOCK_TRANSFER' || operation === 'STOCK_IN') ? locationsList.find((l) => l.id === destinationLocationId)?.name : undefined,
        batch_code: batchCode.trim() || 'DEFAULT',
        narration: narration.trim() || undefined,
        reference_number: refNumber.trim() || undefined,
        photos: finalPhotos,
        balance_photos: finalBalancePhotos.length > 0 ? finalBalancePhotos : undefined,
        photo_remarks: Object.keys(photoRemarks).length > 0 ? photoRemarks : undefined,
        item_name: selectedProductEntity?.variant_name || (selectedProductEntity as any)?.name || (selectedProductEntity as any)?.label || initialProduct?.variant_name || (initialProduct as any)?.name || (initialProduct as any)?.label || undefined,
        sku_code: selectedProductEntity?.sku_code || initialProduct?.sku_code,
      });

      if (res.success) {
        const opLabel = operation === 'STOCK_IN' ? 'Stock In' : operation === 'STOCK_OUT' ? 'Stock Out' : 'Stock Transfer';
        showToast(`${opLabel} recorded successfully!`, 'success');
        onClose();
      } else {
        showToast(res.error || 'Failed to record stock movement', 'error');
      }
    } catch (err: any) {
      showToast(err?.message || 'Stock movement failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return {
    operation,
    setOperation: handleOperationChange,
    selectedVariantId,
    setSelectedVariantId,
    selectedProductEntity,
    setSelectedProductEntity,
    breakdown,
    sourceBalance,
    destBalance,
    totalAvailableStock,
    unitName,
    qtyMode,
    setQtyMode,
    freeTextQty,
    setFreeTextQty,
    packCount,
    setPackCount,
    selectedMultiplierKey,
    setSelectedMultiplierKey,
    availableMultipliers,
    activeMultiplier,
    computedTotalQuantity,
    handleStepQty,
    selectedLocationId,
    setSelectedLocationId,
    destinationLocationId,
    setDestinationLocationId: handleSetDestinationLocationId,
    hasUserSelectedDestLocation,
    resolvedPutaway,
    isOnlyDefaultLocationAllowed,
    allottedLocations,
    locationOptions,
    batchCode,
    setBatchCode,
    refNumber,
    setRefNumber,
    isPhotoMandatory,
    isBalancePhotoMandatory,
    isReferenceMandatory,
    isNarrationMandatory,
    narration,
    setNarration,
    photoItems,
    handlePhotoUpload,
    handleRemovePhoto,
    handlePhotoRemarkChange,
    balancePhotoItems,
    handleBalancePhotoUpload,
    handleRemoveBalancePhoto,
    zoomPhoto,
    setZoomPhoto,
    submitting,
    isUploadingPhotos: photoItems.some((p) => p.uploading) || balancePhotoItems.some((p) => p.uploading),
    handleSubmit,
    fetchCatalogueVariants,
    enableImageEditor,
    enableDocumentViewer,
    editingPhoto,
    setEditingPhoto,
    handleApplyEditedPhoto,
    isCameraModalOpen,
    setIsCameraModalOpen,
  };
}
