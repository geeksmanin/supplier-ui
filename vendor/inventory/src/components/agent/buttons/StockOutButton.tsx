import React from 'react';
import { Minus } from 'lucide-react';
import { StockOperationButtonProps } from './StockOperationButton.types';

export const StockOutButton: React.FC<StockOperationButtonProps> = ({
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
    backgroundColor: '#DC2626',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: isSm ? 6 : 8,
    padding: isSm ? '5px 10px' : isLg ? '10px 18px' : '7px 14px',
    fontSize: isSm ? 11.5 : isLg ? 14 : 12.5,
    fontWeight: 700,
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.6 : 1,
    boxShadow: '0 1px 3px rgba(220, 38, 38, 0.28)',
    transition: 'all 0.2s cubic-bezier(0.25, 0.1, 0.25, 1)',
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
    ...style,
  };

  return (
    <button
      type="button"
      className={`stock-action-btn stock-out-btn ${className}`}
      disabled={disabled}
      onClick={() => onTrigger('STOCK_OUT', product)}
      title="Record Stock Outward"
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
      <Minus size={isSm ? 13 : isLg ? 16 : 14} strokeWidth={2.4} />
      <span>Stock Out</span>
    </button>
  );
};

