import React from 'react';
import { X, Settings } from 'lucide-react';
import type { AgentStockSettingsDrawerViewProps } from './AgentStockSettingsDrawer';
import { AgentStockSettingsFormFields } from './AgentStockSettingsFormFields';
import './StockAgent.css';

export const AgentStockSettingsDrawerMobile: React.FC<AgentStockSettingsDrawerViewProps> = ({
  isOpen,
  onClose,
  formProps,
}) => {
  if (!isOpen) return null;

  return (
    <div className="as-drawer-overlay-mobile" onClick={onClose}>
      <div className="as-drawer-sheet-mobile" onClick={(e) => e.stopPropagation()}>
        <div className="as-drawer-drag-handle" />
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
          <button onClick={onClose} className="as-drawer-close-btn-mobile" title="Close">
            <X size={18} />
          </button>
        </div>

        <div className="as-drawer-body-mobile">
          <AgentStockSettingsFormFields {...formProps} />
        </div>

        <div className="as-drawer-footer-mobile">
          <button type="button" onClick={formProps.handleSaveSettings} disabled={formProps.saving} className="as-btn-save-mobile">
            {formProps.saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  );
};
