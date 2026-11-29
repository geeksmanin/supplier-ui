import React from 'react';

export type FormattingType = 'bold' | 'italic' | 'underline' | 'strike' | 'code' | 'numbered_list' | 'bullet_list' | 'quote';

export interface WhatsAppFormattingToolbarProps {
  isOpen: boolean;
  onClose?: () => void;
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
  editorRef?: React.RefObject<HTMLElement | null>;
  onApplyFormat: (type: FormattingType) => void;
  showClipboardActions?: boolean;
  onToggleExpand?: () => void;
  isExpanded?: boolean;
  style?: React.CSSProperties;
}

