import React from 'react';
import {
  Select,
  OperationCardShell,
  CompactQuantityTaker,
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

export const StockOperationCardDesktop: React.FC<StockOperationCardViewProps> = (props) => {
  const {
    onClose,
    cardContainerRef,
    setShowScanner,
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
        className="stock-operation-card stock-operation-card-desktop"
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
      {/* 1. Operation Switcher Bar */}
      <StockOperationSwitcherBar operation={operation} setOperation={setOperation} isMobile={false} />

      {/* 2. Catalogue Item Selector with Embedded Scanner */}
      <StockOperationItemSelector p={props} isMobile={false} />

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

      {/* 6. Photo Proof & Overlays */}
      <StockOperationPhotoSection p={props} isMobile={false} />
      <StockOperationMediaOverlays p={props} isMobile={false} />
      </OperationCardShell>
    </div>
  );
};

