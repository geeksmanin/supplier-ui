import React from 'react';
import { partyLedgerStyles as s } from './partyLedger.styles';

export interface LedgerSkeletonCardsProps {
  rows?: number;
}

export const LedgerSkeletonCards: React.FC<LedgerSkeletonCardsProps> = ({ rows = 5 }) => (
  <div style={s.skeletonList} role="status" aria-busy="true" aria-label="Loading ledger records">
    {Array.from({ length: rows }).map((_, idx) => (
      <div key={idx} style={s.skeletonCard}>
        <div style={s.skeletonRowTop}>
          <div style={s.skeletonBarWide} />
          <div style={s.skeletonBarShort} />
        </div>
        <div style={s.skeletonBarMid} />
      </div>
    ))}
  </div>
);
