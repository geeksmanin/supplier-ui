import React from 'react';

export const dashboardStyles = {
  container: {
    fontFamily: '"Outfit", "Inter", sans-serif',
    color: '#1e293b',
  } as React.CSSProperties,
  headerSection: {
    marginBottom: '2rem',
  } as React.CSSProperties,
  title: {
    fontSize: '1.75rem',
    fontWeight: 800,
    color: '#0f172a',
    margin: '0 0 0.5rem 0',
  } as React.CSSProperties,
  subtitle: {
    fontSize: '0.875rem',
    color: '#64748b',
    margin: 0,
  } as React.CSSProperties,
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2rem',
  } as React.CSSProperties,
  card: (borderColor: string): React.CSSProperties => ({
    backgroundColor: '#ffffff',
    borderLeft: `4px solid ${borderColor}`,
    borderTop: '1px solid #e2e8f0',
    borderRight: '1px solid #e2e8f0',
    borderBottom: '1px solid #e2e8f0',
    borderRadius: '16px',
    padding: '1.5rem',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  }),
  cardLabel: {
    fontSize: '0.75rem',
    fontWeight: 700,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.05em',
    color: '#64748b',
    marginBottom: '0.5rem',
  } as React.CSSProperties,
  cardValue: {
    fontSize: '2.25rem',
    fontWeight: 800,
    color: '#0f172a',
    margin: '0.5rem 0',
  } as React.CSSProperties,
  cardDesc: {
    fontSize: '0.75rem',
    color: '#94a3b8',
    margin: 0,
  } as React.CSSProperties,
};
