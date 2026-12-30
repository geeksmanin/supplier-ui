import React from 'react';

export interface DataListPaginationProps {
  itemsCount: number;
  loading: boolean;
  hasMore?: boolean;
  totalCount?: number;
  onLoadMore?: () => void;
}

export const DataListPagination: React.FC<DataListPaginationProps> = ({
  itemsCount,
  loading,
  hasMore,
  totalCount,
  onLoadMore,
}) => {
  if (itemsCount === 0) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0.75rem 0 1.25rem 0', gap: '0.5rem', width: '100%' }}>
      {hasMore ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem', width: '100%' }}>
          <button
            type="button"
            disabled={loading}
            onClick={onLoadMore}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              width: '100%',
              maxWidth: '320px',
              padding: '0.65rem 1.25rem',
              borderRadius: '12px',
              backgroundColor: loading ? '#f1f5f9' : '#ffffff',
              border: '1.5px solid #e2e8f0',
              color: loading ? '#94a3b8' : '#008069',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
            }}
          >
            {loading ? (
              <span>Loading more records...</span>
            ) : (
              <span>Load More Records</span>
            )}
          </button>
          {totalCount && totalCount > itemsCount && (
            <span style={{ fontSize: '0.7rem', color: '#64748b' }}>
              Showing {itemsCount} of {totalCount} records
            </span>
          )}
        </div>
      ) : (
        <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 500, padding: '0.25rem 0' }}>
          Showing all {totalCount || itemsCount} records
        </div>
      )}
    </div>
  );
};
