import React from 'react';
import { GRNItemPackagingDisplay } from './GRNListTypes';

interface GRNItemPackagingQtyProps {
  display: GRNItemPackagingDisplay;
  compact?: boolean;
  align?: 'left' | 'right';
}

export const GRNItemPackagingQty: React.FC<GRNItemPackagingQtyProps> = ({
  display,
  compact = false,
  align = 'right',
}) => {
  const showPackBreakdown = display.packagingName !== 'Unit' || display.packagingSize !== 1;
  return (
    <div style={{ textAlign: align }}>
      <span style={{ fontWeight: 700, fontSize: compact ? '0.75rem' : '0.875rem', color: '#0f172a' }}>
        {display.packQty}
      </span>
      {showPackBreakdown && (
        <>
          <div style={{ fontSize: compact ? '0.65rem' : '0.7rem', color: '#64748b', fontWeight: 600 }}>
            {display.packagingName} ({display.packagingSize}x)
          </div>
          <div style={{ fontSize: compact ? '0.62rem' : '0.68rem', color: '#94a3b8' }}>
            = {display.baseUnits.toLocaleString()} units
          </div>
        </>
      )}
      {!showPackBreakdown && display.baseUnits !== display.packQty && (
        <div style={{ fontSize: compact ? '0.62rem' : '0.68rem', color: '#94a3b8' }}>
          = {display.baseUnits.toLocaleString()} units
        </div>
      )}
    </div>
  );
};
