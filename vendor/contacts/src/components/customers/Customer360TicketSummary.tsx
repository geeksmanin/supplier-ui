import React from 'react';

interface Customer360TicketSummaryProps {
  tickets: Array<{ status?: string }>;
  isMobile?: boolean;
}

const STAT_BUCKETS = [
  { key: 'open', label: 'Open', bg: 'rgba(245, 158, 11, 0.14)', border: 'rgba(245, 158, 11, 0.35)', color: 'var(--color-warning, goldenrod)' },
  { key: 'in_progress', label: 'In Progress', bg: 'rgba(37, 99, 235, 0.1)', border: 'rgba(37, 99, 235, 0.3)', color: 'var(--color-primary, royalblue)' },
  { key: 'resolved', label: 'Resolved', bg: 'rgba(22, 163, 74, 0.12)', border: 'rgba(22, 163, 74, 0.3)', color: 'var(--color-success, green)' },
  { key: 'closed', label: 'Closed', bg: 'var(--color-surface-secondary, rgba(15, 23, 42, 0.05))', border: 'var(--color-border, rgba(15, 23, 42, 0.14))', color: 'var(--color-text-secondary, gray)' },
] as const;

export const Customer360TicketSummary: React.FC<Customer360TicketSummaryProps> = ({
  tickets,
  isMobile = false,
}) => {
  const list = Array.isArray(tickets) ? tickets : [];
  const counts: Record<string, number> = { open: 0, in_progress: 0, resolved: 0, closed: 0 };
  for (const t of list) {
    if (t?.status && Object.prototype.hasOwnProperty.call(counts, t.status)) {
      counts[t.status] += 1;
    }
  }

  return (
    <div
      style={{
        display: isMobile ? 'grid' : 'flex',
        gridTemplateColumns: isMobile ? '1fr 1fr' : undefined,
        gap: isMobile ? '0.5rem' : '1rem',
        marginBottom: isMobile ? '1rem' : '1.25rem',
      }}
    >
      {STAT_BUCKETS.map((bucket) => (
        <div
          key={bucket.key}
          style={{
            flex: isMobile ? undefined : 1,
            backgroundColor: bucket.bg,
            border: `1px solid ${bucket.border}`,
            borderRadius: isMobile ? '8px' : '10px',
            padding: isMobile ? '0.5rem' : '0.75rem',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: isMobile ? '1.1rem' : '1.25rem', fontWeight: 800, color: bucket.color }}>
            {counts[bucket.key]}
          </div>
          <div style={{ fontSize: isMobile ? '0.7rem' : '0.75rem', fontWeight: 600, color: bucket.color }}>
            {bucket.label}
          </div>
        </div>
      ))}
    </div>
  );
};
