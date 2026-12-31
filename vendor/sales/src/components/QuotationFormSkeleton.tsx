import React from 'react';

export const QuotationFormSkeleton: React.FC<{ variant: 'desktop' | 'mobile' }> = ({ variant }) => {
  if (variant === 'mobile') {
    return (
      <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ height: '40px', backgroundColor: '#e2e8f0', borderRadius: '8px' }} />
        {[1, 2, 3].map((k) => (
          <div key={k} style={{ height: '140px', backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0' }} />
        ))}
      </div>
    );
  }

  return (
    <div style={{ padding: '1.5rem 2rem', maxWidth: '1400px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ height: '56px', backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0' }} />
      {[1, 2].map((k) => (
        <div key={k} style={{ height: '220px', backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0' }} />
      ))}
    </div>
  );
};
