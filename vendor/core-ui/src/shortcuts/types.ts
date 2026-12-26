export type ShortcutScope =
  | 'global'
  | 'page'
  | 'list'
  | 'form'
  | 'grid'
  | 'voucher'
  | 'modal'
  | 'dropdown'
  | (string & {});

export interface ActionDefinition {
  id: string;
  label: string;
  category?: string;
  description?: string;
  defaultShortcut?: string;
  scope: ShortcutScope;
  /** Allow firing when focus is inside an input, textarea, select, or contentEditable. */
  allowInInput?: boolean;
  /** Allow firing even when a modal or dropdown scope is on top of the stack. */
  globalOverride?: boolean;
  /** Allow firing on key repeat (e.g. ArrowDown/ArrowUp). Default false. */
  allowRepeat?: boolean;
  /** Call e.preventDefault() when handled. Default true. */
  preventDefault?: boolean;
  /** Call e.stopPropagation() when handled. Default true. */
  stopPropagation?: boolean;
  /** Optional static precondition. */
  when?: () => boolean;
  /** Optional static handler (return false to pass through). */
  handler?: (e: KeyboardEvent) => void | boolean;
}

export interface BoundHandlerOptions {
  scope?: ShortcutScope;
  enabled?: boolean;
  allowInInput?: boolean;
  allowRepeat?: boolean;
  globalOverride?: boolean;
  preventDefault?: boolean;
  stopPropagation?: boolean;
  when?: () => boolean;
  label?: string;
  category?: string;
  defaultShortcut?: string;
}

export type ShortcutBindingMap = Record<string, string>;

export interface ShortcutHelpItem {
  id: string;
  label: string;
  scope: string;
  key: string;
}

export interface ShortcutsHelpModalViewProps {
  isOpen: boolean;
  onClose: () => void;
  grouped: Array<[string, ShortcutHelpItem[]]>;
  activeScopes: ShortcutScope[];
  formatBadge: (shortcut: string) => string;
}
