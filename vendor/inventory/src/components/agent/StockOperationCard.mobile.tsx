import React from 'react';
import {
  Select,
  CompactQuantityTaker,
  OperationCardShell,
} from '@geeksman/core-ui';
import { StockOperationCardViewProps } from './StockOperationCard.types';
import { StockOperationPhotoSection } from './StockOperationPhotoSection';
import { StockOperationMediaOverlays } from './StockOperationMediaOverlays';
import { StockOperationSwitcherBar } from './StockOperationSwitcherBar';
import { StockOperationItemSelector } from './StockOperationItemSelector';

const fieldGroupStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  marginBottom: 8,
};

const fieldLabelStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 600,
  color: '#334155',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
};

const mobileInputStyle: React.CSSProperties = {
  width: '100%',
  minHeight: 36,
  padding: '6px 10px',
  borderRadius: 8,
  border: '1px solid #CBD5E1',
  fontSize: 13,
  outline: 'none',
  backgroundColor: '#FFFFFF',
  color: '#0F172A',
  WebkitAppearance: 'none',
  boxSizing: 'border-box',
};

export const StockOperationCardMobile: React.FC<StockOperationCardViewProps> = (props) => {
  const {
    onClose,
    initialProduct,
    cardContainerRef,
    showScanner,
    setShowScanner,
    handleScanBarcode,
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
    isOnlyDefaultLocationAllowed,
    locationOptions,
    batchCode,
    setBatchCode,
    refNumber,
    setRefNumber,
    narration,
    setNarration,
    submitting,
    handleSubmit,
    fetchCatalogueVariants,
    mappedLocationName,
    accentColor,
    title,
    submitLabel,
    refPlaceholder,
    narrationPlaceholder,
    effectiveRefMandatory,
    effectiveNarrationMandatory,
    isRefMissing,
    isNarrationMissing,
    isSubmitDisabled,
  } = props;

  return (
    <div ref={cardContainerRef} style={{ width: '100%' }}>
      <OperationCardShell
        className="stock-operation-card stock-operation-card-mobile"
        title={title}
        subtitle="Interactive in-chat voucher generator"
        accentColor={accentColor}
        onClose={onClose}
        onCancel={onClose}
        onSubmit={() => {
          handleSubmit();
        }}
        isSubmitting={submitting}
        submitLabel={submitLabel}
        isSubmitDisabled={isSubmitDisabled}
      >
        {/* 1. Operation Tabs (Compact Apple HIG Touch Targets) */}
        <StockOperationSwitcherBar operation={operation} setOperation={setOperation} isMobile={true} />

        {/* 2. Catalogue Item Selector / Active Product Summary */}
        <StockOperationItemSelector p={props} isMobile={true} />

        {/* 3. Quantity Taker (Full Width) */}
        <div style={fieldGroupStyle}>
          <label style={fieldLabelStyle}>Quantity</label>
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

        {/* 4. Stacked Vertical Warehouse / Location Selectors */}
        {operation === 'STOCK_TRANSFER' ? (
          <>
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
          </>
        ) : (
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
        )}

        {/* 5. Ref Number & Batch Code (Compact 2-Column Grid) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
          {/* Ref Number */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={fieldLabelStyle}>
                {effectiveRefMandatory ? 'Ref # *' : 'Ref #'}
              </label>
              {effectiveRefMandatory && (
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: isRefMissing ? '#DC2626' : '#008069',
                    backgroundColor: isRefMissing ? '#FEF2F2' : '#E8F5E9',
                    padding: '1px 6px',
                    borderRadius: 4,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {isRefMissing ? '*Req' : '✓'}
                </span>
              )}
            </div>
            <input
              type="text"
              value={refNumber}
              onChange={(e) => setRefNumber(e.target.value)}
              placeholder={refPlaceholder}
              style={{
                ...mobileInputStyle,
                borderColor: isRefMissing ? '#DC2626' : '#CBD5E1',
              }}
            />
          </div>

          {/* Batch Code */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <label style={fieldLabelStyle}>Batch Code</label>
            <input
              type="text"
              value={batchCode}
              onChange={(e) => setBatchCode(e.target.value)}
              placeholder="DEFAULT"
              style={mobileInputStyle}
            />
          </div>
        </div>

        {/* 6. Remarks / Narration */}
        <div style={fieldGroupStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
            <label style={fieldLabelStyle}>
              {effectiveNarrationMandatory ? 'Remarks / Narration *' : 'Remarks / Narration'}
            </label>
            {effectiveNarrationMandatory && (
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: isNarrationMissing ? '#DC2626' : '#008069',
                  backgroundColor: isNarrationMissing ? '#FEF2F2' : '#E8F5E9',
                  padding: '1px 6px',
                  borderRadius: 4,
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
              ...mobileInputStyle,
              borderColor: isNarrationMissing ? '#DC2626' : '#CBD5E1',
            }}
          />
        </div>

        {/* 8. Photo Proof & Overlays */}
        <StockOperationPhotoSection p={props} isMobile={true} />
        <StockOperationMediaOverlays p={props} isMobile={true} />
      </OperationCardShell>
    </div>
  );
};
