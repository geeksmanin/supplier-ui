import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { useStockMovementForm } from './useStockMovementForm';
import type { StockOperationCardProps } from '../components/agent/StockOperationCard.types';

export interface UseStockOperationCardOptions extends StockOperationCardProps {
  isMobile?: boolean;
}

export function useStockOperationCard(options: UseStockOperationCardOptions) {
  const {
    onClose,
    locationsList = [],
    isPhotoMandatory = false,
    isBalancePhotoMandatory: isBalancePhotoMandatoryProp = false,
    isReferenceMandatory = false,
    isNarrationMandatory = false,
    agentSettings,
    isMobile = false,
  } = options;

  const cardContainerRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const pushedRef = useRef(false);
  const isCameraModalOpenRef = useRef(false);
  const showScannerRef = useRef(false);
  const editingPhotoRef = useRef<any>(null);

  const [showScanner, setShowScanner] = useState(false);
  const [isCameraModalOpen, setIsCameraModalOpen] = useState(false);
  const [cameraTarget, setCameraTarget] = useState<'photo' | 'balance_photo'>('photo');

  const form = useStockMovementForm({
    ...options,
    locationsList: locationsList || [],
    isPhotoMandatory,
    isBalancePhotoMandatory: isBalancePhotoMandatoryProp,
    isOpen: true,
  });

  isCameraModalOpenRef.current = isCameraModalOpen;
  showScannerRef.current = showScanner;
  editingPhotoRef.current = form.editingPhoto;

  useEffect(() => {
    cardContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    if (!isMobile || typeof window === 'undefined') return;

    const handlePopState = () => {
      if (isCameraModalOpenRef.current) {
        setIsCameraModalOpen(false);
        return;
      }
      if (editingPhotoRef.current) {
        form.setEditingPhoto(null);
        return;
      }
      if (showScannerRef.current) {
        setShowScanner(false);
        return;
      }
      pushedRef.current = false;
      onCloseRef.current?.();
    };

    window.history.pushState({ modal: 'stock-operation-card' }, '');
    pushedRef.current = true;
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      if (pushedRef.current && window.history.state && window.history.state.modal === 'stock-operation-card') {
        pushedRef.current = false;
        window.history.back();
      }
    };
  }, [isMobile]);

  const mappedLocationName = useMemo(() => {
    if (form.resolvedPutaway?.tier === 'TIER_1_ITEM_DEFAULT' && form.resolvedPutaway.location_name) {
      return form.resolvedPutaway.location_name;
    }
    const defaultPutaway =
      form.allottedLocations?.find((l) => l.is_default_putaway) ||
      form.allottedLocations?.find((l) => l.slot_type === 'PRIMARY') ||
      form.allottedLocations?.[0];
    if (defaultPutaway) {
      return (
        defaultPutaway.location_name ||
        locationsList.find((l) => l.id === defaultPutaway.location_id || l.id === (defaultPutaway.location_id || '').replace(/^LOC-/, ''))?.name ||
        defaultPutaway.location_id
      );
    }
    return null;
  }, [form.resolvedPutaway, form.allottedLocations, locationsList]);

  const handleScanBarcode = useCallback((scannedCode: any) => {
    setShowScanner(false);
    if (!scannedCode) return;
    const clean = (typeof scannedCode === 'string'
      ? scannedCode
      : (scannedCode?.sku_code || scannedCode?.raw_code || scannedCode?.barcode || scannedCode?.code || String(scannedCode || ''))
    ).trim();
    if (!clean || clean === '[object Object]') return;

    const lookup = async () => {
      try {
        const results = await form.fetchCatalogueVariants(clean);
        if (results && results.length > 0) {
          const match =
            results.find(
              (m: any) =>
                (m.barcode && String(m.barcode).toLowerCase() === clean.toLowerCase()) ||
                (m.sku_code && String(m.sku_code).toLowerCase() === clean.toLowerCase()) ||
                (m.code && String(m.code).toLowerCase() === clean.toLowerCase())
            ) || results[0];
          form.setSelectedVariantId(String(match.id || match.variant_id));
          form.setSelectedProductEntity(match);
        }
      } catch (err) {
        console.warn('Barcode lookup failed:', err);
      }
    };
    void lookup();
  }, [form]);

  const accentColor =
    form.operation === 'STOCK_IN'
      ? '#008069'
      : form.operation === 'STOCK_OUT'
      ? '#DC2626'
      : '#2563EB';

  const title =
    form.operation === 'STOCK_IN'
      ? 'Record Stock Inward'
      : form.operation === 'STOCK_OUT'
      ? 'Record Stock Outward'
      : 'Record Stock Transfer';

  const submitLabel =
    form.operation === 'STOCK_IN'
      ? 'Confirm Stock In'
      : form.operation === 'STOCK_OUT'
      ? 'Confirm Stock Out'
      : 'Confirm Transfer';

  const refPlaceholder = useMemo(() => {
    switch (form.operation) {
      case 'STOCK_IN':
        return agentSettings?.stock_in_ref_placeholder || 'e.g. Challan # / PO #';
      case 'STOCK_OUT':
        return agentSettings?.stock_out_ref_placeholder || 'e.g. Sales Invoice # / Dispatch Memo #';
      case 'STOCK_TRANSFER':
        return agentSettings?.transfer_ref_placeholder || 'e.g. Transfer Challan # / Memo #';
      default:
        return 'e.g. Challan # / PO #';
    }
  }, [form.operation, agentSettings]);

  const narrationPlaceholder = useMemo(() => {
    switch (form.operation) {
      case 'STOCK_IN':
        return agentSettings?.stock_in_narration_placeholder || 'e.g. Physical count / purchase verification';
      case 'STOCK_OUT':
        return agentSettings?.stock_out_narration_placeholder || 'e.g. Customer delivery / sample dispatch';
      case 'STOCK_TRANSFER':
        return agentSettings?.transfer_narration_placeholder || 'e.g. Stock balancing / bin relocation';
      default:
        return 'e.g. Physical count / purchase verification';
    }
  }, [form.operation, agentSettings]);

  const effectivePhotoMandatory = Boolean(isPhotoMandatory || agentSettings?.is_photo_mandatory);
  const effectiveRefMandatory = Boolean(isReferenceMandatory || agentSettings?.is_reference_mandatory);
  const effectiveNarrationMandatory = Boolean(isNarrationMandatory || agentSettings?.is_narration_mandatory);

  const isPhotoMissing = effectivePhotoMandatory && form.photoItems.length === 0;
  const isRefMissing = effectiveRefMandatory && !form.refNumber.trim();
  const isNarrationMissing = effectiveNarrationMandatory && !form.narration.trim();
  const isSubmitDisabled =
    !form.selectedVariantId ||
    form.computedTotalQuantity <= 0 ||
    isPhotoMissing ||
    isRefMissing ||
    isNarrationMissing ||
    form.submitting;

  return {
    cardContainerRef,
    showScanner,
    setShowScanner,
    isCameraModalOpen,
    setIsCameraModalOpen,
    cameraTarget,
    setCameraTarget,
    mappedLocationName,
    handleScanBarcode,
    accentColor,
    title,
    submitLabel,
    refPlaceholder,
    narrationPlaceholder,
    effectivePhotoMandatory,
    effectiveRefMandatory,
    effectiveNarrationMandatory,
    isPhotoMissing,
    isRefMissing,
    isNarrationMissing,
    isSubmitDisabled,
    ...form,
  };
}
