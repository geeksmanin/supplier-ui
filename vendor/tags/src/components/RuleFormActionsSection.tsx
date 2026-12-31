import React from 'react';
import { Select } from '@geeksman/core-ui';
import { RuleAction } from '../types/rule';
import { desktopStyles as styles } from './RuleFormPage.styles';

interface RuleFormActionsSectionProps {
  actions: RuleAction[];
  actionOptions: { value: string; label: string }[];
  resolverOptions: { value: string; label: string }[];
  roleOptions: { value: string; label: string }[];
  teamOptions: { value: string; label: string }[];
  onAddAction: () => void;
  onRemoveAction: (aIdx: number) => void;
  onActionChange: (aIdx: number, key: string, value: any) => void;
  onActionConfigChange: (aIdx: number, configKey: string, value: any) => void;
}

export const RuleFormActionsSection: React.FC<RuleFormActionsSectionProps> = ({
  actions,
  actionOptions,
  resolverOptions,
  roleOptions,
  teamOptions,
  onAddAction,
  onRemoveAction,
  onActionChange,
  onActionConfigChange,
}) => (
  <div style={styles.card}>
    <div style={styles.sectionHeader}>
      <div>
        <h2 style={styles.sectionTitleTight}>4. Sequential Actions</h2>
        <p style={styles.sectionSubtitle}>
          Configure multi-action chains with dynamic resolvers, webhooks, and error continuation policies.
        </p>
      </div>
      <button type="button" onClick={onAddAction} style={styles.addSectionBtn}>
        + Add Action Step
      </button>
    </div>

    {actions.length === 0 ? (
      <div style={styles.emptyBox}>
        No actions defined. Click "+ Add Action Step" to specify what happens when this rule matches.
      </div>
    ) : (
      <div style={styles.actionList}>
        {actions.map((act, aIdx) => (
          <div key={aIdx} style={styles.actionCard}>
            <div style={styles.actionHeader}>
              <span style={styles.actionStepTitle}>
                Step {aIdx + 1} (Order: {act.exec_order})
              </span>
              <button
                type="button"
                onClick={() => onRemoveAction(aIdx)}
                style={styles.removeDangerBtn}
              >
                Delete Step
              </button>
            </div>

            <div style={styles.gridActionFields}>
              <div>
                <label style={styles.label}>Action Output Topic *</label>
                <div style={styles.selectWrap}>
                  <Select
                    options={actionOptions}
                    value={act.output_topic}
                    onChange={(val: any) => onActionChange(aIdx, 'output_topic', val)}
                    placeholder="Select action type..."
                  />
                </div>
              </div>

              <div style={styles.checkboxRowCompact}>
                <label style={styles.checkboxLabelDanger}>
                  <input
                    type="checkbox"
                    checked={act.stop_on_failure || false}
                    onChange={(e) => onActionChange(aIdx, 'stop_on_failure', e.target.checked)}
                    style={styles.checkboxInputSmall}
                  />
                  Halt downstream actions if this step fails
                </label>
              </div>

              {(act.output_topic === 'CONVERSATION_PARTICIPANT_ADD' ||
                act.output_topic === 'THREAD_PARTICIPANT_ADD') && (
                <>
                  <div>
                    <label style={styles.label}>Dynamic Resolver</label>
                    <div style={styles.selectWrap}>
                      <Select
                        options={resolverOptions}
                        value={act.config?.resolver || 'users-by-role'}
                        onChange={(val: any) => onActionConfigChange(aIdx, 'resolver', val)}
                      />
                    </div>
                  </div>

                  {act.config?.resolver === 'team-by-id' || act.config?.resolver === 'users-by-team' ? (
                    <div>
                      <label style={styles.label}>Target Team *</label>
                      <div style={styles.selectWrap}>
                        <Select
                          options={teamOptions}
                          value={act.config?.team_id || ''}
                          onChange={(val: any) => onActionConfigChange(aIdx, 'team_id', val)}
                          placeholder="Select Target Team..."
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label style={styles.label}>Target Role *</label>
                      <div style={styles.selectWrap}>
                        <Select
                          options={roleOptions}
                          value={act.config?.role || ''}
                          onChange={(val: any) => onActionConfigChange(aIdx, 'role', val)}
                          placeholder="Select Target Role..."
                        />
                      </div>
                    </div>
                  )}
                </>
              )}

              {act.output_topic === 'NOTIFICATION_TRIGGERED' && (
                <>
                  <div>
                    <label style={styles.label}>Dynamic Resolver</label>
                    <div style={styles.selectWrap}>
                      <Select
                        options={resolverOptions}
                        value={act.config?.resolver || 'users-by-role'}
                        onChange={(val: any) => onActionConfigChange(aIdx, 'resolver', val)}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={styles.label}>Target Role *</label>
                    <div style={styles.selectWrap}>
                      <Select
                        options={roleOptions}
                        value={act.config?.role || ''}
                        onChange={(val: any) => onActionConfigChange(aIdx, 'role', val)}
                        placeholder="Select Target Role to Notify..."
                      />
                    </div>
                  </div>

                  <div>
                    <label style={styles.label}>Notification Title Template</label>
                    <input
                      type="text"
                      placeholder="e.g. New Ticket: {{title}}"
                      value={act.config?.title || ''}
                      onChange={(e) => onActionConfigChange(aIdx, 'title', e.target.value)}
                      style={styles.input}
                    />
                  </div>

                  <div>
                    <label style={styles.label}>Notification Body Template</label>
                    <input
                      type="text"
                      placeholder="e.g. Ticket #{{ticket_id}} was created"
                      value={act.config?.body || ''}
                      onChange={(e) => onActionConfigChange(aIdx, 'body', e.target.value)}
                      style={styles.input}
                    />
                  </div>
                </>
              )}

              {act.output_topic === 'WEBHOOK_DISPATCH' && (
                <>
                  <div style={styles.fullSpan}>
                    <label style={styles.label}>Webhook Target URL *</label>
                    <input
                      type="text"
                      placeholder="https://api.external.com/webhook"
                      value={act.config?.url || ''}
                      onChange={(e) => onActionConfigChange(aIdx, 'url', e.target.value)}
                      style={styles.inputWide}
                    />
                  </div>

                  <div>
                    <label style={styles.label}>HMAC SHA-256 Secret (Optional)</label>
                    <input
                      type="password"
                      placeholder="Secret for X-Rule-Signature"
                      value={act.config?.secret || ''}
                      onChange={(e) => onActionConfigChange(aIdx, 'secret', e.target.value)}
                      style={styles.input}
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);
