import React from 'react';

export const SubscriptionFormSkeleton: React.FC<{ variant: 'desktop' | 'mobile' }> = ({ variant }) => {
  if (variant === 'mobile') {
    return (
      <div style={{ padding: '1rem', backgroundColor: '#f8fafc', minHeight: '100vh', boxSizing: 'border-box' }}>
        <div style={{ height: '36px', backgroundColor: '#e2e8f0', borderRadius: '8px', marginBottom: '1rem' }} />
        {[1, 2, 3].map(cardIdx => (
          <div key={cardIdx} style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1rem', marginBottom: '1rem' }}>
            <div style={{ width: '140px', height: '16px', borderRadius: '4px', backgroundColor: '#e2e8f0', marginBottom: '1rem' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ width: '100%', height: '40px', borderRadius: '8px', backgroundColor: '#e2e8f0' }} />
              <div style={{ width: '100%', height: '40px', borderRadius: '8px', backgroundColor: '#e2e8f0' }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div style={{ padding: '1rem 1.5rem', width: '100%', boxSizing: 'border-box', backgroundColor: '#f8fafc', minHeight: '100vh', fontFamily: '"Outfit", "Inter", sans-serif' }}>
      <div style={{ height: '38px', backgroundColor: '#e2e8f0', borderRadius: '7px', marginBottom: '1rem' }} />
      {[1, 2].map(cardIdx => (
        <div key={cardIdx} style={{ backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', padding: '1rem', marginBottom: '0.85rem', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ width: '160px', height: '16px', borderRadius: '4px', backgroundColor: '#e2e8f0', marginBottom: '1rem' }} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
            {[1, 2, 3].map(itemIdx => (
              <div key={itemIdx}>
                <div style={{ width: '70px', height: '11px', borderRadius: '3px', backgroundColor: '#f1f5f9', marginBottom: '6px' }} />
                <div style={{ width: '100%', height: '34px', borderRadius: '6px', backgroundColor: '#e2e8f0' }} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
