import React, { useEffect, useState } from 'react';
import { shortcutManager } from './ShortcutManager';
import { useShortcutAction } from './hooks';
import { ShortcutsHelpModal } from './ShortcutsHelpModal';

export interface ShortcutProviderProps {
  children: React.ReactNode;
}

export const ShortcutProvider: React.FC<ShortcutProviderProps> = ({ children }) => {
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    return shortcutManager.attachGlobalListener();
  }, []);

  useShortcutAction(
    'global.shortcuts_help',
    () => {
      setHelpOpen((prev) => !prev);
    },
    {
      scope: 'global',
      defaultShortcut: 'shift+/',
      label: 'Show Keyboard Shortcuts',
      category: 'General',
      allowInInput: false,
    }
  );

  return (
    <>
      {children}
      <ShortcutsHelpModal isOpen={helpOpen} onClose={() => setHelpOpen(false)} />
    </>
  );
};
