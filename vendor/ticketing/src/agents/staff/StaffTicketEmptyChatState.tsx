import React from 'react';
import { Headset } from 'lucide-react';

interface StaffTicketEmptyChatStateProps {
  isSplitView: boolean;
  onNavigateToTab?: (tabId: string) => void;
}

export const StaffTicketEmptyChatState: React.FC<StaffTicketEmptyChatStateProps> = ({
  isSplitView,
  onNavigateToTab,
}) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      backgroundColor: 'var(--bg-muted, #F0F2F5)',
      padding: '24px',
      textAlign: 'center',
    }}
  >
    <div
      style={{
        width: '80px',
        height: '80px',
        borderRadius: '50%',
        backgroundColor: 'var(--color-success-soft, #DCFCE7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '16px',
        boxShadow: '0 4px 12px rgba(0, 128, 105, 0.12)',
      }}
    >
      <Headset size={40} color="var(--color-primary, #008069)" />
    </div>
    <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary, #111B21)', margin: '0 0 8px' }}>
      Staff Resolution Room
    </h3>
    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary, #667781)', maxWidth: '380px', margin: '0 0 20px', lineHeight: 1.5 }}>
      Select a ticket from the left queue to review customer inquiries, reply in real-time, or transfer issues across departments.
    </p>
    {!isSplitView && onNavigateToTab && (
      <button
        type="button"
        onClick={() => onNavigateToTab('tickets')}
        style={{
          padding: '10px 20px',
          borderRadius: '24px',
          backgroundColor: 'var(--color-primary, #008069)',
          color: 'var(--text-on-primary, #FFFFFF)',
          border: 'none',
          fontWeight: 600,
          fontSize: '0.875rem',
          cursor: 'pointer',
          boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
        }}
      >
        Pick Ticket from Inbox →
      </button>
    )}
  </div>
);
