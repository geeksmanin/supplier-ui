import React from 'react';
import { StockActionBarProps } from './StockOperationButton.types';
import { StockInButton } from './StockInButton';
import { StockOutButton } from './StockOutButton';
import { StockTransferButton } from './StockTransferButton';
import { LiveStockButton } from './LiveStockButton';

export const StockActionBar: React.FC<StockActionBarProps> = ({
  product = null,
  freezeProduct = false,
  enableProductSearch = false,
  resolveDefaultLocations,
  onTriggerOperation,
  onShowLiveStock,
  showStockIn = true,
  showStockOut = true,
  showStockTransfer = true,
  showLiveStock = true,
  disabled = false,
  className = '',
  style = {},
  size = 'md',
}) => {
  const containerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: size === 'sm' ? 6 : 8,
    flexWrap: 'nowrap',
    overflowX: 'auto',
    whiteSpace: 'nowrap',
    scrollbarWidth: 'none',
    ...style,
  };

  return (
    <div className={`stock-action-bar ${className}`} style={containerStyle}>
      {showStockIn && (
        <StockInButton
          product={product}
          freezeProduct={freezeProduct}
          enableProductSearch={enableProductSearch}
          resolveDefaultLocations={resolveDefaultLocations}
          onTrigger={onTriggerOperation}
          disabled={disabled}
          size={size}
        />
      )}

      {showStockOut && (
        <StockOutButton
          product={product}
          freezeProduct={freezeProduct}
          enableProductSearch={enableProductSearch}
          resolveDefaultLocations={resolveDefaultLocations}
          onTrigger={onTriggerOperation}
          disabled={disabled}
          size={size}
        />
      )}

      {showStockTransfer && (
        <StockTransferButton
          product={product}
          freezeProduct={freezeProduct}
          enableProductSearch={enableProductSearch}
          resolveDefaultLocations={resolveDefaultLocations}
          onTrigger={onTriggerOperation}
          disabled={disabled}
          size={size}
        />
      )}

      {showLiveStock && onShowLiveStock && (
        <LiveStockButton
          product={product}
          freezeProduct={freezeProduct}
          onShowLiveStock={onShowLiveStock}
          disabled={disabled}
          size={size}
        />
      )}
    </div>
  );
};

