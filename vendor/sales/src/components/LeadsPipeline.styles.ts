import React from 'react';

export const leadsPipelineStyles: Record<string, React.CSSProperties> = {
  page: {
    padding: '1.25rem 2rem',
    fontFamily: 'Inter, system-ui, sans-serif',
    backgroundColor: '#f8fafc',
    minHeight: '100vh',
    boxSizing: 'border-box',
  },
  headerToolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.25rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  title: {
    margin: 0,
    fontSize: '1.35rem',
    fontWeight: 800,
    color: '#0f172a',
  },
  subtitle: {
    fontSize: '0.8rem',
    color: '#64748b',
    marginTop: '0.2rem',
  },
  searchInput: {
    width: '100%',
    padding: '0.5rem 0.75rem',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '0.85rem',
    backgroundColor: '#ffffff',
    outline: 'none',
    boxSizing: 'border-box',
  },
  viewSwitcher: {
    display: 'flex',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    overflow: 'hidden',
    backgroundColor: '#ffffff',
  },
  stageChipsRow: {
    display: 'flex',
    gap: '0.5rem',
    overflowX: 'auto',
    paddingBottom: '0.75rem',
    marginBottom: '0.5rem',
  },
  kanbanGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '1rem',
    alignItems: 'start',
    overflowX: 'auto',
    paddingBottom: '2rem',
  },
  skeletonCard: {
    height: '320px',
    borderRadius: '12px',
    backgroundColor: '#f1f5f9',
  },
};
