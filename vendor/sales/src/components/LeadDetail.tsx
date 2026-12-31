import React from 'react';
import { useMediaQuery, Button } from '@geeksman/core-ui';
import { useLeadDetail } from '../hooks/useLeadDetail';
import { LeadDetailDesktop } from './LeadDetail.desktop';
import { LeadDetailMobile } from './LeadDetail.mobile';

export const LeadDetail: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { loading, subProps, navigateBackToList } = useLeadDetail();

  if (loading) {
    return (
      <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {[1, 2, 3].map((k) => (
          <div key={k} style={{ height: '72px', borderRadius: '12px', backgroundColor: '#f1f5f9' }} />
        ))}
      </div>
    );
  }

  if (!subProps) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: '#ef4444', fontFamily: 'Inter, system-ui, sans-serif' }}>
        Lead not found or has been deleted.
        <div style={{ marginTop: '1rem' }}>
          <Button onClick={navigateBackToList} variant="secondary">
            &larr; Back to Leads
          </Button>
        </div>
      </div>
    );
  }

  return isDesktop ? (
    <LeadDetailDesktop {...subProps} />
  ) : (
    <LeadDetailMobile {...subProps} />
  );
};
