import React from 'react';
import { X, Plus, Minus } from 'lucide-react';
import { Select } from '@geeksman/core-ui';
import { StockMovementSheetViewProps } from './StockMovementSheet.types';
import { StockMovementOpAndSnapshot } from './StockMovementOpAndSnapshot';
import { StockMovementPhotoField, StockMovementPhotoOverlays } from './StockMovementPhotoSection';
import './StockAgent.css';

const fieldGroupStyle: React.CSSProperties = { marginBottom: 12 };
const fieldLabelStyle: React.CSSProperties = { display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary, #475569)', marginBottom: 5 };
const hiddenInputStyle: React.CSSProperties = { display: 'none' };
const flexCenterStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 8 };
const flexBetweenStyle: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 };
const qtyControlsWrapStyle: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 8, width: 'auto' };
const qtyStepperBtnStyle: React.CSSProperties = { width: 40, height: 40, minWidth: 40, borderRadius: 8, border: '1px solid var(--border-color, #cbd5e1)', backgroundColor: 'var(--bg-subtle, #f8fafc)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 };
const qtyInputBoxStyle: React.CSSProperties = { width: 90, maxWidth: 110, minWidth: 60, flex: '0 0 90px', height: 40, textAlign: 'center', fontSize: 16, fontWeight: 700, border: '1px solid var(--border-color, #cbd5e1)', borderRadius: 8, outline: 'none', backgroundColor: 'var(--bg-card, #ffffff)', color: 'var(--text-primary, #0f172a)' };
const qtyUnitLabelStyle: React.CSSProperties = { fontSize: 13, color: 'var(--text-secondary, #64748b)', fontWeight: 600, marginLeft: 4 };
const sheetContentStyle: React.CSSProperties = { width: '100%', maxHeight: '90vh', display: 'flex', flexDirection: 'column', borderTopLeftRadius: 20, borderTopRightRadius: 20, overflow: 'hidden' };
const dragHandleWrapStyle: React.CSSProperties = { padding: '8px 0 4px', display: 'flex', justifyContent: 'center' };
const dragHandleBarStyle: React.CSSProperties = { width: 36, height: 4, borderRadius: 2, backgroundColor: 'var(--border-color, #cbd5e1)' };
const modalHeaderStyle: React.CSSProperties = { padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9' };
const headerTitleStyle: React.CSSProperties = { margin: 0, fontSize: 16, fontWeight: 700, color: '#1e293b' };
const closeBtnStyle: React.CSSProperties = { border: 'none', backgroundColor: 'transparent', padding: 4, cursor: 'pointer', color: '#64748b' };
const formBodyStyle: React.CSSProperties = { flex: 1, overflowY: 'auto', padding: '12px 16px 20px', WebkitOverflowScrolling: 'touch' };
const opPillsWrapStyle: React.CSSProperties = { display: 'flex', gap: 6, marginBottom: 12, backgroundColor: '#f1f5f9', padding: 3, borderRadius: 10 };
const helperTextStyle: React.CSSProperties = { marginTop: 4, fontSize: 11, color: '#64748b' };

export const StockMovementSheetMobile: React.FC<StockMovementSheetViewProps> = ({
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
    <div className="sm-modal-backdrop mobile" onClick={onClose}>
      <div
        className="sm-modal-container mobile stock-movement-bottom-drawer"
        onClick={(e) => e.stopPropagation()}
        style={sheetContentStyle}
      >
        {/* Mobile Pull / Drag Handle */}
        <div className="sm-drag-handle-wrap" style={dragHandleWrapStyle}>
          <div className="sm-drag-handle-bar" style={dragHandleBarStyle} />
        </div>

        {/* Mobile Header */}
        <div className="sm-modal-header mobile" style={modalHeaderStyle}>
          <div style={flexCenterStyle}>
            <span
              className="sm-header-status-dot"
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: operation === 'STOCK_IN' ? '#008069' : operation === 'STOCK_OUT' ? '#dc2626' : '#0284c7',
              }}
            />
            <h3 className="sm-header-title" style={headerTitleStyle}>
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
            style={closeBtnStyle}
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body - Scrollable Container */}
        <form
          onSubmit={handleSubmit}
          className="sm-form-body mobile"
          style={formBodyStyle}
        >
          <StockMovementOpAndSnapshot
            isMobile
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
                <span style={{ fontSize: 10, fontWeight: 600, color: '#059669', backgroundColor: '#ECFDF5', padding: '1px 5px', borderRadius: 4, border: '1px solid #A7F3D0' }}>
                  Current: {operation === 'STOCK_TRANSFER' || operation === 'STOCK_OUT' ? sourceBalance : totalAvailableStock} {unitName}
                </span>
              </div>
              <span className="stock-qty-total-badge" style={{ fontSize: 12, fontWeight: 700, color: '#008069' }}>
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
                <Minus size={16} color="#374151" />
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
                <Plus size={16} color="#374151" />
              </button>
              <span style={qtyUnitLabelStyle}>
                {unitName}
              </span>
            </div>

            <div className="stock-qty-helper" style={helperTextStyle}>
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
                    <span style={{ fontSize: 10, fontWeight: 600, color: '#dc2626' }}>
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
                    <span style={{ fontSize: 10, fontWeight: 600, color: '#008069' }}>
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
              </div>
            ) : (
              <div style={fieldGroupStyle}>
                <div style={flexBetweenStyle}>
                  <label style={{ ...fieldLabelStyle, marginBottom: 0 }}>
                    {operation === 'STOCK_IN' ? 'Destination Location (Inward)' : 'Source Location (Outward)'}
                  </label>
                  <span style={{ fontSize: 10, fontWeight: 600, color: operation === 'STOCK_IN' ? '#008069' : '#DC2626' }}>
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
            isMobile
            photoItems={photoItems}
            handlePhotoUpload={handlePhotoUpload}
            handleRemovePhoto={handleRemovePhoto}
            setZoomPhoto={setZoomPhoto}
          />

          {/* Remarks */}
          <div style={fieldGroupStyle}>
            <label style={fieldLabelStyle}>
              Remarks / Narration
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Physical stock count adjustment"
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

          {/* Mobile Sticky Footer Actions */}
          <div
            className="sm-footer-actions"
            style={{
              display: 'flex',
              gap: 10,
              paddingTop: 10,
              borderTop: '1px solid #f1f5f9',
              marginTop: 10,
            }}
          >
            <button
              type="button"
              onClick={onClose}
              className="sm-cancel-btn"
              style={{
                flex: 1,
                padding: '12px 0',
                borderRadius: 10,
                border: '1px solid #cbd5e1',
                backgroundColor: '#ffffff',
                color: '#475569',
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || (operation === 'STOCK_TRANSFER' && selectedLocationId === destinationLocationId)}
              className="sm-submit-btn"
              style={{
                flex: 2,
                padding: '12px 0',
                borderRadius: 10,
                border: 'none',
                backgroundColor: operation === 'STOCK_IN' ? '#008069' : operation === 'STOCK_OUT' ? '#dc2626' : '#0284c7',
                color: '#ffffff',
                fontSize: 14,
                fontWeight: 700,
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
          isMobile
          zoomPhoto={zoomPhoto}
          setZoomPhoto={setZoomPhoto}
          editingPhoto={editingPhoto}
          setEditingPhoto={setEditingPhoto}
          handleApplyEditedPhoto={handleApplyEditedPhoto}
          handlePhotoUpload={handlePhotoUpload}
        />
      </div>
    </div>
  );
};
