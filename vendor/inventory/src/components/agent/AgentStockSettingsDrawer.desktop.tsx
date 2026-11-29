import React from 'react';
import { X, Settings } from 'lucide-react';
import { AgentStockSettingsDrawerProps } from './AgentStockSettingsDrawer';
import { useAgentStockSettingsForm } from '../../hooks/useAgentStockSettingsForm';
import { AgentStockSettingsFormFields } from './AgentStockSettingsFormFields';
import './StockAgent.css';

export const AgentStockSettingsDrawerDesktop: React.FC<AgentStockSettingsDrawerProps> = (props) => {
  const { isOpen, onClose } = props;
  const formProps = useAgentStockSettingsForm(props);

  if (!isOpen) return null;

  return (
    <div className="as-drawer-overlay-desktop" onClick={onClose}>
      <div className="as-drawer-modal-desktop" onClick={(e) => e.stopPropagation()}>
        {/* Desktop Header */}
        <div className="as-drawer-header-desktop">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="as-drawer-icon-wrap-desktop">
              <Settings size={20} color="var(--color-brand, #008069)" />
            </div>
            <div>
              <div className="as-drawer-title-desktop">Agent Stock Settings</div>
              <div className="as-drawer-subtitle-desktop">
                Configure primary root warehouse, 5-tier location defaults, and operation rules
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="as-drawer-close-btn-desktop"
            title="Close Drawer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="as-drawer-body-desktop">
          <AgentStockSettingsFormFields {...formProps} />
        </div>

        {/* Desktop Footer Actions */}
        <div className="as-drawer-footer-desktop">
          <button
            type="button"
            onClick={onClose}
            className="as-btn-cancel-desktop"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={formProps.handleSaveSettings}
            disabled={formProps.saving}
            className="as-btn-save-desktop"
          >
            {formProps.saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  );
};
