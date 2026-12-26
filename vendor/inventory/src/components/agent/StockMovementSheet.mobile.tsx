import React, { useEffect, useRef } from 'react';
import { X, Camera, Plus, Minus, Trash2, Image as ImageIcon } from 'lucide-react';
import { SearchableEntitySelect, Select, resolveMediaUrl, ImageEditorModal, useShortcutAction, useShortcutScope } from '@geeksman/core-ui';
import { useStockMovementForm } from '../../hooks/useStockMovementForm';
import { StockMovementSheetProps } from './StockMovementSheet.types';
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

export const StockMovementSheetMobile: React.FC<StockMovementSheetProps> = (props) => {
  const { isOpen, onClose, initialProduct, locationsList } = props;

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
    activeMultiplier,
    computedTotalQuantity,
    handleStepQty,
    selectedLocationId,
    setSelectedLocationId,
    destinationLocationId,
    setDestinationLocationId,
    locationOptions,
    batchCode,
    setBatchCode,
    narration,
    setNarration,
    photoItems,
    handlePhotoUpload,
    handleRemovePhoto,
    zoomPhoto,
    setZoomPhoto,
    submitting,
    handleSubmit,
    fetchCatalogueVariants,
    editingPhoto,
    setEditingPhoto,
    handleApplyEditedPhoto,
  } = useStockMovementForm(props);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const pushedRef = useRef(false);

  useShortcutScope('modal:stock-movement-mobile', isOpen);
  useShortcutAction('modal.stock_movement_mobile.close', () => onCloseRef.current(), {
    scope: 'modal:stock-movement-mobile',
    defaultShortcut: 'escape',
    label: 'Close Stock Movement Sheet',
    allowInInput: true,
    enabled: isOpen,
  });

  useEffect(() => {
    if (!isOpen) return;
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
  }, [isOpen]);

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
          {/* Operation Toggle Tabs */}
          <div className="sm-op-pills-wrap" style={opPillsWrapStyle}>
            <button
              type="button"
              onClick={() => setOperation('STOCK_IN')}
              style={{
                flex: 1,
                padding: '9px 0',
                border: 'none',
                borderRadius: 8,
                backgroundColor: operation === 'STOCK_IN' ? '#008069' : 'transparent',
                color: operation === 'STOCK_IN' ? '#ffffff' : '#64748b',
                fontWeight: 700,
                fontSize: 12,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              🟢 Stock In
            </button>
            <button
              type="button"
              onClick={() => setOperation('STOCK_OUT')}
              style={{
                flex: 1,
                padding: '9px 0',
                border: 'none',
                borderRadius: 8,
                backgroundColor: operation === 'STOCK_OUT' ? '#dc2626' : 'transparent',
                color: operation === 'STOCK_OUT' ? '#ffffff' : '#64748b',
                fontWeight: 700,
                fontSize: 12,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              🔴 Stock Out
            </button>
            <button
              type="button"
              onClick={() => setOperation('STOCK_TRANSFER')}
              style={{
                flex: 1,
                padding: '9px 0',
                border: 'none',
                borderRadius: 8,
                backgroundColor: operation === 'STOCK_TRANSFER' ? '#0284c7' : 'transparent',
                color: operation === 'STOCK_TRANSFER' ? '#ffffff' : '#64748b',
                fontWeight: 700,
                fontSize: 12,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              🔄 Transfer
            </button>
          </div>

          {/* Product Selection */}
          <div style={fieldGroupStyle}>
            <label style={fieldLabelStyle}>
              Catalogue Item
            </label>
            {initialProduct ? (
              <div
                style={{
                  padding: '10px 14px',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: 8,
                  fontSize: 14,
                  fontWeight: 600,
                  color: '#0f172a',
                }}
              >
                {initialProduct.variant_name} ({initialProduct.sku_code || 'N/A'})
              </div>
            ) : (
              <SearchableEntitySelect<any>
                value={selectedVariantId}
                onChange={(val, entity) => {
                  setSelectedVariantId(String(val || ''));
                  setSelectedProductEntity(entity || null);
                }}
                fetchEntities={fetchCatalogueVariants}
                selectedEntity={selectedProductEntity}
                getEntityId={(item) => String(item.variant_id || item.id || '')}
                getEntityLabel={(item) => `${item.variant_name || item.name || ''} (${item.sku_code || 'SKU N/A'})`}
                getEntitySubtext={(item) => `Stock: ${item.available_quantity ?? 0} ${item.unit_name || 'Units'}`}
                placeholder="Search products by name, SKU or barcode..."
                variant="filter"
                clearable={true}
              />
            )}
          </div>

          {/* Live Inventory Snapshot for Selected Transaction */}
          {(selectedProductEntity || initialProduct) && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '9px 12px',
                borderRadius: 10,
                marginBottom: 12,
                backgroundColor: operation === 'STOCK_IN' ? '#F0FDF4' : operation === 'STOCK_OUT' ? '#FEF2F2' : '#EFF6FF',
                border: `1.5px solid ${operation === 'STOCK_IN' ? '#BBF7D0' : operation === 'STOCK_OUT' ? '#FECACA' : '#BFDBFE'}`,
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                fontSize: 11,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span
                  style={{
                    fontWeight: 700,
                    color: operation === 'STOCK_IN' ? '#15803D' : operation === 'STOCK_OUT' ? '#B91C1C' : '#1D4ED8',
                  }}
                >
                  {operation === 'STOCK_IN' ? '📥 Target Inward:' : operation === 'STOCK_OUT' ? '📤 Source Outward:' : '🔄 Route:'}
                </span>
                <span style={{ color: '#1F2937', fontWeight: 600 }}>
                  {operation === 'STOCK_TRANSFER' ? (
                    `${locationsList.find((l) => l.id === selectedLocationId)?.name || 'Source'} (${sourceBalance}) ➔ ${locationsList.find((l) => l.id === destinationLocationId)?.name || 'Dest'} (${destBalance})`
                  ) : operation === 'STOCK_OUT' ? (
                    `${locationsList.find((l) => l.id === selectedLocationId)?.name || 'Source'}: ${sourceBalance} ${unitName} available`
                  ) : (
                    `${locationsList.find((l) => l.id === selectedLocationId)?.name || 'Dest'}: ${sourceBalance} ${unitName} current`
                  )}
                </span>
              </div>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: '#008069',
                  padding: '2px 6px',
                  backgroundColor: '#FFFFFF',
                  borderRadius: 5,
                  border: '1px solid #A7F3D0',
                  whiteSpace: 'nowrap',
                }}
              >
                Total: {totalAvailableStock.toLocaleString()} {unitName}
              </span>
            </div>
          )}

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

          {/* Photo Capture & Upload */}
          <div style={fieldGroupStyle}>
            <div style={flexBetweenStyle}>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#475569' }}>
                Photos (Voucher Metadata)
              </label>
              <span style={{ fontSize: 11, color: '#8696a0' }}>{photoItems.length} attached</span>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '9px 14px',
                  backgroundColor: '#f0fdf4',
                  border: '1px solid #86efac',
                  borderRadius: 8,
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#15803d',
                  userSelect: 'none',
                }}
              >
                <Camera size={16} />
                <span>Camera</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  style={hiddenInputStyle}
                  onChange={handlePhotoUpload}
                />
              </label>

              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '9px 14px',
                  backgroundColor: '#f0f2f5',
                  border: '1px solid #d1d7db',
                  borderRadius: 8,
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#008069',
                  userSelect: 'none',
                }}
              >
                <ImageIcon size={16} />
                <span>Gallery</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  style={hiddenInputStyle}
                  onChange={handlePhotoUpload}
                />
              </label>

              {photoItems.map((item, idx) => {
                const displaySrc = item.previewUrl || (item.serverPath ? resolveMediaUrl(item.serverPath) : '');
                return (
                  <div
                    key={item.id || idx}
                    style={{
                      position: 'relative',
                      width: 48,
                      height: 48,
                      borderRadius: 8,
                      overflow: 'hidden',
                      border: '1px solid #d1d7db',
                      backgroundColor: '#f8fafc',
                      flexShrink: 0,
                    }}
                    onClick={() => displaySrc && setZoomPhoto(displaySrc)}
                  >
                    <img
                      src={displaySrc}
                      alt={`Proof ${idx + 1}`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" fill="%23cbd5e1" viewBox="0 0 24 24"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>';
                      }}
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemovePhoto(idx);
                      }}
                      title="Remove Photo"
                      style={{
                        position: 'absolute',
                        top: 2,
                        right: 2,
                        backgroundColor: 'rgba(0,0,0,0.65)',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '50%',
                        width: 18,
                        height: 18,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      <Trash2 size={10} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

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

        {/* Zoom Lightbox */}
        {zoomPhoto && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0,0,0,0.85)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 9999,
              padding: 20,
            }}
            onClick={() => setZoomPhoto(null)}
          >
            <div style={{ position: 'relative', maxWidth: '90%', maxHeight: '90%' }}>
              <img
                src={zoomPhoto}
                alt="Enlarged proof"
                style={{ maxWidth: '100%', maxHeight: '85vh', borderRadius: 8, objectFit: 'contain' }}
              />
              <button
                type="button"
                onClick={() => setZoomPhoto(null)}
                style={{
                  position: 'absolute',
                  top: -12,
                  right: -12,
                  backgroundColor: '#ffffff',
                  color: '#000000',
                  border: 'none',
                  borderRadius: '50%',
                  width: 32,
                  height: 32,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <X size={18} />
              </button>
            </div>
          </div>
        )}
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
      </div>
    </div>
  );
};
