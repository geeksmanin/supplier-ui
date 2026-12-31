import React from 'react';
import { Plus, Minus, ArrowRightLeft } from 'lucide-react';
import { AgentProductItem } from '../../hooks/useInventoryAgent';

interface LiveStockBreakdownFooterProps {
  product: AgentProductItem;
  onClose: () => void;
  onStockIn?: (product: AgentProductItem) => void;
  onStockOut?: (product: AgentProductItem) => void;
  onStockTransfer?: (product: AgentProductItem) => void;
}

const actionBtnBase: React.CSSProperties = {
  flex: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 4,
  padding: '9px 0',
  color: '#FFFFFF',
  borderRadius: 8,
  fontSize: 12,
  fontWeight: 700,
  border: 'none',
  cursor: 'pointer',
};

export const LiveStockBreakdownFooter: React.FC<LiveStockBreakdownFooterProps> = ({
  product,
  onClose,
  onStockIn,
  onStockOut,
  onStockTransfer,
}) => (
  <div
    style={{
      padding: '12px 20px',
      borderTop: '1px solid #E2E8F0',
      backgroundColor: '#F8FAFC',
      display: 'flex',
      gap: 8,
    }}
  >
    {onStockIn && (
      <button
        type="button"
        onClick={() => {
          onClose();
          onStockIn(product);
        }}
        style={{ ...actionBtnBase, backgroundColor: '#008069' }}
      >
        <Plus size={14} />
        <span>Stock In</span>
      </button>
    )}

    {onStockOut && (
      <button
        type="button"
        onClick={() => {
          onClose();
          onStockOut(product);
        }}
        style={{ ...actionBtnBase, backgroundColor: '#DC2626' }}
      >
        <Minus size={14} />
        <span>Stock Out</span>
      </button>
    )}

    {onStockTransfer && (
      <button
        type="button"
        onClick={() => {
          onClose();
          onStockTransfer(product);
        }}
        style={{ ...actionBtnBase, backgroundColor: '#2563EB' }}
      >
        <ArrowRightLeft size={14} />
        <span>Transfer</span>
      </button>
    )}

    <button
      type="button"
      onClick={onClose}
      style={{
        padding: '9px 16px',
        backgroundColor: '#FFFFFF',
        color: '#475569',
        borderRadius: 8,
        fontSize: 12,
        fontWeight: 600,
        border: '1px solid #CBD5E1',
        cursor: 'pointer',
      }}
    >
      Close
    </button>
  </div>
);
