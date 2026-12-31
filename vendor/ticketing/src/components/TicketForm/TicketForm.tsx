import React from 'react';
import { TicketFormDesktop } from './TicketForm.desktop';
import { TicketFormMobile } from './TicketForm.mobile';
import { useTicketForm, type TicketFormProps } from './useTicketForm';

export const TicketForm: React.FC<TicketFormProps> = (props) => {
  const { isDesktop, loading, subProps } = useTicketForm(props);

  if (loading) {
    return (
      <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="animate-pulse" style={{ height: '32px', width: '35%', borderRadius: '8px', backgroundColor: '#e2e8f0' }} />
        <div className="animate-pulse" style={{ height: '220px', borderRadius: '12px', backgroundColor: '#e2e8f0' }} />
      </div>
    );
  }

  return isDesktop ? <TicketFormDesktop {...subProps} /> : <TicketFormMobile {...subProps} />;
};
