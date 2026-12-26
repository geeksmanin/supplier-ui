import React, { useMemo } from 'react';
import { useRegisteredActions, useShortcutAction, useShortcutScope } from './hooks';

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
    const map = new Map<string, Array<{ id: string; label: string; scope: string; key: string }>>();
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

  if (!isOpen) return null;

  return (
    <div
      data-testid="shortcuts-help-modal"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.45)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100000,
        padding: '1rem',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '640px',
          maxHeight: '80vh',
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 20px 25px -5px rgba(0,0,0,0.15)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '1rem 1.25rem',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: '#0f172a' }}>
              Keyboard Shortcuts
            </h3>
            <p style={{ margin: '2px 0 0', fontSize: '0.75rem', color: '#64748b' }}>
              Active scopes: {activeScopes.join(' → ')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: '1px solid #e2e8f0',
              background: '#f8fafc',
              borderRadius: '6px',
              padding: '4px 10px',
              fontSize: '0.75rem',
              cursor: 'pointer',
              color: '#475569',
            }}
          >
            Esc
          </button>
        </div>

        <div style={{ padding: '1rem 1.25rem', overflowY: 'auto', display: 'grid', gap: '1rem' }}>
          {grouped.length === 0 ? (
            <div style={{ color: '#64748b', fontSize: '0.875rem' }}>No shortcuts registered.</div>
          ) : (
            grouped.map(([category, items]) => (
              <div key={category}>
                <div
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: '#64748b',
                    marginBottom: '0.5rem',
                  }}
                >
                  {category}
                </div>
                <div style={{ display: 'grid', gap: '0.35rem' }}>
                  {items.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.4rem 0.6rem',
                        borderRadius: '6px',
                        backgroundColor: '#f8fafc',
                        border: '1px solid #f1f5f9',
                      }}
                    >
                      <span style={{ fontSize: '0.85rem', color: '#1e293b' }}>{item.label}</span>
                      <kbd
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          padding: '2px 8px',
                          borderRadius: '4px',
                          backgroundColor: '#ffffff',
                          border: '1px solid #cbd5e1',
                          color: '#334155',
                          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                        }}
                      >
                        {formatShortcutBadge(item.key)}
                      </kbd>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
