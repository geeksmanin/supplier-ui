import React from 'react';

export interface WhatsAppRichInputProps {
  value: string;
  onChange: (markdown: string) => void;
  placeholder?: string;
  onEnterSend?: (text?: string) => void;
  onPaste?: (e: React.ClipboardEvent<HTMLDivElement>) => void;
  onSelectionChange?: (hasSelection: boolean) => void;
  style?: React.CSSProperties;
  className?: string;
  autoFocus?: boolean;
  isExpanded?: boolean;
  showFloatingPaste?: boolean;
}

