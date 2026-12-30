import { useEffect, useRef, useState } from 'react';
import { shortcutManager } from './ShortcutManager';
import type { ActionDefinition, BoundHandlerOptions, ShortcutBindingMap, ShortcutScope } from './types';

/**
 * Push a shortcut scope onto the LIFO scope stack while `active` is true.
 * Modal and dropdown scopes automatically isolate lower scopes (pages, forms, global).
 */
export function useShortcutScope(scope: ShortcutScope, active = true) {
  useEffect(() => {
    if (!active) return;
    return shortcutManager.pushScope(scope);
  }, [scope, active]);
}

/**
 * Bind a live React handler to a canonical Action ID without attaching a DOM listener.
 * Uses refs internally so re-renders never cause stale closures or listener churn.
 */
export function useShortcutAction(
  actionId: string,
  handler: ((e: KeyboardEvent) => void | boolean) | undefined,
  options: BoundHandlerOptions = {}
) {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  const whenRef = useRef(options.when);
  whenRef.current = options.when;

  const enabled = Boolean(handler) && options.enabled !== false;

  useEffect(() => {
    if (!enabled) return;
    return shortcutManager.bindHandler(
      actionId,
      (e) => handlerRef.current?.(e),
      {
        ...options,
        enabled: true,
        when: options.when ? () => Boolean(whenRef.current?.()) : undefined,
      }
    );
    // Re-bind only when structural registration options change, not when handler identity changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    actionId,
    enabled,
    options.scope,
    options.allowInInput,
    options.allowRepeat,
    options.globalOverride,
    options.preventDefault,
    options.stopPropagation,
    options.defaultShortcut,
    options.label,
    options.category,
  ]);
}

export function useRegisteredActions(): {
  actions: ActionDefinition[];
  bindings: ShortcutBindingMap;
  activeScopes: ShortcutScope[];
} {
  const [snapshot, setSnapshot] = useState(() => ({
    actions: shortcutManager.getActions(),
    bindings: shortcutManager.getAllBindings(),
    activeScopes: shortcutManager.getActiveScopes(),
  }));

  useEffect(() => {
    const sync = () => {
      setSnapshot({
        actions: shortcutManager.getActions(),
        bindings: shortcutManager.getAllBindings(),
        activeScopes: shortcutManager.getActiveScopes(),
      });
    };
    sync();
    return shortcutManager.subscribe(sync);
  }, []);

  return snapshot;
}
