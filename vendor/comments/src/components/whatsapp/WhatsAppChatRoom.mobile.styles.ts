import React from 'react';

export const styles = {
  roomContainer: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    maxHeight: '100vh',
    backgroundColor: '#EFEAE2',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    position: 'relative',
    overflow: 'hidden'
  },
  header: {
    backgroundColor: '#008069',
    color: '#ffffff',
    padding: 'calc(0.5rem + env(safe-area-inset-top, 0px)) 0.75rem 0.5rem 0.75rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 20,
    flexShrink: 0,
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    flex: 1,
    minWidth: 0
  },
  backBtn: {
    background: 'none',
    border: 'none',
    padding: '4px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatar: {
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    flexShrink: 0
  },
  titleContainer: {
    flex: 1,
    minWidth: 0,
    marginLeft: '4px'
  },
  headerTitle: {
    fontSize: '0.98rem',
    fontWeight: 700,
    color: '#ffffff',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  },
  headerSubtitle: {
    fontSize: '0.74rem',
    color: 'rgba(255, 255, 255, 0.85)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.65rem'
  },
  iconBtn: {
    background: 'none',
    border: 'none',
    padding: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%'
  },
  chatStream: {
    flex: 1,
    minHeight: 0,
    overflowY: 'auto',
    overflowX: 'hidden',
    padding: '8px 0 16px 0',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    width: '100%',
    maxWidth: '100%',
    boxSizing: 'border-box'
  },
  floatingNavContainer: {
    position: 'absolute',
    bottom: '72px',
    right: '16px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    zIndex: 25,
    pointerEvents: 'auto',
  },
  floatingNavBtn: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: '#202C33',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    boxShadow: '0 4px 10px rgba(0, 0, 0, 0.35)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'transform 0.15s ease, background-color 0.15s ease',
    outline: 'none',
    padding: 0,
  },
  customCardWrapper: {
    margin: '8px 12px 12px 12px'
  },
  inputBar: {
    backgroundColor: '#F0F2F5',
    padding: '6px 8px calc(6px + env(safe-area-inset-bottom, 0px)) 8px',
    boxSizing: 'border-box',
    width: '100%',
    flexShrink: 0,
    zIndex: 10
  },
  formContainer: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: '6px',
    width: '100%',
    boxSizing: 'border-box'
  },
  inputBox: {
    flex: 1,
    position: 'relative',
    minWidth: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: '24px',
    border: '1px solid #E9EDEF',
    display: 'flex',
    alignItems: 'flex-end',
    padding: '4px 8px 4px 8px',
    boxShadow: '0 1px 2px rgba(11, 20, 26, 0.1)',
    transition: 'border-color 0.15s ease, box-shadow 0.15s ease'
  },
  innerIconBtn: {
    background: 'none',
    border: 'none',
    padding: '6px 5px',
    height: '34px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    flexShrink: 0,
    alignSelf: 'flex-end',
    marginBottom: '2px'
  },
  textInput: {
    flex: 1,
    minWidth: 0,
    width: '100%',
    border: 'none',
    borderTop: 'none',
    borderBottom: 'none',
    borderLeft: 'none',
    borderRight: 'none',
    outline: 'none',
    boxShadow: 'none',
    WebkitAppearance: 'none',
    fontSize: '0.96rem',
    lineHeight: '1.4',
    color: '#111B21',
    padding: '7px 4px 7px 4px',
    backgroundColor: 'transparent',
    resize: 'none',
    wordBreak: 'break-word',
    whiteSpace: 'pre-wrap',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
    minHeight: '24px',
    maxHeight: '120px',
    overflowY: 'hidden'
  },
  sendFab: {
    width: '46px',
    height: '46px',
    borderRadius: '50%',
    backgroundColor: '#008069',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    flexShrink: 0,
    boxShadow: '0 2px 4px rgba(0, 128, 105, 0.4)',
    alignSelf: 'flex-end',
    marginBottom: '2px'
  },
  menuDropdown: {
    position: 'absolute',
    top: '32px',
    right: 0,
    backgroundColor: '#ffffff',
    borderRadius: '8px',
    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.2)',
    padding: '0.4rem 0',
    minWidth: '150px',
    zIndex: 9999
  },
  menuItem: {
    width: '100%',
    padding: '0.65rem 1rem',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    textAlign: 'left',
    fontSize: '0.9rem',
    color: '#111B21'
  },
  draftTableContainer: {
    backgroundColor: '#FFFFFF',
    borderTop: '1px solid #E9EDEF',
    padding: '8px 12px',
    boxShadow: '0 -2px 8px rgba(0, 0, 0, 0.05)',
    zIndex: 10
  },
  draftTableHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '6px'
  },
  draftTableCloseBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '4px',
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  }
} satisfies Record<string, React.CSSProperties>;

