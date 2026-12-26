import React from 'react';
import { X, Settings } from 'lucide-react';
import { useShortcutAction, useShortcutScope } from '@geeksman/core-ui';
import { AgentStockSettingsDrawerProps } from './AgentStockSettingsDrawer';
import { useAgentStockSettingsForm } from '../../hooks/useAgentStockSettingsForm';
import { AgentStockSettingsFormFields } from './AgentStockSettingsFormFields';
import './StockAgent.css';

export const AgentStockSettingsDrawerMobile: React.FC<AgentStockSettingsDrawerProps> = (props) => {
  const { isOpen, onClose } = props;
  const formProps = useAgentStockSettingsForm(props);

  const onCloseRef = React.useRef(onClose);
  onCloseRef.current = onClose;
  const pushedRef = React.useRef(false);

  useShortcutScope('modal:agent-stock-settings', isOpen);
  useShortcutAction('modal.agent_stock_settings.close', () => onCloseRef.current(), {
    scope: 'modal:agent-stock-settings',
    defaultShortcut: 'escape',
    label: 'Close Stock Settings',
    allowInInput: true,
    enabled: isOpen,
  });

  React.useEffect(() => {
    if (!isOpen) return;
    pushedRef.current = false;
    const handlePopState = () => {
      pushedRef.current = false;
      onCloseRef.current();
    };
    if (typeof window !== 'undefined') {
      window.history.pushState({ modal: 'agent-stock-settings' }, '');
      pushedRef.current = true;
      window.addEventListener('popstate', handlePopState);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('popstate', handlePopState);
        if (pushedRef.current && window.history.state && window.history.state.modal === 'agent-stock-settings') {
          pushedRef.current = false;
          window.history.back();
        }
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="as-drawer-overlay-mobile" onClick={onClose}>
      <div className="as-drawer-sheet-mobile" onClick={(e) => e.stopPropagation()}>
        {/* Drag handle */}
        <div className="as-drawer-drag-handle" />

        {/* Mobile Header */}
        <div className="as-drawer-header-mobile">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="as-drawer-icon-wrap-mobile">
              <Settings size={18} color="var(--color-brand, #008069)" />
            </div>
            <div>
              <div className="as-drawer-title-mobile">Agent Stock Settings</div>
              <div className="as-drawer-subtitle-mobile">Warehouse defaults & rules</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="as-drawer-close-btn-mobile"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="as-drawer-body-mobile">
          <AgentStockSettingsFormFields {...formProps} />
        </div>

        {/* Mobile Sticky Footer */}
        <div className="as-drawer-footer-mobile">
          <button
            type="button"
            onClick={formProps.handleSaveSettings}
            disabled={formProps.saving}
            className="as-btn-save-mobile"
          >
            {formProps.saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  );
};
