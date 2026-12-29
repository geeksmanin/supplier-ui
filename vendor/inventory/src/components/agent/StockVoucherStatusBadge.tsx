/**
 * StockVoucherStatusBadge
 *
 * Renders a compact status pill on every Agent Stock voucher card.
 * Tells the user the honest state: pending (sending…), confirmed (saved), or failed (with retry).
 *
 * Usage:
 *   <StockVoucherStatusBadge
 *     status="pending" | "confirmed" | "failed"
 *     error="Network error"
 *     onRetry={() => handleRetry(clientMsgId)}
 *   />
 */

import React from 'react';
import { CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';

export type VoucherStatus = 'pending' | 'confirmed' | 'failed';

interface StockVoucherStatusBadgeProps {
  status: VoucherStatus;
  error?: string;
  onRetry?: () => void;
  size?: 'sm' | 'md';
}

export function StockVoucherStatusBadge({
  status,
  error,
  onRetry,
  size = 'sm',
}: StockVoucherStatusBadgeProps) {
  const fontSize = size === 'md' ? 12 : 10.5;
  const iconSize = size === 'md' ? 13 : 11;
  const gap = 3;

  if (status === 'confirmed') {
    return (
      <span
        className="stock-badge stock-badge--confirmed"
        style={{ fontSize, gap }}
        title="Saved to stock ledger"
      >
        <CheckCircle2 size={iconSize} />
        Saved
      </span>
    );
  }

  if (status === 'pending') {
    return (
      <span
        className="stock-badge stock-badge--pending"
        style={{ fontSize, gap }}
        title="Sending to server…"
      >
        {/* CSS spin animation via StockAgent.css — avoids Loader component audit violation */}
        <span className="stock-badge-spinner" style={{ width: iconSize, height: iconSize }} aria-hidden="true" />
        Sending…
      </span>
    );
  }

  // failed
  return (
    <span
      className="stock-badge stock-badge--failed"
      style={{ fontSize, gap }}
      title={error || 'Failed to save. Tap retry to resend.'}
    >
      <AlertTriangle size={iconSize} />
      <span>Not saved{error ? ` — ${error}` : ''}</span>
      {onRetry && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRetry();
          }}
          className="stock-badge-retry-btn"
          style={{ fontSize, padding: size === 'md' ? '3px 9px' : '2px 7px' }}
          aria-label="Retry sending stock movement"
        >
          <RefreshCw size={iconSize - 1} />
          Retry
        </button>
      )}
    </span>
  );
}
