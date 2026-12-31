import React from 'react';
import { Select } from '@geeksman/core-ui';
import { RuleDefinition } from '../types/rule';
import { desktopStyles as styles } from './RuleFormPage.styles';

interface RuleFormGeneralSectionProps {
  formData: RuleDefinition;
  setFormData: React.Dispatch<React.SetStateAction<RuleDefinition>>;
  triggerOptions: { value: string; label: string }[];
}

export const RuleFormGeneralSection: React.FC<RuleFormGeneralSectionProps> = ({
  formData,
  setFormData,
  triggerOptions,
}) => (
  <div style={styles.card}>
    <h2 style={styles.sectionTitle}>1. General Definition</h2>
    <div style={styles.gridTwoCol}>
      <div>
        <label style={styles.label}>Rule Name *</label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g. Auto-Join Support Managers on Complaint Tickets"
          style={styles.input}
        />
      </div>

      <div>
        <label style={styles.label}>Trigger Event *</label>
        <div style={styles.selectWrap}>
          <Select
            options={triggerOptions}
            value={formData.trigger_topic}
            onChange={(val: any) => setFormData({ ...formData, trigger_topic: val })}
            placeholder="Select inbound trigger event..."
          />
        </div>
      </div>

      <div style={styles.fullSpan}>
        <label style={styles.label}>Description</label>
        <textarea
          value={formData.description || ''}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Describe when this rule should fire and what automations it triggers..."
          rows={2}
          style={styles.inputWide}
        />
      </div>

      <div>
        <label style={styles.label}>Execution Priority</label>
        <input
          type="number"
          value={formData.priority}
          onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value, 10) || 0 })}
          style={styles.inputSmall}
        />
      </div>

      <div style={styles.checkboxRow}>
        <label style={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={formData.is_active}
            onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
            style={styles.checkboxInput}
          />
          Rule Enabled & Active
        </label>
      </div>
    </div>
  </div>
);
