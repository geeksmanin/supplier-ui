import React from 'react';

export const styles = {
  desktopContainer: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    maxHeight: '100%',
    minHeight: 0,
    width: '100%',
    maxWidth: '100%',
    minWidth: 0,
    backgroundColor: '#EFEAE2',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    position: 'relative',
    overflow: 'hidden'
  },
  header: {
    height: '60px',
    backgroundColor: '#F0F2F5',
    padding: '10px 16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottom: '1px solid #E9EDEF',
    zIndex: 10,
    flexShrink: 0
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  avatar: {
    width: '42px',
    height: '42px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    flexShrink: 0
  },
  titleContainer: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center'
  },
  headerTitle: {
    fontSize: '1rem',
    fontWeight: 700,
    color: '#111B21'
  },
  headerSubtitle: {
    fontSize: '0.78rem',
    color: '#667781'
  },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  iconBtn: {
    background: 'none',
    border: 'none',
    padding: '6px',
    cursor: 'pointer',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  chatStream: {
    flex: 1,
    overflowY: 'auto',
    overflowX: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    maxWidth: '100%',
    minWidth: 0,
    position: 'relative'
  },
  streamInner: {
    width: '100%',
    maxWidth: '100%',
    minWidth: 0,
    padding: '12px 20px 24px 20px',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  customCardWrapper: {
    margin: '10px 0 16px 0'
  },
  floatingNavContainer: {
    position: 'absolute',
    bottom: '78px',
    right: '24px',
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
  inputBar: {
    minHeight: '62px',
    backgroundColor: '#F0F2F5',
    padding: '8px 16px',
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    borderTop: '1px solid #E9EDEF',
    zIndex: 10,
    position: 'relative'
  },
  innerDesktopBar: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  desktopIconBtn: {
    background: 'none',
    border: 'none',
    padding: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  desktopInputBox: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#FFFFFF',
    borderRadius: '8px',
    border: '1px solid #E9EDEF',
    padding: '0 12px',
    display: 'flex',
    alignItems: 'center',
    transition: 'border-color 0.15s ease, box-shadow 0.15s ease'
  },
  desktopTextInput: {
    flex: 1,
    border: 'none',
    outline: 'none',
    fontSize: '0.94rem',
    color: '#111B21',
    padding: '11px 4px',
    backgroundColor: 'transparent'
  },
  desktopSendBtn: {
    background: 'none',
    border: 'none',
    padding: '8px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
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
    padding: '8px 16px',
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
  },
  dragDropOverlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    border: '3px dashed #008069',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    zIndex: 100,
    pointerEvents: 'none'
  }
} satisfies Record<string, React.CSSProperties>;

