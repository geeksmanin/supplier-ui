import React from 'react';

export const contactFormStylesPart4 = {

  mobileTwoCol: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '6px',
  } as React.CSSProperties,

  mobilePinStateCol: {
    display: 'grid',
    gridTemplateColumns: '120px 1fr',
    gap: '6px',
  } as React.CSSProperties,

  mobileStickyBottom: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    backgroundColor: '#ffffff',
    padding: '10px 16px',
    borderTop: '1px solid #e2e8f0',
    display: 'flex',
    gap: '8px',
    boxShadow: '0 -2px 10px rgba(0,0,0,0.05)',
  } as React.CSSProperties,

  mobileStickyBtn: {
    flex: 1,
  } as React.CSSProperties,

  mobileCheckRow: {
    display: 'flex',
    gap: '12px',
  } as React.CSSProperties,
};
