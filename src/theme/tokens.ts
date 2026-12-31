export const theme = {
  colors: {
    primary: 'var(--primary, #1a56db)',
    primaryHover: 'var(--primary-hover, #1e429f)',
    secondary: 'var(--secondary, #10b981)',
    bgMain: 'var(--bg-main, #f9fafb)',
    bgCard: 'var(--bg-card, #ffffff)',
    textMain: 'var(--text-main, #111827)',
    textMuted: 'var(--text-muted, #6b7280)',
    textDark: 'var(--text-dark, #1e293b)',
    border: 'var(--border, #e5e7eb)',
    borderSubtle: 'var(--border-subtle, #e2e8f0)',
    warning: 'var(--warning, #ef4444)',
    successBg: 'var(--success-bg, #ecfdf5)',
    successText: 'var(--success-text, #10b981)',
    successBorder: 'var(--success-border, #a7f3d0)',
    headerBg: 'var(--header-bg, #0b2240)',
    chatHeaderBg: 'var(--chat-header-bg, #17375E)',
    chatBg: 'var(--chat-bg, #efeae2)',
    danger: 'var(--danger, #b91c1c)',
    dangerBg: 'var(--danger-bg, #fef2f2)',
    dangerText: 'var(--danger-text, #b91c1c)',
    dangerBorder: 'var(--danger-border, #fee2e2)',
  }
};

export const statusThemes: Record<string, { bg: string; color: string; border: string; barColor: string; dotColor: string }> = {
  ACTIVE: {
    bg: '#f0fdf4',
    color: '#16a34a',
    border: '1px solid #bbf7d0',
    barColor: '#22c55e',
    dotColor: '#4ade80'
  },
  EXPIRING: {
    bg: '#fffbeb',
    color: '#d97706',
    border: '1px solid #fde68a',
    barColor: '#f59e0b',
    dotColor: '#fbbf24'
  },
  EXPIRED: {
    bg: '#fef2f2',
    color: '#dc2626',
    border: '1px solid #fecaca',
    barColor: '#ef4444',
    dotColor: '#f87171'
  },
  DEFAULT: {
    bg: '#f8fafc',
    color: '#64748b',
    border: '1px solid #e2e8f0',
    barColor: '#94a3b8',
    dotColor: '#cbd5e1'
  }
};

export const statusColors: Record<string, string> = {
  PAID: '#10b981',
  UNPAID: '#ef4444',
  PARTIALLY_PAID: '#f59e0b',
  OVERDUE: '#dc2626',
  APPROVED: '#10b981',
  CONFIRMED: '#10b981',
  FULFILLED: '#10b981',
  CLOSED: '#10b981',
  PENDING: '#f59e0b',
  DRAFT: '#f59e0b',
  CANCELLED: '#ef4444',
  REJECTED: '#ef4444',
  DEFAULT: '#64748b',
};

export const ticketStatusStyles: Record<string, { color: string; backgroundColor: string; border: string }> = {
  OPEN: { color: '#1e40af', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe' },
  IN_PROGRESS: { color: '#b45309', backgroundColor: '#fef3c7', border: '1px solid #fde68a' },
  RESOLVED: { color: '#15803d', backgroundColor: '#dcfce7', border: '1px solid #bbf7d0' },
  CLOSED: { color: '#4b5563', backgroundColor: '#f3f4f6', border: '1px solid #e5e7eb' },
};

export const ticketPriorityStyles: Record<string, { color: string }> = {
  HIGH: { color: '#ef4444' },
  MEDIUM: { color: '#f59e0b' },
  LOW: { color: '#10b981' },
  DEFAULT: { color: '#10b981' },
};
