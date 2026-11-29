import React from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { StockOperationButtonProps } from './StockOperationButton.types';

export const StockTransferButton: React.FC<StockOperationButtonProps> = ({
  product = null,
  onTrigger,
  disabled = false,
  className = '',
  style = {},
  size = 'md',
}) => {
  const isSm = size === 'sm';
  const isLg = size === 'lg';

  const baseStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: isSm ? 4 : 6,
    backgroundColor: '#007AFF',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: isSm ? 6 : 8,
    padding: isSm ? '5px 10px' : isLg ? '10px 18px' : '7px 14px',
    fontSize: isSm ? 11.5 : isLg ? 14 : 12.5,
    fontWeight: 700,
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.6 : 1,
    boxShadow: '0 1px 3px rgba(0, 122, 255, 0.28)',
    transition: 'all 0.2s cubic-bezier(0.25, 0.1, 0.25, 1)',
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
    ...style,
  };

  return (
    <button
      type="button"
      className={`stock-action-btn stock-transfer-btn ${className}`}
      disabled={disabled}
      onClick={() => onTrigger('STOCK_TRANSFER', product)}
      title="Record Stock Transfer"
      style={baseStyle}
      onMouseDown={(e) => {
        if (!disabled) e.currentTarget.style.transform = 'scale(0.98)';
      }}
      onMouseUp={(e) => {
        e.currentTarget.style.transform = 'none';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'none';
      }}
    >
      <ArrowLeftRight size={isSm ? 13 : isLg ? 16 : 14} strokeWidth={2.4} />
      <span>Transfer</span>
    </button>
  );
};

