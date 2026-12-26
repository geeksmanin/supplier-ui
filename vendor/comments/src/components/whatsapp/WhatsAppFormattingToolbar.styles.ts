import React from 'react';

export const styles = {
  pillContainer: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '3px',
    backgroundColor: '#1f2c34',
    borderRadius: '22px',
    padding: '4px 6px',
    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.42)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    zIndex: 120,
    animation: 'waPillPop 0.18s cubic-bezier(0.16, 1, 0.3, 1) forwards',
    userSelect: 'none',
    transformOrigin: 'bottom left',
    maxWidth: 'calc(100vw - 32px)',
    overflowX: 'auto',
    scrollbarWidth: 'none'
  },
  stackedContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    backgroundColor: '#1f2c34',
    borderRadius: '16px',
    padding: '6px 8px',
    boxShadow: '0 4px 18px rgba(0, 0, 0, 0.45)',
    border: '1px solid rgba(255, 255, 255, 0.12)',
    zIndex: 120,
    animation: 'waPillPop 0.18s cubic-bezier(0.16, 1, 0.3, 1) forwards',
    userSelect: 'none',
    transformOrigin: 'bottom left',
    maxWidth: 'calc(100vw - 32px)',
    boxSizing: 'border-box'
  },
  topRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    width: '100%',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    paddingBottom: '5px',
    overflowX: 'auto',
    scrollbarWidth: 'none'
  },
  bottomRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '3px',
    width: '100%',
    overflowX: 'auto',
    scrollbarWidth: 'none'
  },
  itemBtn: {
    background: 'none',
    border: 'none',
    color: '#E9EDEF',
    width: '32px',
    height: '30px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    padding: 0,
    transition: 'background-color 0.12s ease, transform 0.1s ease',
    outline: 'none'
  },
  itemBtnActive: {
    backgroundColor: '#00a884',
    color: '#ffffff'
  },
  boldGlyph: {
    fontWeight: 800,
    fontSize: '15px',
    lineHeight: 1
  },
  italicGlyph: {
    fontStyle: 'italic',
    fontWeight: 600,
    fontSize: '15px',
    lineHeight: 1,
    fontFamily: 'Georgia, serif'
  },
  underlineGlyph: {
    textDecoration: 'underline',
    fontWeight: 700,
    fontSize: '15px',
    lineHeight: 1
  },
  strikeGlyph: {
    textDecoration: 'line-through',
    fontWeight: 600,
    fontSize: '15px',
    lineHeight: 1
  },
  codeGlyph: {
    fontFamily: 'monospace',
    fontWeight: 700,
    fontSize: '13px',
    letterSpacing: '-1.5px',
    lineHeight: 1
  },
  divider: {
    width: '1px',
    height: '18px',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    margin: '0 3px',
    flexShrink: 0
  },
  clipActionBtn: {
    background: 'none',
    border: 'none',
    color: '#E9EDEF',
    height: '28px',
    padding: '0 8px',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: 600,
    letterSpacing: '0.02em',
    whiteSpace: 'nowrap',
    transition: 'background-color 0.12s ease',
    outline: 'none',
    flexShrink: 0
  }
} satisfies Record<string, React.CSSProperties>;

