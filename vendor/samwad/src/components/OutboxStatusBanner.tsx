import React from 'react';
import { Clock, AlertCircle, RefreshCw } from 'lucide-react';
import { OutboxSummary } from '../store/samwadStore';

export interface OutboxStatusBannerProps {
  summary?: OutboxSummary;
  isFlushing?: boolean;
  onRetry?: () => void;
  compact?: boolean;
}

export const OutboxStatusBanner: React.FC<OutboxStatusBannerProps> = ({
  summary,
  isFlushing = false,
  onRetry,
  compact = false,
}) => {
  if (!summary || summary.total <= 0) {
    return null;
  }

  const hasFailed = summary.failed > 0;
  const label = hasFailed
    ? `${summary.failed} failed${summary.pending > 0 ? `, ${summary.pending} pending` : ''} message${summary.total === 1 ? '' : 's'}`
    : `${summary.pending} unsent message${summary.pending === 1 ? '' : 's'} waiting to send`;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="samwad-outbox-banner"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8px',
        padding: compact ? '5px 12px' : '7px 14px',
        fontSize: '0.76rem',
        fontWeight: 600,
        width: '100%',
        boxSizing: 'border-box',
        backgroundColor: hasFailed
          ? 'var(--color-danger-surface, #FEF2F2)'
          : 'var(--color-warning-surface, #FFFBEB)',
        color: hasFailed
          ? 'var(--color-danger-text, #991B1B)'
          : 'var(--color-warning-text, #92400E)',
        borderBottom: `1px solid ${
          hasFailed
            ? 'var(--color-danger-border, #FECACA)'
            : 'var(--color-warning-border, #FDE68A)'
        }`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
        {hasFailed ? (
          <AlertCircle size={14} style={{ flexShrink: 0 }} />
        ) : (
          <Clock size={14} style={{ flexShrink: 0 }} />
        )}
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {label}
        </span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={isFlushing}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '3px 9px',
            borderRadius: '12px',
            border: `1px solid ${
              hasFailed
                ? 'var(--color-danger-border, #FCA5A5)'
                : 'var(--color-warning-border, #FCD34D)'
            }`,
            backgroundColor: 'var(--color-surface, #FFFFFF)',
            color: hasFailed
              ? 'var(--color-danger-text, #B91C1C)'
              : 'var(--color-warning-text, #92400E)',
            fontSize: '0.72rem',
            fontWeight: 700,
            cursor: isFlushing ? 'default' : 'pointer',
            opacity: isFlushing ? 0.6 : 1,
            flexShrink: 0,
          }}
        >
          <RefreshCw size={11} className={isFlushing ? 'animate-spin' : ''} />
          <span>{isFlushing ? 'Sending...' : hasFailed ? 'Retry' : 'Send Now'}</span>
        </button>
      )}
    </div>
  );
};
