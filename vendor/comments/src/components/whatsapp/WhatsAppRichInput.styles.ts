import React from 'react';

export const containerStyle: React.CSSProperties = {
  position: 'relative',
  flex: 1,
  display: 'flex',
  alignItems: 'stretch',
  alignSelf: 'stretch',
  width: '100%',
  minWidth: 0
};

export const placeholderStyle: React.CSSProperties = {
  position: 'absolute',
  left: '4px',
  top: '11px',
  color: '#8696a0',
  fontSize: '0.94rem',
  pointerEvents: 'none',
  userSelect: 'none',
  lineHeight: '22px',
  whiteSpace: 'nowrap'
};

export const defaultEditorStyle: React.CSSProperties = {
  flex: 1,
  width: '100%',
  minHeight: '24px',
  maxHeight: '120px',
  overflowY: 'auto',
  overflowX: 'hidden',
  overscrollBehavior: 'contain',
  WebkitOverflowScrolling: 'touch',
  outline: 'none',
  border: 'none',
  fontSize: '0.94rem',
  color: '#111b21',
  padding: '11px 4px',
  lineHeight: '22px',
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-word',
  backgroundColor: 'transparent',
  boxSizing: 'border-box'
};

export const expandedEditorStyle: React.CSSProperties = {
  ...defaultEditorStyle,
  minHeight: '180px',
  maxHeight: '65vh',
  overflowY: 'auto',
  lineHeight: '23px',
  padding: '12px 6px'
};

