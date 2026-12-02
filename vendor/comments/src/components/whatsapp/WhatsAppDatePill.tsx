import React from 'react';

export interface WhatsAppDatePillProps {
  date: string;
}

export const WhatsAppDatePill: React.FC<WhatsAppDatePillProps> = ({ date }) => {
  return (
    <div style={styles.container}>
      <div style={styles.pill}>{date}</div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    margin: '12px 0 8px 0',
    width: '100%',
    pointerEvents: 'none'
  },
  pill: {
    backgroundColor: '#FFFFFF',
    color: '#54656F',
    fontSize: '0.72rem',
    fontWeight: 600,
    padding: '4px 12px',
    borderRadius: '8px',
    boxShadow: '0 1px 1px rgba(11, 20, 26, 0.12)',
    letterSpacing: '0.02em',
    textTransform: 'uppercase'
  }
};
