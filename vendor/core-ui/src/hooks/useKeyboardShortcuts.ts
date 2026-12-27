import { useEffect, RefObject } from 'react';
import {
  shortcutManager,
  matchShortcut,
  useShortcutAction,
  useShortcutScope,
} from '../shortcuts';

export interface UseFormKeyboardShortcutsOptions {
  containerRef?: RefObject<HTMLElement>;
  onSave?: (e: any) => void;
  onCancel?: (e: any) => void;
  onAddLine?: () => void;
}

export interface UseListKeyboardShortcutsOptions {
  onCreateNew?: () => void;
  searchInputRef?: RefObject<HTMLInputElement>;
}

// Default settings (kept for backward compatibility)
export const DEFAULT_SHORTCUTS = {
  saveForm: 'ctrl+s',
  cancelForm: 'escape',
  newItem: 'alt+n',
  focusSearch: '/',
  addLine: 'alt+a',
};

export { matchShortcut };

export function getShortcutBindings() {
  const map = shortcutManager.getAllBindings();
  return {
    saveForm: map['form.save'] || DEFAULT_SHORTCUTS.saveForm,
    cancelForm: map['form.cancel'] || DEFAULT_SHORTCUTS.cancelForm,
    newItem: map['list.new'] || DEFAULT_SHORTCUTS.newItem,
    focusSearch: map['list.focus_search'] || DEFAULT_SHORTCUTS.focusSearch,
    addLine: map['form.add_line'] || DEFAULT_SHORTCUTS.addLine,
  };
}

export function useFormKeyboardShortcuts({
  containerRef,
  onSave,
  onCancel,
  onAddLine,
}: UseFormKeyboardShortcutsOptions) {
  // Focus first editable input on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      const container = containerRef?.current || document;
      const selector =
        'input:not([disabled]):not([readonly]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), button.select-trigger, .select-trigger';
      const inputs = container.querySelectorAll(selector);
      let firstInput: HTMLElement | null = null;
      for (let i = 0; i < inputs.length; i++) {
        const input = inputs[i] as HTMLElement;
        if (!input.closest('.desktop-search-container')) {
          firstInput = input;
          break;
        }
      }
      if (firstInput) {
        firstInput.focus();
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [containerRef]);

  useShortcutScope('form', true);

  useShortcutAction(
    'form.save',
    onSave ? (e) => onSave(e) : undefined,
    {
      scope: 'form',
      defaultShortcut: DEFAULT_SHORTCUTS.saveForm,
      label: 'Save Form',
      category: 'Form',
      allowInInput: true,
    }
  );

  useShortcutAction(
    'form.cancel',
    onCancel ? (e) => onCancel(e) : undefined,
    {
      scope: 'form',
      defaultShortcut: DEFAULT_SHORTCUTS.cancelForm,
      label: 'Cancel / Back',
      category: 'Form',
      allowInInput: true,
    }
  );

  useShortcutAction(
    'form.add_line',
    onAddLine ? () => onAddLine() : undefined,
    {
      scope: 'form',
      defaultShortcut: DEFAULT_SHORTCUTS.addLine,
      label: 'Add Line Item',
      category: 'Form',
      allowInInput: true,
    }
  );
}

export function useListKeyboardShortcuts({
  onCreateNew,
  searchInputRef,
}: UseListKeyboardShortcutsOptions) {
  useShortcutScope('list', true);

  useShortcutAction(
    'list.new',
    onCreateNew ? () => onCreateNew() : undefined,
    {
      scope: 'list',
      defaultShortcut: DEFAULT_SHORTCUTS.newItem,
      label: 'Create New Item',
      category: 'List',
      allowInInput: true,
    }
  );

  useShortcutAction(
    'list.focus_search',
    () => {
      const searchInput = (searchInputRef?.current ||
        document.querySelector(
          'input[placeholder*="Search" i], input[type="search"]'
        )) as HTMLElement | null;
      if (searchInput) {
        searchInput.focus();
        return true;
      }
      return false;
    },
    {
      scope: 'list',
      defaultShortcut: DEFAULT_SHORTCUTS.focusSearch,
      label: 'Focus Search',
      category: 'List',
      allowInInput: false,
    }
  );
}
