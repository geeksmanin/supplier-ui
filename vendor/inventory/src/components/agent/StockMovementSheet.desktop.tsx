import React from 'react';
import { X, Plus, Minus } from 'lucide-react';
import { Select } from '@geeksman/core-ui';
import { StockMovementSheetViewProps } from './StockMovementSheet.types';
import { StockMovementOpAndSnapshot } from './StockMovementOpAndSnapshot';
import { StockMovementPhotoField, StockMovementPhotoOverlays } from './StockMovementPhotoSection';
import './StockAgent.css';

const fieldGroupStyle: React.CSSProperties = { marginBottom: 14 };
const fieldLabelStyle: React.CSSProperties = { display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary, #475569)', marginBottom: 6 };
const hiddenInputStyle: React.CSSProperties = { display: 'none' };
const flexCenterStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 8 };
const flexBetweenStyle: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 };
const qtyControlsWrapStyle: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 6, width: 'auto' };
const qtyStepperBtnStyle: React.CSSProperties = { width: 34, height: 34, minWidth: 34, borderRadius: 6, border: '1px solid var(--border-color, #cbd5e1)', backgroundColor: 'var(--bg-subtle, #f8fafc)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 };
const qtyInputBoxStyle: React.CSSProperties = { width: 90, maxWidth: 110, minWidth: 60, flex: '0 0 90px', height: 34, textAlign: 'center', fontSize: 14, fontWeight: 600, border: '1px solid var(--border-color, #cbd5e1)', borderRadius: 6, outline: 'none', backgroundColor: 'var(--bg-card, #ffffff)', color: 'var(--text-primary, #0f172a)' };
const qtyUnitLabelStyle: React.CSSProperties = { fontSize: 13, color: 'var(--text-secondary, #64748b)', fontWeight: 500, marginLeft: 4 };

export const StockMovementSheetDesktop: React.FC<StockMovementSheetViewProps> = ({
  isOpen,
  onClose,
  initialProduct,
  productsList,
  locationsList,
  onSearchProducts,
  onFetchStockBreakdown,
  isProductLocked = false,
  freezeProductSelection = false,
  operation,
  setOperation,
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
  setDestinationLocationId,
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
  isUploadingPhotos,
  handleSubmit,
  fetchCatalogueVariants,
  enableImageEditor,
  enableDocumentViewer,
  editingPhoto,
  setEditingPhoto,
  handleApplyEditedPhoto,
  isCameraModalOpen,
  setIsCameraModalOpen,
}) => {
  if (!isOpen) return null;

  return (
    <div className="sm-modal-backdrop desktop" onClick={onClose}>
      <div
        className="sm-modal-container desktop stock-movement-dialog"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 580, width: '100%', borderRadius: 16 }}
      >
        {/* Desktop Header */}
        <div className="sm-modal-header desktop">
          <div style={flexCenterStyle}>
            <span
              className="sm-header-status-dot"
              style={{
                backgroundColor: operation === 'STOCK_IN' ? '#008069' : operation === 'STOCK_OUT' ? '#dc2626' : '#0284c7',
              }}
            />
            <h3 className="sm-header-title">
              {operation === 'STOCK_IN' ? 'Record Stock In' : operation === 'STOCK_OUT' ? 'Record Stock Out' : 'Record Stock Transfer'}
            </h3>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onClose();
            }}
            aria-label="Close"
            className="sm-modal-close-btn"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="sm-form-body desktop">
          <StockMovementOpAndSnapshot
            operation={operation}
            setOperation={setOperation}
            initialProduct={initialProduct}
            selectedVariantId={selectedVariantId}
            setSelectedVariantId={setSelectedVariantId}
            selectedProductEntity={selectedProductEntity}
            setSelectedProductEntity={setSelectedProductEntity}
            fetchCatalogueVariants={fetchCatalogueVariants}
            locationsList={locationsList}
            selectedLocationId={selectedLocationId}
            destinationLocationId={destinationLocationId}
            sourceBalance={sourceBalance}
            destBalance={destBalance}
            totalAvailableStock={totalAvailableStock}
            unitName={unitName}
          />

          {/* Quantity Stepper with Free Text & Packing Multipliers */}
          <div style={fieldGroupStyle}>
            <div style={flexBetweenStyle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <label style={{ ...fieldLabelStyle, marginBottom: 0 }}>
                  Quantity ({unitName})
                </label>
                <span style={{ fontSize: 11, fontWeight: 600, color: '#059669', backgroundColor: '#ECFDF5', padding: '1px 6px', borderRadius: 4, border: '1px solid #A7F3D0' }}>
                  Current: {operation === 'STOCK_TRANSFER' || operation === 'STOCK_OUT' ? sourceBalance : totalAvailableStock} {unitName}
                </span>
              </div>
              <span className="stock-qty-total-badge">
                Total: {computedTotalQuantity > 0 ? computedTotalQuantity.toLocaleString() : '0'} {unitName}
              </span>
            </div>

            {/* Multiplier Chips */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
              <button
                type="button"
                className={`stock-mult-chip ${qtyMode === 'FREE_TEXT' ? 'stock-mult-chip-active' : 'stock-mult-chip-inactive'}`}
                onClick={() => setQtyMode('FREE_TEXT')}
                title="Enter direct units count"
              >
                <span>✍️ Free Text</span>
              </button>

              {availableMultipliers.filter((m) => m.size > 1).map((m) => {
                const isSelected = qtyMode === 'MULTIPLIER' && selectedMultiplierKey === m.key;
                return (
                  <button
                    key={m.key}
                    type="button"
                    className={`stock-mult-chip ${isSelected ? 'stock-mult-chip-active' : 'stock-mult-chip-inactive'}`}
                    onClick={() => {
                      setQtyMode('MULTIPLIER');
                      setSelectedMultiplierKey(m.key);
                      if (!packCount || packCount.trim() === '') {
                        setPackCount('1');
                      }
                    }}
                    title={`Apply ${m.size}× multiplier`}
                  >
                    <span>{m.size.toLocaleString()}× {m.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Stepper Controls */}
            <div className="stock-qty-controls-wrap" style={qtyControlsWrapStyle}>
              <button
                type="button"
                className="stock-qty-minus-btn"
                aria-label="Decrease quantity"
                onClick={() => handleStepQty(-1)}
                style={qtyStepperBtnStyle}
              >
                <Minus size={14} color="#374151" />
              </button>
              <input
                type="text"
                inputMode="decimal"
                className="stock-qty-input"
                placeholder="0"
                value={qtyMode === 'FREE_TEXT' ? freeTextQty : packCount}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '' || /^\d*\.?\d*$/.test(val)) {
                    if (qtyMode === 'FREE_TEXT') {
                      setFreeTextQty(val);
                    } else {
                      setPackCount(val);
                    }
                  }
                }}
                style={qtyInputBoxStyle}
              />
              <button
                type="button"
                className="stock-qty-plus-btn"
                aria-label="Increase quantity"
                onClick={() => handleStepQty(1)}
                style={qtyStepperBtnStyle}
              >
                <Plus size={14} color="#374151" />
              </button>
              <span style={qtyUnitLabelStyle}>
                {unitName}
              </span>
            </div>

            <div className="stock-qty-helper">
              <span>
                {qtyMode === 'FREE_TEXT'
                  ? 'Direct count in base units (Free Text)'
                  : `${packCount || '0'} ${activeMultiplier?.name || 'Packs'} × ${activeMultiplier?.size.toLocaleString()} = ${computedTotalQuantity.toLocaleString()} ${unitName}`}
              </span>
            </div>
          </div>

          {/* Warehouse Location Section */}
          {locationsList.length > 0 && (
            operation === 'STOCK_TRANSFER' ? (
              <div style={{ ...fieldGroupStyle, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div>
                  <div style={flexBetweenStyle}>
                    <label style={{ ...fieldLabelStyle, marginBottom: 0 }}>
                      Source Location (Outward)
                    </label>
                    <span style={{ fontSize: 11, fontWeight: 600, color: '#dc2626' }}>
                      Available: {sourceBalance} {unitName}
                    </span>
                  </div>
                  <Select
                    value={selectedLocationId}
                    onChange={(val) => setSelectedLocationId(String(val || ''))}
                    options={locationOptions}
                    placeholder="Select Source Location..."
                  />
                </div>
                <div>
                  <div style={flexBetweenStyle}>
                    <label style={{ ...fieldLabelStyle, marginBottom: 0 }}>
                      Destination Location (Inward)
                    </label>
                    <span style={{ fontSize: 11, fontWeight: 600, color: '#008069' }}>
                      Current: {destBalance} {unitName}
                    </span>
                  </div>
                  <Select
                    value={destinationLocationId}
                    onChange={(val) => setDestinationLocationId(String(val || ''))}
                    options={locationOptions}
                    placeholder="Select Destination Location..."
                  />
                </div>
                {selectedLocationId && destinationLocationId && selectedLocationId === destinationLocationId && (
                  <div style={{ fontSize: 12, color: '#dc2626', fontWeight: 600, padding: '6px 10px', backgroundColor: '#fee2e2', borderRadius: 6, border: '1px solid #fca5a5' }}>
                    ⚠️ Source and destination locations cannot be identical.
                  </div>
                )}
                {computedTotalQuantity > sourceBalance && sourceBalance > 0 && (
                  <div style={{ fontSize: 12, color: '#b45309', fontWeight: 600, padding: '6px 10px', backgroundColor: '#fef3c7', borderRadius: 6, border: '1px solid #fde68a' }}>
                    ⚠️ Transfer quantity ({computedTotalQuantity} {unitName}) exceeds available stock at source ({sourceBalance} {unitName}).
                  </div>
                )}
              </div>
            ) : (
              <div style={fieldGroupStyle}>
                <div style={flexBetweenStyle}>
                  <label style={{ ...fieldLabelStyle, marginBottom: 0 }}>
                    {operation === 'STOCK_IN' ? 'Destination Location (Inward)' : 'Source Location (Outward)'}
                  </label>
                  <span style={{ fontSize: 11, fontWeight: 600, color: operation === 'STOCK_IN' ? '#008069' : '#DC2626' }}>
                    {operation === 'STOCK_IN' ? 'Current in Location: ' : 'Available at Source: '}
                    {sourceBalance} {unitName}
                  </span>
                </div>
                <Select
                  value={selectedLocationId}
                  onChange={(val) => setSelectedLocationId(String(val || ''))}
                  options={locationOptions}
                  placeholder="Select Warehouse Location..."
                />
                {operation === 'STOCK_OUT' && computedTotalQuantity > sourceBalance && sourceBalance > 0 && (
                  <div style={{ marginTop: 6, fontSize: 12, color: '#b45309', fontWeight: 600, padding: '6px 10px', backgroundColor: '#fef3c7', borderRadius: 6, border: '1px solid #fde68a' }}>
                    ⚠️ Outward quantity ({computedTotalQuantity} {unitName}) exceeds available stock at source ({sourceBalance} {unitName}).
                  </div>
                )}
              </div>
            )
          )}

          {/* Batch Code */}
          <div style={fieldGroupStyle}>
            <label style={fieldLabelStyle}>
              Batch Code (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. BAT-2026-001"
              value={batchCode}
              onChange={(e) => setBatchCode(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px',
                border: '1px solid #d1d7db',
                borderRadius: 8,
                fontSize: 14,
                boxSizing: 'border-box',
                outline: 'none',
              }}
            />
          </div>

          <StockMovementPhotoField
            photoItems={photoItems}
            handlePhotoUpload={handlePhotoUpload}
            handleRemovePhoto={handleRemovePhoto}
            setZoomPhoto={setZoomPhoto}
            setIsCameraModalOpen={setIsCameraModalOpen}
          />

          {/* Narration */}
          <div style={fieldGroupStyle}>
            <label style={fieldLabelStyle}>
              Remarks / Narration
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Physical stock count adjustment / purchase inward verification"
              value={narration}
              onChange={(e) => setNarration(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #d1d7db',
                borderRadius: 8,
                fontSize: 13,
                boxSizing: 'border-box',
                outline: 'none',
                resize: 'none',
              }}
            />
          </div>

          {/* Action Buttons */}
          <div className="sm-footer-actions">
            <button
              type="button"
              onClick={onClose}
              className="sm-cancel-btn"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || (operation === 'STOCK_TRANSFER' && selectedLocationId === destinationLocationId)}
              className="sm-submit-btn"
              style={{
                backgroundColor: operation === 'STOCK_IN' ? '#008069' : operation === 'STOCK_OUT' ? '#dc2626' : '#0284c7',
                cursor: (submitting || (operation === 'STOCK_TRANSFER' && selectedLocationId === destinationLocationId)) ? 'not-allowed' : 'pointer',
                opacity: (submitting || (operation === 'STOCK_TRANSFER' && selectedLocationId === destinationLocationId)) ? 0.7 : 1,
              }}
            >
              {submitting
                ? 'Processing...'
                : operation === 'STOCK_IN'
                  ? 'Confirm Stock In'
                  : operation === 'STOCK_OUT'
                    ? 'Confirm Stock Out'
                    : 'Confirm Transfer'}
            </button>
          </div>
        </form>

        <StockMovementPhotoOverlays
          zoomPhoto={zoomPhoto}
          setZoomPhoto={setZoomPhoto}
          editingPhoto={editingPhoto}
          setEditingPhoto={setEditingPhoto}
          handleApplyEditedPhoto={handleApplyEditedPhoto}
          isCameraModalOpen={isCameraModalOpen}
          setIsCameraModalOpen={setIsCameraModalOpen}
          handlePhotoUpload={handlePhotoUpload}
        />
      </div>
    </div>
  );
};
