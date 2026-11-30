import React, { useState } from 'react';
import { Settings, Check } from 'lucide-react';
import { OperationCardShell } from '@geeksman/core-ui';
import { AgentLocation, AgentStockSettings } from '../../hooks/useInventoryAgent';
import { useAgentStockSettingsForm } from '../../hooks/useAgentStockSettingsForm';
import { AgentStockSettingsFormFields } from './AgentStockSettingsFormFields';
import './StockAgent.css';

export interface EphemeralSettingsCardProps {
  settings: AgentStockSettings | null;
  locationsList: AgentLocation[];
  timestamp?: string | number | Date;
  onSave: (newSettings: AgentStockSettings) => Promise<boolean>;
  onDismiss?: () => void;
}

export const EphemeralSettingsCard: React.FC<EphemeralSettingsCardProps> = ({
  settings,
  locationsList = [],
  onSave,
  onDismiss,
}) => {
  const [justSaved, setJustSaved] = useState(false);
  const cardContainerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    // Item 1: Auto-scroll to settings card on mount
    cardContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, []);

  const formProps = useAgentStockSettingsForm({
    isOpen: true,
    onClose: onDismiss || (() => {}),
    locationsList,
    settings,
    onSave: async (s) => {
      const ok = await onSave(s);
      if (ok) {
        setJustSaved(true);
        setTimeout(() => setJustSaved(false), 3000);
      }
      return ok;
    },
  });

  return (
    <div ref={cardContainerRef} style={{ width: '100%' }}>
      <OperationCardShell
        title="Agent Stock Settings"
        subtitle="Configure primary root warehouse & 5-tier location defaults"
        icon={<Settings size={18} color="var(--color-brand, #008069)" />}
        statusBadge={
          justSaved ? (
            <span className="ephemeral-settings-saved-badge">
              <Check size={13} /> Saved Live
            </span>
          ) : (
            <span className="ephemeral-settings-inchat-badge">
              In-Chat Configuration
            </span>
          )
        }
        accentColor="var(--color-brand, #008069)"
        onClose={onDismiss}
        onCancel={onDismiss}
        onSubmit={formProps.handleSaveSettings}
        isSubmitting={formProps.saving}
        submitLabel={formProps.saving ? 'Saving...' : 'Save Settings'}
        cancelLabel="Dismiss"
      >
        <AgentStockSettingsFormFields {...formProps} />
      </OperationCardShell>
    </div>
  );
};
