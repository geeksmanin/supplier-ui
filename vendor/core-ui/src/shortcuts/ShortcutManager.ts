import type {
  ActionDefinition,
  BoundHandlerOptions,
  ShortcutBindingMap,
  ShortcutScope,
} from './types';

const STORAGE_KEY = 'erp_keyboard_shortcuts';
const CHORD_TIMEOUT_MS = 1000;

/**
 * Legacy keys from the original DEFAULT_SHORTCUTS map in useKeyboardShortcuts.ts,
 * mapped to canonical Action IDs so existing user preferences in localStorage keep working.
 */
const LEGACY_KEY_TO_ACTION: Record<string, string> = {
  saveForm: 'form.save',
  cancelForm: 'form.cancel',
  newItem: 'list.new',
  focusSearch: 'list.focus_search',
  addLine: 'form.add_line',
};

const ACTION_TO_LEGACY_KEY: Record<string, string> = {
  'form.save': 'saveForm',
  'form.cancel': 'cancelForm',
  'list.new': 'newItem',
  'list.focus_search': 'focusSearch',
  'form.add_line': 'addLine',
};

interface BoundEntry {
  token: number;
  actionId: string;
  handler: (e: KeyboardEvent) => void | boolean;
  options: BoundHandlerOptions;
}

interface ScopeEntry {
  token: number;
  scope: ShortcutScope;
}

function isBlockingScope(scope: ShortcutScope): boolean {
  return (
    scope === 'modal' ||
    scope.startsWith('modal:') ||
    scope === 'dropdown' ||
    scope.startsWith('dropdown:')
  );
}

export function isInputElement(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable || target.getAttribute('contenteditable') === 'true') return true;
  return false;
}

function normalizeSingleCombo(combo: string): string {
  const parts = combo
    .toLowerCase()
    .trim()
    .split('+')
    .map((p) => p.trim())
    .filter(Boolean);

  let hasMod = false;
  let hasCtrl = false;
  let hasAlt = false;
  let hasShift = false;
  let hasMeta = false;
  let key = '';

  for (const part of parts) {
    if (part === 'mod') hasMod = true;
    else if (part === 'ctrl' || part === 'control') hasCtrl = true;
    else if (part === 'alt' || part === 'option') hasAlt = true;
    else if (part === 'shift') hasShift = true;
    else if (part === 'meta' || part === 'cmd' || part === 'command') hasMeta = true;
    else if (part === 'esc') key = 'escape';
    else key = part;
  }

  // Normalize ctrl / cmd / mod: keep explicit 'ctrl' if only ctrl was requested,
  // or 'mod' when 'mod' was specified.
  const mods: string[] = [];
  if (hasMod) mods.push('mod');
  if (hasCtrl) mods.push('ctrl');
  if (hasMeta) mods.push('meta');
  if (hasAlt) mods.push('alt');
  if (hasShift) mods.push('shift');
  if (key) mods.push(key);
  return mods.join('+');
}

export function normalizeShortcut(shortcutStr: string): string {
  if (!shortcutStr) return '';
  return shortcutStr
    .trim()
    .split(/\s+/)
    .map(normalizeSingleCombo)
    .filter(Boolean)
    .join(' ');
}

export function matchSingleCombo(comboStr: string, e: KeyboardEvent): boolean {
  if (!comboStr || !e || !e.key) return false;
  const parts = comboStr.toLowerCase().split('+').filter(Boolean);

  let needsMod = false;
  let needsCtrl = false;
  let needsAlt = false;
  let needsShift = false;
  let needsMeta = false;
  let targetKey = '';

  for (const part of parts) {
    if (part === 'mod') needsMod = true;
    else if (part === 'ctrl' || part === 'control') needsCtrl = true;
    else if (part === 'alt' || part === 'option') needsAlt = true;
    else if (part === 'shift') needsShift = true;
    else if (part === 'meta' || part === 'cmd' || part === 'command') needsMeta = true;
    else if (part === 'esc') targetKey = 'escape';
    else targetKey = part;
  }

  // Cross-platform compatibility: 'mod', 'ctrl', and 'meta' match Ctrl/Cmd interchangeably
  // unless both ctrl and meta are explicitly distinguished, matching existing ERP behavior.
  const hasControlOrMeta = e.ctrlKey || e.metaKey;
  const expectedControlOrMeta = needsMod || needsCtrl || needsMeta;

  if (expectedControlOrMeta && !hasControlOrMeta) return false;
  if (!expectedControlOrMeta && hasControlOrMeta) return false;

  if (needsAlt !== e.altKey) return false;
  if (needsShift !== e.shiftKey) return false;

  const pressedKey = e.key === ' ' ? 'space' : e.key.toLowerCase();
  return pressedKey === targetKey;
}

export function matchShortcut(shortcutStr: string, e: KeyboardEvent): boolean {
  if (!shortcutStr) return false;
  const normalized = normalizeShortcut(shortcutStr);
  if (!normalized || normalized.includes(' ')) return false;
  return matchSingleCombo(normalized, e);
}

export function eventToComboString(e: KeyboardEvent): string {
  if (!e || !e.key) return '';
  const mods: string[] = [];
  if (e.ctrlKey) mods.push('ctrl');
  if (e.metaKey) mods.push('meta');
  if (e.altKey) mods.push('alt');
  if (e.shiftKey) mods.push('shift');
  const key = e.key === ' ' ? 'space' : e.key.toLowerCase();
  if (['control', 'meta', 'alt', 'shift'].includes(key)) return '';
  mods.push(key);
  return mods.join('+');
}

class ShortcutManagerClass {
  private actions: Map<string, ActionDefinition> = new Map();
  private bindings: BoundEntry[] = [];
  private scopeStack: ScopeEntry[] = [];
  private nextToken = 1;
  private listeners: Set<() => void> = new Set();
  private customOverrides: ShortcutBindingMap | null = null;
  private pendingChord: string | null = null;
  private chordTimer: ReturnType<typeof setTimeout> | null = null;
  private activeWindowListeners = 0;
  private detachWindowListener: (() => void) | null = null;

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => {
      try {
        l();
      } catch (err) {
        console.error('[ShortcutManager] Listener error:', err);
      }
    });
  }

  private loadOverrides(): ShortcutBindingMap {
    if (this.customOverrides) return this.customOverrides;
    const result: ShortcutBindingMap = {};
    if (typeof window === 'undefined') {
      this.customOverrides = result;
      return result;
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, string>;
        for (const [k, v] of Object.entries(parsed)) {
          if (typeof v !== 'string') continue;
          const canonicalId = LEGACY_KEY_TO_ACTION[k] || k;
          result[canonicalId] = normalizeShortcut(v);
        }
      }
    } catch (err) {
      console.error('[ShortcutManager] Failed to parse stored shortcuts:', err);
    }
    this.customOverrides = result;
    return result;
  }

  getShortcutForAction(actionId: string): string {
    const overrides = this.loadOverrides();
    if (overrides[actionId] !== undefined) return overrides[actionId];
    const action = this.actions.get(actionId);
    return action?.defaultShortcut ? normalizeShortcut(action.defaultShortcut) : '';
  }

  getAllBindings(): ShortcutBindingMap {
    const overrides = this.loadOverrides();
    const map: ShortcutBindingMap = {};
    this.actions.forEach((action, id) => {
      if (action.defaultShortcut) {
        map[id] = normalizeShortcut(action.defaultShortcut);
      }
    });
    for (const [id, shortcut] of Object.entries(overrides)) {
      map[id] = shortcut;
    }
    return map;
  }

  setBinding(actionId: string, shortcut: string) {
    const overrides = { ...this.loadOverrides(), [actionId]: normalizeShortcut(shortcut) };
    this.customOverrides = overrides;
    if (typeof window !== 'undefined') {
      try {
        const toSave: Record<string, string> = { ...overrides };
        const legacyKey = ACTION_TO_LEGACY_KEY[actionId];
        if (legacyKey) toSave[legacyKey] = overrides[actionId];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
      } catch (err) {
        console.error('[ShortcutManager] Failed to persist shortcut:', err);
      }
    }
    this.notify();
  }

  resetBindings() {
    this.customOverrides = {};
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (err) {
        console.error('[ShortcutManager] Failed to clear shortcuts:', err);
      }
    }
    this.notify();
  }

  registerAction(action: ActionDefinition): () => void {
    const normalized: ActionDefinition = {
      ...action,
      defaultShortcut: action.defaultShortcut ? normalizeShortcut(action.defaultShortcut) : undefined,
    };

    if (normalized.defaultShortcut) {
      this.actions.forEach((existing, existingId) => {
        if (
          existingId !== normalized.id &&
          existing.scope === normalized.scope &&
          existing.defaultShortcut === normalized.defaultShortcut
        ) {
          console.warn(
            `[ShortcutManager] Shortcut conflict in scope "${normalized.scope}": "${normalized.defaultShortcut}" is claimed by both "${existingId}" and "${normalized.id}".`
          );
        }
      });
    }

    this.actions.set(normalized.id, normalized);
    this.notify();
    return () => {
      if (this.actions.get(normalized.id) === normalized) {
        this.actions.delete(normalized.id);
        this.notify();
      }
    };
  }

  unregisterAction(actionId: string) {
    if (this.actions.delete(actionId)) {
      this.notify();
    }
  }

  getActions(): ActionDefinition[] {
    return Array.from(this.actions.values());
  }

  private ensureAttached() {
    if (this.activeWindowListeners === 0 && !this.detachWindowListener && typeof window !== 'undefined') {
      const listener = (e: KeyboardEvent) => this.handleKeyDown(e);
      window.addEventListener('keydown', listener, true);
      this.detachWindowListener = () => {
        window.removeEventListener('keydown', listener, true);
      };
    }
  }

  pushScope(scope: ShortcutScope): () => void {
    this.ensureAttached();
    const token = this.nextToken++;
    this.scopeStack.push({ token, scope });
    this.notify();
    return () => {
      const idx = this.scopeStack.findIndex((s) => s.token === token);
      if (idx !== -1) {
        this.scopeStack.splice(idx, 1);
        this.notify();
      }
    };
  }

  getActiveScopes(): ShortcutScope[] {
    const seen = new Set<ShortcutScope>();
    const ordered: ShortcutScope[] = [];
    for (let i = this.scopeStack.length - 1; i >= 0; i--) {
      const s = this.scopeStack[i].scope;
      if (!seen.has(s)) {
        seen.add(s);
        ordered.push(s);
      }
    }
    if (!seen.has('global')) {
      ordered.push('global');
    }
    return ordered;
  }

  bindHandler(
    actionId: string,
    handler: (e: KeyboardEvent) => void | boolean,
    options: BoundHandlerOptions = {}
  ): () => void {
    if (!this.actions.has(actionId) && (options.defaultShortcut || options.label)) {
      this.registerAction({
        id: actionId,
        label: options.label || actionId,
        category: options.category,
        defaultShortcut: options.defaultShortcut,
        scope: options.scope || 'global',
        allowInInput: options.allowInInput,
        allowRepeat: options.allowRepeat,
        globalOverride: options.globalOverride,
        preventDefault: options.preventDefault,
        stopPropagation: options.stopPropagation,
      });
    }

    this.ensureAttached();
    const token = this.nextToken++;
    const entry: BoundEntry = { token, actionId, handler, options };
    this.bindings.push(entry);
    this.notify();

    return () => {
      const idx = this.bindings.findIndex((b) => b.token === token);
      if (idx !== -1) {
        this.bindings.splice(idx, 1);
        this.notify();
      }
    };
  }

  attachGlobalListener(): () => void {
    this.activeWindowListeners++;
    if (this.activeWindowListeners === 1 && typeof window !== 'undefined') {
      const listener = (e: KeyboardEvent) => this.handleKeyDown(e);
      window.addEventListener('keydown', listener, true);
      this.detachWindowListener = () => {
        window.removeEventListener('keydown', listener, true);
      };
    }
    return () => {
      this.activeWindowListeners = Math.max(0, this.activeWindowListeners - 1);
      if (this.activeWindowListeners === 0 && this.detachWindowListener) {
        this.detachWindowListener();
        this.detachWindowListener = null;
      }
    };
  }

  private clearChord() {
    this.pendingChord = null;
    if (this.chordTimer) {
      clearTimeout(this.chordTimer);
      this.chordTimer = null;
    }
  }

  private collectCandidatesForScope(scope: ShortcutScope): Array<{
    actionId: string;
    shortcut: string;
    allowInInput: boolean;
    allowRepeat: boolean;
    globalOverride: boolean;
    preventDefault: boolean;
    stopPropagation: boolean;
    when?: () => boolean;
    handler: (e: KeyboardEvent) => void | boolean;
  }> {
    const candidates: Array<{
      actionId: string;
      shortcut: string;
      allowInInput: boolean;
      allowRepeat: boolean;
      globalOverride: boolean;
      preventDefault: boolean;
      stopPropagation: boolean;
      when?: () => boolean;
      handler: (e: KeyboardEvent) => void | boolean;
    }> = [];

    // Walk bindings in reverse (most recently mounted wins within the same scope)
    for (let i = this.bindings.length - 1; i >= 0; i--) {
      const b = this.bindings[i];
      if (b.options.enabled === false) continue;
      const action = this.actions.get(b.actionId);
      const effectiveScope = b.options.scope ?? action?.scope ?? 'global';
      if (effectiveScope !== scope) continue;

      const shortcut = this.getShortcutForAction(b.actionId);
      if (!shortcut) continue;

      candidates.push({
        actionId: b.actionId,
        shortcut,
        allowInInput: b.options.allowInInput ?? action?.allowInInput ?? false,
        allowRepeat: b.options.allowRepeat ?? action?.allowRepeat ?? false,
        globalOverride: b.options.globalOverride ?? action?.globalOverride ?? false,
        preventDefault: b.options.preventDefault ?? action?.preventDefault ?? true,
        stopPropagation: b.options.stopPropagation ?? action?.stopPropagation ?? true,
        when: b.options.when ?? action?.when,
        handler: b.handler,
      });
    }

    // Also include static action definitions that have an inline handler
    this.actions.forEach((action) => {
      if (!action.handler || action.scope !== scope) return;
      const shortcut = this.getShortcutForAction(action.id);
      if (!shortcut) return;
      candidates.push({
        actionId: action.id,
        shortcut,
        allowInInput: action.allowInInput ?? false,
        allowRepeat: action.allowRepeat ?? false,
        globalOverride: action.globalOverride ?? false,
        preventDefault: action.preventDefault ?? true,
        stopPropagation: action.stopPropagation ?? true,
        when: action.when,
        handler: action.handler,
      });
    });

    return candidates;
  }

  handleKeyDown(e: KeyboardEvent) {
    if (!e || e.isComposing) return;

    const scopes = this.getActiveScopes();
    const inInput = isInputElement(e.target) || isInputElement(document.activeElement);
    const combo = eventToComboString(e);
    let encounteredBlocker = false;

    const tryMatch = (
      candidate: ReturnType<ShortcutManagerClass['collectCandidatesForScope']>[number],
      chordPrefix: string | null
    ): 'handled' | 'chord-started' | 'no-match' => {
      if (encounteredBlocker && !candidate.globalOverride) return 'no-match';
      if (e.repeat && !candidate.allowRepeat) return 'no-match';
      if (inInput && !candidate.allowInInput) return 'no-match';
      if (candidate.when && !candidate.when()) return 'no-match';

      const parts = candidate.shortcut.split(' ');
      if (parts.length === 2) {
        if (chordPrefix && matchSingleCombo(parts[0], { ...e, key: chordPrefix } as KeyboardEvent)) {
          if (matchSingleCombo(parts[1], e)) {
            const res = candidate.handler(e);
            if (res !== false) {
              if (candidate.preventDefault) e.preventDefault();
              if (candidate.stopPropagation) e.stopPropagation();
              this.clearChord();
              return 'handled';
            }
          }
        } else if (!chordPrefix && matchSingleCombo(parts[0], e)) {
          return 'chord-started';
        }
        return 'no-match';
      }

      if (matchSingleCombo(candidate.shortcut, e)) {
        const res = candidate.handler(e);
        if (res !== false) {
          if (candidate.preventDefault) e.preventDefault();
          if (candidate.stopPropagation) e.stopPropagation();
          this.clearChord();
          return 'handled';
        }
      }
      return 'no-match';
    };

    let startedChordKey: string | null = null;

    for (const scope of scopes) {
      const candidates = this.collectCandidatesForScope(scope);
      for (const candidate of candidates) {
        const outcome = tryMatch(candidate, this.pendingChord);
        if (outcome === 'handled') {
          return;
        }
        if (outcome === 'chord-started' && combo) {
          startedChordKey = combo;
        }
      }
      if (isBlockingScope(scope)) {
        encounteredBlocker = true;
      }
    }

    if (startedChordKey) {
      this.clearChord();
      this.pendingChord = startedChordKey;
      this.chordTimer = setTimeout(() => {
        this.pendingChord = null;
        this.chordTimer = null;
      }, CHORD_TIMEOUT_MS);
    } else if (this.pendingChord && combo) {
      this.clearChord();
    }
  }
}

export const shortcutManager = new ShortcutManagerClass();
