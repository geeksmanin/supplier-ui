import React from 'react';

export const Organisation360Skeleton: React.FC = () => {
  return (
    <div style={{ width: '100%', padding: '1.5rem', backgroundColor: '#ffffff', minHeight: '80vh', boxSizing: 'border-box' }}>
      <style>{`
        @keyframes org360SkeletonPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.35; }
        }
        .org-360-skeleton-box {
          background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
          background-size: 200% 100%;
          border-radius: 8px;
          animation: org360SkeletonPulse 1.4s ease-in-out infinite;
        }
      `}</style>

      {/* Header toolbar skeleton */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="org-360-skeleton-box" style={{ width: '38px', height: '38px', borderRadius: '10px' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div className="org-360-skeleton-box" style={{ width: '180px', height: '12px' }} />
            <div className="org-360-skeleton-box" style={{ width: '320px', height: '24px' }} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <div className="org-360-skeleton-box" style={{ width: '80px', height: '36px' }} />
          <div className="org-360-skeleton-box" style={{ width: '90px', height: '36px' }} />
          <div className="org-360-skeleton-box" style={{ width: '90px', height: '36px' }} />
        </div>
      </div>

      {/* Tabs bar skeleton */}
      <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem', marginBottom: '1.5rem' }}>
        {[100, 90, 80, 140, 90, 110, 120, 100].map((w, i) => (
          <div key={i} className="org-360-skeleton-box" style={{ width: `${w}px`, height: '28px', borderRadius: '6px' }} />
        ))}
      </div>

      {/* 4-column compact details card skeleton */}
      <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem 1.75rem' }}>
          {[...Array(12)].map((_, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <div className="org-360-skeleton-box" style={{ width: '75px', height: '10px' }} />
              <div className="org-360-skeleton-box" style={{ width: '140px', height: '18px' }} />
            </div>
          ))}
        </div>
      </div>

      {/* Child organisations section card skeleton */}
      <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div className="org-360-skeleton-box" style={{ width: '180px', height: '20px' }} />
          <div className="org-360-skeleton-box" style={{ width: '120px', height: '32px' }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
          {[1, 2].map(idx => (
            <div key={idx} className="org-360-skeleton-box" style={{ height: '110px', borderRadius: '10px' }} />
          ))}
        </div>
      </div>
    </div>
  );
};
