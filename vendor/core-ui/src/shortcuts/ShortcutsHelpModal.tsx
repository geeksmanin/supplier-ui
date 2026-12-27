import React, { useMemo } from 'react';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useRegisteredActions, useShortcutAction, useShortcutScope } from './hooks';
import { ShortcutsHelpModalDesktop } from './ShortcutsHelpModal.desktop';
import { ShortcutsHelpModalMobile } from './ShortcutsHelpModal.mobile';
import type { ShortcutHelpItem } from './types';

interface ShortcutsHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function formatShortcutBadge(shortcut: string): string {
  if (!shortcut) return '';
  const isMac =
    typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/i.test(navigator.platform);
  return shortcut
    .split(' ')
    .map((chord) =>
      chord
        .split('+')
        .map((part) => {
          if (part === 'mod') return isMac ? '⌘' : 'Ctrl';
          if (part === 'ctrl') return 'Ctrl';
          if (part === 'meta') return isMac ? '⌘' : 'Win';
          if (part === 'alt') return isMac ? '⌥' : 'Alt';
          if (part === 'shift') return 'Shift';
          if (part === 'escape') return 'Esc';
          if (part === 'space') return 'Space';
          return part.length === 1 ? part.toUpperCase() : part[0].toUpperCase() + part.slice(1);
        })
        .join(' + ')
    )
    .join(' then ');
}

export const ShortcutsHelpModal: React.FC<ShortcutsHelpModalProps> = ({ isOpen, onClose }) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { actions, bindings, activeScopes } = useRegisteredActions();

  useShortcutScope('modal:shortcuts-help', isOpen);
  useShortcutAction('modal.shortcuts_help.close', onClose, {
    scope: 'modal:shortcuts-help',
    defaultShortcut: 'escape',
    label: 'Close Shortcuts Help',
    allowInInput: true,
    enabled: isOpen,
  });

  const grouped = useMemo(() => {
    const map = new Map<string, ShortcutHelpItem[]>();
    for (const action of actions) {
      const key = bindings[action.id] || action.defaultShortcut || '';
      if (!key) continue;
      const cat = action.category || 'General';
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push({
        id: action.id,
        label: action.label,
        scope: action.scope,
        key,
      });
    }
    return Array.from(map.entries());
  }, [actions, bindings]);

  const View = isDesktop ? ShortcutsHelpModalDesktop : ShortcutsHelpModalMobile;
  return (
    <View
      isOpen={isOpen}
      onClose={onClose}
      grouped={grouped}
      activeScopes={activeScopes}
      formatBadge={formatShortcutBadge}
    />
  );
};
