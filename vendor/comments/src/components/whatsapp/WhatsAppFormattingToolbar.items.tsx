import React from 'react';
import { ListOrdered, List, Quote } from 'lucide-react';
import { FormattingType } from './WhatsAppFormattingToolbar.types';

export interface ToolbarItemDefinition {
  id: FormattingType;
  label: string;
  icon: React.ReactNode;
  tooltip: string;
}

export function getToolbarItemDefinitions(styles: Record<string, React.CSSProperties>): ToolbarItemDefinition[] {
  return [
    {
      id: 'bold',
      label: 'B',
      tooltip: 'Bold (*text*)',
      icon: <span style={styles.boldGlyph}>B</span>
    },
    {
      id: 'italic',
      label: 'I',
      tooltip: 'Italic (_text_)',
      icon: <span style={styles.italicGlyph}>I</span>
    },
    {
      id: 'underline',
      label: 'U',
      tooltip: 'Underline (<u>text</u>)',
      icon: <span style={styles.underlineGlyph}>U</span>
    },
    {
      id: 'strike',
      label: 'S',
      tooltip: 'Strikethrough (~text~)',
      icon: <span style={styles.strikeGlyph}>S</span>
    },
    {
      id: 'code',
      label: '< >',
      tooltip: 'Monospace (`text`)',
      icon: <span style={styles.codeGlyph}>&lt;&gt;</span>
    },
    {
      id: 'numbered_list',
      label: '1.',
      tooltip: 'Numbered List (1. text)',
      icon: <ListOrdered size={16} strokeWidth={2.4} />
    },
    {
      id: 'bullet_list',
      label: '•',
      tooltip: 'Bulleted List (- text)',
      icon: <List size={16} strokeWidth={2.4} />
    },
    {
      id: 'quote',
      label: '”',
      tooltip: 'Quote (> text)',
      icon: <Quote size={15} strokeWidth={2.4} />
    }
  ];
}
