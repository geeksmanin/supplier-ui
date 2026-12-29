import React from 'react';
import { useShortcutAction, useShortcutScope } from '@geeksman/core-ui';

interface GRNShortcutBinderProps {
  saving: boolean;
  onSave: () => void;
}

export const GRNShortcutBinder: React.FC<GRNShortcutBinderProps> = ({ saving, onSave }) => {
  useShortcutScope('form', true);
  useShortcutAction(
    'form.save',
    () => {
      if (!saving) onSave();
    },
    {
      scope: 'form',
      defaultShortcut: 'mod+s',
      label: 'Save GRN',
      category: 'Form',
      allowInInput: true,
    }
  );
  return null;
};
