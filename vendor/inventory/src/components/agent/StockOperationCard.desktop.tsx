import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Plus, Minus, ArrowRightLeft, Package, ScanBarcode, Lock } from 'lucide-react';
import {
  SearchableEntitySelect,
  Select,
  OperationCardShell,
  CompactQuantityTaker,
  PhotoProofBar,
  BarcodeQRScannerModal,
  ImageEditorModal,
  CameraCaptureModal,
} from '@geeksman/core-ui';
import { useStockMovementForm } from '../../hooks/useStockMovementForm';
import { StockOperationCardProps } from './StockOperationCard.types';

const fieldGroupStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
};

const fieldLabelStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 600,
  color: '#475569',
};

const opTabBaseStyle: React.CSSProperties = {
  flex: 1,
  padding: '8px 12px',
  borderRadius: 8,
  fontSize: 13,
  fontWeight: 700,
  border: '1px solid transparent',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  transition: 'all 0.15s ease',
};

export const StockOperationCardDesktop: React.FC<StockOperationCardProps> = (props) => {
  const cardContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Item 1: Auto scroll to Stock Operation card on mount
    cardContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, []);
  const {
    onClose,
    locationsList = [],
    onZoomPhoto,
    isPhotoMandatory = false,
    isBalancePhotoMandatory: isBalancePhotoMandatoryProp = false,
    isReferenceMandatory = false,
    isNarrationMandatory = false,
    agentSettings,
  } = props;
  const [showScanner, setShowScanner] = useState(false);
  const [isCameraModalOpen, setIsCameraModalOpen] = useState(false);
  const [cameraTarget, setCameraTarget] = useState<'photo' | 'balance_photo'>('photo');

  const {
    operation,
    setOperation,
    selectedVariantId,
    setSelectedVariantId,
    selectedProductEntity,
    setSelectedProductEntity,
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
    computedTotalQuantity,
    handleStepQty,
    selectedLocationId,
    setSelectedLocationId,
    destinationLocationId,
    setDestinationLocationId,
    resolvedPutaway,
    allottedLocations,
    isOnlyDefaultLocationAllowed,
    locationOptions,
    batchCode,
    setBatchCode,
    refNumber,
    setRefNumber,
    narration,
    setNarration,
    photoItems,
    handlePhotoUpload,
    handleRemovePhoto,
    balancePhotoItems,
    handleBalancePhotoUpload,
    handleRemoveBalancePhoto,
    isBalancePhotoMandatory,
    submitting,
    handleSubmit,
    fetchCatalogueVariants,
    editingPhoto,
    setEditingPhoto,
    handleApplyEditedPhoto,
  } = useStockMovementForm({
    ...props,
    locationsList: locationsList || [],
    isPhotoMandatory,
    isBalancePhotoMandatory: isBalancePhotoMandatoryProp,
    isOpen: true,
  });

  const mappedLocationName = useMemo(() => {
    if (resolvedPutaway?.tier === 'TIER_1_ITEM_DEFAULT' && resolvedPutaway.location_name) {
      return resolvedPutaway.location_name;
    }
    const defaultPutaway =
      allottedLocations?.find((l) => l.is_default_putaway) ||
      allottedLocations?.find((l) => l.slot_type === 'PRIMARY') ||
      allottedLocations?.[0];
    if (defaultPutaway) {
      return (
        defaultPutaway.location_name ||
        locationsList.find((l) => l.id === defaultPutaway.location_id || l.id === (defaultPutaway.location_id || '').replace(/^LOC-/, ''))?.name ||
        defaultPutaway.location_id
      );
    }
    return null;
  }, [resolvedPutaway, allottedLocations, locationsList]);

  const handleScanBarcode = async (scannedCode: any) => {
    setShowScanner(false);
    if (!scannedCode) return;
    const clean = (typeof scannedCode === 'string'
      ? scannedCode
      : (scannedCode?.sku_code || scannedCode?.raw_code || scannedCode?.barcode || scannedCode?.code || String(scannedCode || ''))
    ).trim();
    if (!clean || clean === '[object Object]') return;
    try {
      const results = await fetchCatalogueVariants(clean);
      if (results && results.length > 0) {
        const match =
          results.find(
            (m: any) =>
              (m.barcode && String(m.barcode).toLowerCase() === clean.toLowerCase()) ||
              (m.sku_code && String(m.sku_code).toLowerCase() === clean.toLowerCase()) ||
              (m.code && String(m.code).toLowerCase() === clean.toLowerCase())
          ) || results[0];
        setSelectedVariantId(String(match.id || match.variant_id));
        setSelectedProductEntity(match);
      }
    } catch (err) {
      console.warn('Barcode lookup failed:', err);
    }
  };

  const getAccentColor = () => {
    switch (operation) {
      case 'STOCK_IN':
        return '#008069';
      case 'STOCK_OUT':
        return '#DC2626';
      case 'STOCK_TRANSFER':
        return '#2563EB';
      default:
        return '#008069';
    }
  };

  const getTitle = () => {
    switch (operation) {
      case 'STOCK_IN':
        return 'Record Stock Inward';
      case 'STOCK_OUT':
        return 'Record Stock Outward';
      case 'STOCK_TRANSFER':
        return 'Record Stock Transfer';
    }
  };

  const getSubmitLabel = () => {
    switch (operation) {
      case 'STOCK_IN':
        return 'Confirm Stock In';
      case 'STOCK_OUT':
        return 'Confirm Stock Out';
      case 'STOCK_TRANSFER':
        return 'Confirm Transfer';
    }
  };

  const refPlaceholder = useMemo(() => {
    switch (operation) {
      case 'STOCK_IN':
        return agentSettings?.stock_in_ref_placeholder || 'e.g. Challan # / PO #';
      case 'STOCK_OUT':
        return agentSettings?.stock_out_ref_placeholder || 'e.g. Sales Invoice # / Dispatch Memo #';
      case 'STOCK_TRANSFER':
        return agentSettings?.transfer_ref_placeholder || 'e.g. Transfer Challan # / Memo #';
      default:
        return 'e.g. Challan # / PO #';
    }
  }, [operation, agentSettings]);

  const narrationPlaceholder = useMemo(() => {
    switch (operation) {
      case 'STOCK_IN':
        return agentSettings?.stock_in_narration_placeholder || 'e.g. Physical count / purchase verification';
      case 'STOCK_OUT':
        return agentSettings?.stock_out_narration_placeholder || 'e.g. Customer delivery / sample dispatch';
      case 'STOCK_TRANSFER':
        return agentSettings?.transfer_narration_placeholder || 'e.g. Stock balancing / bin relocation';
      default:
        return 'e.g. Physical count / purchase verification';
    }
  }, [operation, agentSettings]);

  const effectivePhotoMandatory = Boolean(isPhotoMandatory || agentSettings?.is_photo_mandatory);
  const effectiveRefMandatory = Boolean(isReferenceMandatory || agentSettings?.is_reference_mandatory);
  const effectiveNarrationMandatory = Boolean(isNarrationMandatory || agentSettings?.is_narration_mandatory);

  const isPhotoMissing = effectivePhotoMandatory && photoItems.length === 0;
  const isRefMissing = effectiveRefMandatory && !refNumber.trim();
  const isNarrationMissing = effectiveNarrationMandatory && !narration.trim();
  const isSubmitDisabled = !selectedVariantId || computedTotalQuantity <= 0 || isPhotoMissing || isRefMissing || isNarrationMissing || submitting;

  return (
    <div ref={cardContainerRef} style={{ width: '100%' }}>
      <OperationCardShell
        className="stock-operation-card stock-operation-card-desktop"
        title={getTitle()}
        subtitle="Interactive in-chat voucher generator"
        accentColor={getAccentColor()}
        onClose={onClose}
        onCancel={onClose}
        onSubmit={() => {
          handleSubmit();
        }}
        isSubmitting={submitting}
        submitLabel={getSubmitLabel()}
        isSubmitDisabled={isSubmitDisabled}
      >
      {/* 1. Operation Switcher Bar */}
      <div
        style={{
          display: 'flex',
          gap: 6,
          backgroundColor: '#F1F5F9',
          padding: 4,
          borderRadius: 10,
        }}
      >
        <button
          type="button"
          onClick={() => setOperation('STOCK_IN')}
          style={{
            ...opTabBaseStyle,
            backgroundColor: operation === 'STOCK_IN' ? '#008069' : 'transparent',
            color: operation === 'STOCK_IN' ? '#FFFFFF' : '#475569',
            boxShadow: operation === 'STOCK_IN' ? '0 1px 3px rgba(0, 128, 105, 0.3)' : 'none',
          }}
        >
          <Plus size={14} />
          <span>Stock In</span>
        </button>

        <button
          type="button"
          onClick={() => setOperation('STOCK_OUT')}
          style={{
            ...opTabBaseStyle,
            backgroundColor: operation === 'STOCK_OUT' ? '#DC2626' : 'transparent',
            color: operation === 'STOCK_OUT' ? '#FFFFFF' : '#475569',
            boxShadow: operation === 'STOCK_OUT' ? '0 1px 3px rgba(220, 38, 38, 0.3)' : 'none',
          }}
        >
          <Minus size={14} />
          <span>Stock Out</span>
        </button>

        <button
          type="button"
          onClick={() => setOperation('STOCK_TRANSFER')}
          style={{
            ...opTabBaseStyle,
            backgroundColor: operation === 'STOCK_TRANSFER' ? '#2563EB' : 'transparent',
            color: operation === 'STOCK_TRANSFER' ? '#FFFFFF' : '#475569',
            boxShadow: operation === 'STOCK_TRANSFER' ? '0 1px 3px rgba(37, 99, 235, 0.3)' : 'none',
          }}
        >
          <ArrowRightLeft size={14} />
          <span>Transfer</span>
        </button>
      </div>

      {/* 2. Catalogue Item Selector with Embedded Scanner */}
      <div style={fieldGroupStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
          <label style={fieldLabelStyle}>Catalogue Item</label>
          {selectedProductEntity && (
            <span style={{ fontSize: 11, fontWeight: 700, color: '#008069' }}>
              In-Stock: {totalAvailableStock} {unitName}
            </span>
          )}
        </div>
        {Boolean(props.initialProduct && (props.initialProduct.variant_name || props.initialProduct.variant_id || (props.initialProduct as any).id) && (props.isProductLocked || props.freezeProductSelection)) ? (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 8,
              backgroundColor: '#F8FAFC',
              border: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>
                {props.initialProduct?.variant_name || selectedProductEntity?.variant_name}
              </div>
              <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
                SKU: {props.initialProduct?.sku_code || selectedProductEntity?.sku_code || 'N/A'}
                {(props.initialProduct?.barcode || selectedProductEntity?.barcode) ? ` • ${props.initialProduct?.barcode || selectedProductEntity?.barcode}` : ''}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#64748B', fontSize: 12, fontWeight: 600 }}>
              <Lock size={14} />
              <span>Locked to item</span>
            </div>
          </div>
        ) : (
          <SearchableEntitySelect
            value={selectedVariantId}
            selectedEntity={selectedProductEntity}
            onChange={(val: any, entity: any) => {
              setSelectedVariantId(val ? String(val) : '');
              setSelectedProductEntity(entity || null);
            }}
            fetchEntities={fetchCatalogueVariants}
            placeholder="Search by SKU, product name, or barcode..."
            getEntityId={(entity: any) => String(entity.id || entity.variant_id || '')}
            getEntityLabel={(entity: any) => entity.title || entity.variant_name || entity.name || ''}
            maxListHeight="180px"
            rightElement={
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (document.activeElement instanceof HTMLElement) {
                    document.activeElement.blur();
                  }
                  setShowScanner(true);
                }}
                title="Scan Barcode / QR Code"
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '2px 4px',
                  cursor: 'pointer',
                  color: '#008069',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 4,
                }}
              >
                <ScanBarcode size={18} />
              </button>
            }
          />
        )}

        {/* Live Balance Snapshot Card */}
        {selectedProductEntity && (
          <div
            style={{
              padding: '6px 10px',
              borderRadius: 8,
              backgroundColor: '#F8FAFC',
              border: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 12,
              marginTop: 2,
            }}
          >
            <Package size={14} color="#64748B" />
            <span style={{ color: '#334155' }}>
              {operation === 'STOCK_IN' && destBalance !== null && (
                <>Destination Storage on hand: <b>{destBalance} {unitName}</b></>
              )}
              {operation === 'STOCK_OUT' && sourceBalance !== null && (
                <>Current Source Balance: <b>{sourceBalance} {unitName}</b></>
              )}
              {operation === 'STOCK_TRANSFER' && (
                <>
                  Source: <b>{sourceBalance ?? 0} {unitName}</b> ➔ Dest: <b>{destBalance ?? 0} {unitName}</b>
                </>
              )}
              {sourceBalance === null && destBalance === null && (
                <>Total across warehouses: <b>{totalAvailableStock} {unitName}</b></>
              )}
            </span>
          </div>
        )}
      </div>

      {/* 3. Compact Quantity Taker */}
      <div style={fieldGroupStyle}>
        <CompactQuantityTaker
          qtyMode={qtyMode}
          onQtyModeChange={setQtyMode}
          freeTextQty={freeTextQty}
          onFreeTextQtyChange={setFreeTextQty}
          packCount={packCount}
          onPackCountChange={setPackCount}
          selectedMultiplierKey={selectedMultiplierKey}
          onMultiplierKeyChange={setSelectedMultiplierKey}
          availableMultipliers={availableMultipliers}
          unitName={unitName}
          totalQuantity={computedTotalQuantity}
          onStep={handleStepQty}
          disabled={submitting}
        />
      </div>

      {/* 4. Location and Batch Code (Side-by-Side 2-Column Grid) */}
      {operation === 'STOCK_TRANSFER' ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
            <div style={fieldGroupStyle}>
              <label style={fieldLabelStyle}>Source Location (Outward)</label>
              <Select
                value={selectedLocationId}
                options={locationOptions}
                onChange={(val) => {
                  const locId = typeof val === 'string' ? val : (val as any)?.target?.value || String(val || '');
                  setSelectedLocationId(locId);
                }}
                placeholder="Select source location"
              />
            </div>

            <div style={fieldGroupStyle}>
              <label style={fieldLabelStyle}>Destination Location (Inward)</label>
              <Select
                value={destinationLocationId}
                options={locationOptions}
                onChange={(val) => {
                  const locId = typeof val === 'string' ? val : (val as any)?.target?.value || String(val || '');
                  setDestinationLocationId(locId);
                }}
                placeholder="Select destination location"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
            <div style={fieldGroupStyle}>
              <label style={fieldLabelStyle}>Batch Code (Optional)</label>
              <input
                type="text"
                value={batchCode}
                onChange={(e) => setBatchCode(e.target.value)}
                placeholder="DEFAULT"
                style={{
                  padding: '8px 12px',
                  borderRadius: 8,
                  border: '1px solid #CBD5E1',
                  fontSize: 13,
                  outline: 'none',
                }}
              />
            </div>

            <div style={fieldGroupStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: 24, marginBottom: 2 }}>
                <label style={fieldLabelStyle}>
                  {effectiveRefMandatory ? 'Ref Number *' : 'Ref Number (Optional)'}
                </label>
                {effectiveRefMandatory && (
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: isRefMissing ? '#DC2626' : '#008069',
                      backgroundColor: isRefMissing ? '#FEF2F2' : '#E8F5E9',
                      padding: '2px 8px',
                      borderRadius: 6,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {isRefMissing ? '* Required' : '✓ Provided'}
                  </span>
                )}
              </div>
              <input
                type="text"
                value={refNumber}
                onChange={(e) => setRefNumber(e.target.value)}
                placeholder="e.g. Challan # / Memo #"
                style={{
                  padding: '8px 12px',
                  borderRadius: 8,
                  border: isRefMissing ? '1px solid #DC2626' : '1px solid #CBD5E1',
                  fontSize: 13,
                  outline: 'none',
                }}
              />
            </div>
          </div>
        </>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
          <div style={fieldGroupStyle}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
              <label style={fieldLabelStyle}>
                {operation === 'STOCK_IN' ? 'Destination Location' : 'Source Location'}
              </label>
              {isOnlyDefaultLocationAllowed ? (
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#008069',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 3,
                  }}
                >
                  🔒 Allotted Locations Only ({locationOptions.length} available)
                </span>
              ) : (
                operation === 'STOCK_IN' && (
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: mappedLocationName ? '#008069' : '#64748B',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 3,
                    }}
                  >
                    {mappedLocationName
                      ? `⭐ Mapped: ${mappedLocationName}`
                      : `🏢 General Storage`}
                  </span>
                )
              )}
            </div>
            <Select
              value={operation === 'STOCK_IN' ? destinationLocationId : selectedLocationId}
              options={locationOptions}
              onChange={(val) => {
                const locId = typeof val === 'string' ? val : (val as any)?.target?.value || String(val || '');
                if (operation === 'STOCK_IN') {
                  setDestinationLocationId(locId);
                } else {
                  setSelectedLocationId(locId);
                }
              }}
              placeholder="Select warehouse location"
            />
          </div>

          <div style={fieldGroupStyle}>
            <label style={fieldLabelStyle}>Batch Code (Optional)</label>
            <input
              type="text"
              value={batchCode}
              onChange={(e) => setBatchCode(e.target.value)}
              placeholder="DEFAULT"
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid #CBD5E1',
                fontSize: 13,
                outline: 'none',
              }}
            />
          </div>
        </div>
      )}

      {/* 5. Ref Number and Remarks (Side-by-Side 2-Column Grid for Stock In/Out) */}
      {operation !== 'STOCK_TRANSFER' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10, alignItems: 'start' }}>
          <div style={fieldGroupStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: 24, marginBottom: 2 }}>
              <label style={fieldLabelStyle}>
                {effectiveRefMandatory ? 'Ref Number *' : 'Ref Number (Optional)'}
              </label>
              {effectiveRefMandatory && (
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: isRefMissing ? '#DC2626' : '#008069',
                    backgroundColor: isRefMissing ? '#FEF2F2' : '#E8F5E9',
                    padding: '2px 8px',
                    borderRadius: 6,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {isRefMissing ? '* Required' : '✓ Provided'}
                </span>
              )}
            </div>
            <input
              type="text"
              value={refNumber}
              onChange={(e) => setRefNumber(e.target.value)}
              placeholder={refPlaceholder}
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                border: isRefMissing ? '1px solid #DC2626' : '1px solid #CBD5E1',
                fontSize: 13,
                outline: 'none',
              }}
            />
          </div>

          <div style={fieldGroupStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: 24, marginBottom: 2 }}>
              <label style={fieldLabelStyle}>
                {effectiveNarrationMandatory ? 'Remarks / Narration *' : 'Remarks / Narration'}
              </label>
              {effectiveNarrationMandatory && (
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: isNarrationMissing ? '#DC2626' : '#008069',
                    backgroundColor: isNarrationMissing ? '#FEF2F2' : '#E8F5E9',
                    padding: '2px 8px',
                    borderRadius: 6,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {isNarrationMissing ? '* Required' : '✓ Provided'}
                </span>
              )}
            </div>
            <input
              type="text"
              value={narration}
              onChange={(e) => setNarration(e.target.value)}
              placeholder={narrationPlaceholder}
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                border: isNarrationMissing ? '1px solid #DC2626' : '1px solid #CBD5E1',
                fontSize: 13,
                outline: 'none',
              }}
            />
          </div>
        </div>
      ) : (
        <div style={fieldGroupStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: 24, marginBottom: 2 }}>
            <label style={fieldLabelStyle}>
              {effectiveNarrationMandatory ? 'Remarks / Narration *' : 'Remarks / Narration'}
            </label>
            {effectiveNarrationMandatory && (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: isNarrationMissing ? '#DC2626' : '#008069',
                  backgroundColor: isNarrationMissing ? '#FEF2F2' : '#E8F5E9',
                  padding: '2px 8px',
                  borderRadius: 6,
                  whiteSpace: 'nowrap',
                }}
              >
                {isNarrationMissing ? '* Required' : '✓ Provided'}
              </span>
            )}
          </div>
          <input
            type="text"
            value={narration}
            onChange={(e) => setNarration(e.target.value)}
            placeholder={narrationPlaceholder}
            style={{
              padding: '8px 12px',
              borderRadius: 8,
              border: isNarrationMissing ? '1px solid #DC2626' : '1px solid #CBD5E1',
              fontSize: 13,
              outline: 'none',
            }}
          />
        </div>
      )}

      {/* 6. Photo Proof Bar */}
      <div style={fieldGroupStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <label style={fieldLabelStyle}>Photos (Voucher Metadata Proof)</label>
          {effectivePhotoMandatory && (
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: isPhotoMissing ? '#DC2626' : '#008069',
                backgroundColor: isPhotoMissing ? '#FEF2F2' : '#E8F5E9',
                padding: '1px 6px',
                borderRadius: 4,
              }}
            >
              {isPhotoMissing ? '* Photo Proof Mandatory' : '✓ Photo Attached'}
            </span>
          )}
        </div>
        <PhotoProofBar
          photos={photoItems.map((p) => p.previewUrl || p.serverPath)}
          onPhotoUpload={handlePhotoUpload}
          onRemovePhoto={handleRemovePhoto}
          onZoomPhoto={onZoomPhoto}
          onCameraClick={() => {
            setCameraTarget('photo');
            setIsCameraModalOpen(true);
          }}
          disabled={submitting}
        />
      </div>

      {/* Balance Stock Photos (Stock Out Only) */}
      {operation === 'STOCK_OUT' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>📸 Balance Stock Photos</span>
              <span style={{ fontSize: 11, fontWeight: 500, color: '#6B7280' }}>
                ({isBalancePhotoMandatory ? 'Required' : 'Optional'})
              </span>
            </label>
            {isBalancePhotoMandatory && (
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: balancePhotoItems.length === 0 ? '#DC2626' : '#059669',
                  backgroundColor: balancePhotoItems.length === 0 ? '#FEE2E2' : '#DCFCE7',
                  padding: '1px 6px',
                  borderRadius: 4,
                }}
              >
                {balancePhotoItems.length === 0 ? '* Balance Photo Mandatory' : '✓ Balance Photo Attached'}
              </span>
            )}
          </div>
          <PhotoProofBar
            photos={balancePhotoItems.map((p) => p.previewUrl || p.serverPath)}
            onPhotoUpload={handleBalancePhotoUpload}
            onRemovePhoto={handleRemoveBalancePhoto}
            onZoomPhoto={onZoomPhoto}
            onCameraClick={() => {
              setCameraTarget('balance_photo');
              setIsCameraModalOpen(true);
            }}
            disabled={submitting}
          />
        </div>
      )}

      {/* Barcode/QR Scanner Modal */}
      {showScanner && (
        <BarcodeQRScannerModal
          isOpen={showScanner}
          onClose={() => setShowScanner(false)}
          onScanSuccess={handleScanBarcode}
          title="Scan Product Barcode or QR"
          showTextInput={false}
        />
      )}

      {/* Image Editor Modal */}
      {editingPhoto && (
        <ImageEditorModal
          isOpen={true}
          imageUrl={editingPhoto.blobUrl}
          onClose={() => {
            if (editingPhoto.blobUrl) URL.revokeObjectURL(editingPhoto.blobUrl);
            setEditingPhoto(null);
          }}
          onApply={(result) => {
            handleApplyEditedPhoto(result.blob);
          }}
        />
      )}

      {/* Desktop Camera Capture Modal */}
      {isCameraModalOpen && (
        <CameraCaptureModal
          isOpen={isCameraModalOpen}
          onClose={() => setIsCameraModalOpen(false)}
          onCapture={(file) => {
            setIsCameraModalOpen(false);
            if (cameraTarget === 'balance_photo') {
              handleBalancePhotoUpload(file);
            } else {
              handlePhotoUpload(file);
            }
          }}
        />
      )}
      </OperationCardShell>
    </div>
  );
};

