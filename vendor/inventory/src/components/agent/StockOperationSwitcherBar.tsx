import React from 'react';
import { Plus, Minus, ArrowRightLeft } from 'lucide-react';

interface StockOperationSwitcherBarProps {
  operation: 'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER';
  setOperation: (op: 'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER') => void;
  isMobile?: boolean;
}

const desktopTabBaseStyle: React.CSSProperties = {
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

const mobileTabBaseStyle: React.CSSProperties = {
  flex: 1,
  minHeight: 36,
  borderRadius: 6,
  fontSize: 12,
  fontWeight: 700,
  border: 'none',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 4,
  transition: 'all 0.15s cubic-bezier(0.25, 0.1, 0.25, 1)',
};

export const StockOperationSwitcherBar: React.FC<StockOperationSwitcherBarProps> = ({
  operation,
  setOperation,
  isMobile = false,
}) => {
  const baseStyle = isMobile ? mobileTabBaseStyle : desktopTabBaseStyle;
  const tabs: Array<{
    key: 'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER';
    label: string;
    activeBg: string;
    activeShadow: string;
    icon: React.ReactNode;
  }> = [
    {
      key: 'STOCK_IN',
      label: 'Stock In',
      activeBg: '#008069',
      activeShadow: '0 1px 3px rgba(0, 128, 105, 0.3)',
      icon: <Plus size={14} />,
    },
    {
      key: 'STOCK_OUT',
      label: 'Stock Out',
      activeBg: '#DC2626',
      activeShadow: '0 1px 3px rgba(220, 38, 38, 0.3)',
      icon: <Minus size={14} />,
    },
    {
      key: 'STOCK_TRANSFER',
      label: 'Transfer',
      activeBg: '#2563EB',
      activeShadow: '0 1px 3px rgba(37, 99, 235, 0.3)',
      icon: <ArrowRightLeft size={14} />,
    },
  ];

  return (
    <div
      style={{
        display: 'flex',
        gap: isMobile ? 4 : 6,
        backgroundColor: '#F1F5F9',
        padding: isMobile ? 2 : 4,
        borderRadius: isMobile ? 8 : 10,
        marginBottom: isMobile ? 6 : 0,
      }}
    >
      {tabs.map((tab) => {
        const active = operation === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => setOperation(tab.key)}
            style={{
              ...baseStyle,
              backgroundColor: active ? tab.activeBg : 'transparent',
              color: active ? '#FFFFFF' : '#475569',
              boxShadow: active ? tab.activeShadow : 'none',
            }}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
};
