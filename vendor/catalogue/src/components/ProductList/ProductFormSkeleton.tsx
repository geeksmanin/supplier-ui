import React from 'react';

export const ProductFormSkeleton: React.FC = () => (
  <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', width: '100%', padding: '0.875rem 1.25rem', boxSizing: 'border-box' }}>
    <style>{`
      @keyframes pfpShimmer {
        0% { background-position: -200% 0; }
        100% { background-position: 200% 0; }
      }
      .pfp-skeleton-shimmer {
        background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
        background-size: 200% 100%;
        animation: pfpShimmer 1.4s infinite linear;
        border-radius: 6px;
      }
    `}</style>
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div className="pfp-skeleton-shimmer" style={{ width: '32px', height: '32px' }} />
          <div>
            <div className="pfp-skeleton-shimmer" style={{ width: '180px', height: '22px', marginBottom: '6px' }} />
            <div className="pfp-skeleton-shimmer" style={{ width: '280px', height: '14px' }} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <div className="pfp-skeleton-shimmer" style={{ width: '70px', height: '30px' }} />
          <div className="pfp-skeleton-shimmer" style={{ width: '100px', height: '30px' }} />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div className="pfp-skeleton-shimmer" style={{ width: '140px', height: '16px' }} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
            <div className="pfp-skeleton-shimmer" style={{ height: '32px' }} />
            <div className="pfp-skeleton-shimmer" style={{ height: '32px' }} />
            <div className="pfp-skeleton-shimmer" style={{ height: '32px' }} />
            <div className="pfp-skeleton-shimmer" style={{ height: '32px' }} />
          </div>
        </div>
        <div style={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div className="pfp-skeleton-shimmer" style={{ width: '120px', height: '16px' }} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
            <div className="pfp-skeleton-shimmer" style={{ height: '32px' }} />
            <div className="pfp-skeleton-shimmer" style={{ height: '32px' }} />
            <div className="pfp-skeleton-shimmer" style={{ height: '32px' }} />
          </div>
        </div>
      </div>
    </div>
  </div>
);
