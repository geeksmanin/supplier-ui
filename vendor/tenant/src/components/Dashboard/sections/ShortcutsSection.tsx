import React from 'react';
import { Button } from '@geeksman/core-ui';
import '../Dashboard.css';

interface ShortcutsSectionProps {
  shortcuts: Record<string, string>;
  onShortcutChange: (key: string, combo: string) => void;
  onResetShortcuts: () => void;
  onSaveShortcuts: () => void;
}

const SHORTCUT_ITEMS = [
  { key: 'saveForm', label: 'Save / Submit Form', desc: 'Saves active document or submits a form creation request.' },
  { key: 'cancelForm', label: 'Cancel Form / Go Back', desc: 'Discard unsaved form changes and return to previous dashboard list.' },
  { key: 'newItem', label: 'Create New Entry', desc: 'Navigates to the document creation form from list screens.' },
  { key: 'focusSearch', label: 'Focus List Search', desc: 'Focuses the query filter search input box on list views.' },
  { key: 'addLine', label: 'Add Line Item (Transaction Grid)', desc: 'Appends a new line item entry in commercial order tables.' },
];

export const ShortcutsSection: React.FC<ShortcutsSectionProps> = ({
  shortcuts,
  onShortcutChange,
  onResetShortcuts,
  onSaveShortcuts,
}) => (
  <div className="dash-shell">
    <div className="dash-header-row">
      <div>
        <h1 className="dash-h1">Keyboard Shortcuts</h1>
        <p className="dash-subtext">
          Configure global key bindings for mouse-less ERP navigation. Click an input field and press your desired key combination.
        </p>
      </div>
    </div>

    <div className="dash-card">
      {SHORTCUT_ITEMS.map((act) => (
        <div key={act.key} className="dash-shortcut-row">
          <div>
            <strong>{act.label}</strong>
            <p className="dash-subtext">{act.desc}</p>
          </div>
          <input
            type="text"
            value={shortcuts[act.key] || ''}
            placeholder="Press keys..."
            readOnly
            className="dash-shortcut-input"
            onKeyDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return;
              const parts: string[] = [];
              if (e.ctrlKey) parts.push('ctrl');
              if (e.altKey) parts.push('alt');
              if (e.shiftKey) parts.push('shift');
              if (e.metaKey) parts.push('meta');
              parts.push(e.key === ' ' ? 'space' : e.key.toLowerCase());
              onShortcutChange(act.key, parts.join('+'));
            }}
          />
        </div>
      ))}
    </div>

    <div className="dash-mobile-actions">
      <Button type="button" variant="secondary" onClick={onResetShortcuts}>
        Reset to Defaults
      </Button>
      <Button type="button" onClick={onSaveShortcuts}>
        Save Shortcuts
      </Button>
    </div>
  </div>
);
