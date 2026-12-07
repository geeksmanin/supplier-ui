import React from 'react';

export const GROUP_AVATAR_WRAPPER_STYLE: React.CSSProperties = {
  position: 'relative',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: '0.75rem',
};

export const GROUP_AVATAR_EDIT_BADGE_STYLE: React.CSSProperties = {
  position: 'absolute',
  bottom: '2px',
  right: '2px',
  width: '32px',
  height: '32px',
  borderRadius: '50%',
  backgroundColor: 'var(--color-primary, #008069)',
  color: '#FFFFFF',
  border: '2.5px solid #FFFFFF',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
  cursor: 'pointer',
};

export const PRESET_GROUP_ICONS = [
  '👥', '📦', '🚚', '🏢', '🛠️', '💼', '🛒', '⚡',
  '🎯', '💻', '💰', '🔒', '🏷️', '📋', '🌟', '🏭',
];

export const PRESET_GROUP_COLORS = [
  '#DCFCE7', '#E0F2FE', '#FEF3C7', '#F3E8FF',
  '#FCE7F3', '#FFEDD5', '#E2E8F0', '#CCFBF1',
];

export function isImageAvatarUrl(value?: string): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  return (
    trimmed.startsWith('/api/v1/media/') ||
    trimmed.startsWith('/media/') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('blob:')
  );
}

export interface WhatsAppGroupIconPickerModalProps {
  initialIcon: string;
  initialColor: string;
  variant?: 'desktop' | 'mobile';
  onClose: () => void;
  onSave: (icon: string, color: string) => Promise<void> | void;
  onUploadPhoto?: (file: File) => Promise<string>;
}
