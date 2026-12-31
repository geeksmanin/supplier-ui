import React from 'react';

export const stylesPart9: Record<string, React.CSSProperties> = {
  childOrgActionLink: {
    display: 'inline-flex',
    alignItems: 'center',
    color: '#64748b',
    transition: 'color 0.15s ease',
  },
  childOrgTagsRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flexWrap: 'wrap',
    marginTop: '2px',
  },
  childOrgGroupBadge: {
    fontSize: '0.7rem',
    fontWeight: 600,
    color: '#4338ca',
    backgroundColor: '#e0e7ff',
    padding: '1px 6px',
    borderRadius: '4px',
  },
  childOrgTypeBadge: {
    fontSize: '0.7rem',
    fontWeight: 600,
    color: '#0369a1',
    backgroundColor: '#e0f2fe',
    padding: '1px 6px',
    borderRadius: '4px',
  },
  childOrgMetaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '0.75rem',
    color: '#64748b',
    marginTop: '2px',
  },
  strongMutedDark: {
    color: '#334155',
  },
  addressCard: {
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '1rem',
    backgroundColor: '#f8fafc',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  addressTypeBadge: {
    fontSize: '0.7rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    color: '#4f46e5',
    backgroundColor: '#e0e7ff',
    padding: '0.15rem 0.5rem',
    borderRadius: '4px',
    width: 'fit-content',
    marginBottom: '0.5rem',
  },
  addressLineText: {
    fontSize: '0.9rem',
    color: '#1e293b',
    fontWeight: 600,
  },
  addressSubText: {
    fontSize: '0.85rem',
    color: '#475569',
    fontWeight: 500,
  },
  marginTop1rem: {
    marginTop: '1rem',
  },
  flexColGap15: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  opacityHalf: {
    opacity: 0.5,
  },
  flexShrink0: {
    flexShrink: 0,
  },
};
