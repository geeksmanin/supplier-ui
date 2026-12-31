import React from 'react';
import { Bot, Check } from 'lucide-react';
import { AvailableAgentMeta } from '../../agents/registry';

export interface DesktopAgentsSectionProps {
  tenantCode?: string;
  agentsList: AvailableAgentMeta[];
  handleToggleAgent: (agent: AvailableAgentMeta) => void;
}

export const DesktopAgentsSection: React.FC<DesktopAgentsSectionProps> = ({
  tenantCode,
  agentsList,
  handleToggleAgent,
}) => {
  const activeCount = agentsList.filter((a) => a.isEnabled).length;
  const hiddenCount = agentsList.length - activeCount;

  return (
    <div style={{ backgroundColor: 'var(--surface-muted, rgb(248, 250, 252))', borderRadius: 14, padding: 16, border: '1px solid var(--border-subtle, rgb(226, 232, 240))' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
        <div
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: 'var(--text-primary, rgb(51, 65, 85))',
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
          }}
        >
          <Bot size={16} color="rgb(0, 128, 105)" />
          <span>Operational Agents Visibility ({tenantCode || 'default'})</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: 6,
              backgroundColor: 'var(--success-surface-subtle, rgb(209, 250, 229))',
              color: 'var(--success-text, rgb(6, 95, 70))',
            }}
          >
            {activeCount} Active
          </span>
          {hiddenCount > 0 && (
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 6,
                backgroundColor: 'var(--surface-neutral, rgb(241, 245, 249))',
                color: 'var(--text-secondary, rgb(100, 116, 139))',
              }}
            >
              {hiddenCount} Hidden
            </span>
          )}
        </div>
      </div>
      <div style={{ fontSize: 12.5, color: 'var(--text-secondary, rgb(100, 116, 139))', marginBottom: 14 }}>
        Configure which operations assistants are enabled in this workspace. Inactive agents are hidden from the Agents tab and Chats stream.
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        {agentsList.map((ag) => {
          const isChecked = ag.isEnabled;
          return (
            <div
              key={ag.id}
              onClick={() => handleToggleAgent(ag)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                borderRadius: 12,
                backgroundColor: isChecked ? 'white' : 'var(--surface-muted, rgb(248, 250, 252))',
                border: isChecked ? '1.5px solid var(--brand-primary, rgb(0, 128, 105))' : '1px solid var(--border-neutral, rgb(203, 213, 225))',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                userSelect: 'none',
                boxShadow: isChecked ? '0 1px 4px rgba(0, 128, 105, 0.08)' : 'none',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0, paddingRight: 12 }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    backgroundColor: isChecked ? 'var(--brand-surface-subtle, rgb(232, 250, 244))' : 'var(--surface-neutral, rgb(241, 245, 249))',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 18,
                    flexShrink: 0,
                    border: isChecked ? '1px solid var(--brand-border-subtle, rgb(167, 243, 208))' : '1px solid var(--border-subtle, rgb(226, 232, 240))',
                  }}
                >
                  {ag.avatarIcon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: isChecked ? 'var(--text-heading, rgb(15, 23, 42))' : 'var(--text-secondary, rgb(100, 116, 139))' }}>
                      {ag.name}
                    </span>
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        padding: '1px 6px',
                        borderRadius: 4,
                        backgroundColor: isChecked ? 'var(--success-surface-subtle, rgb(209, 250, 229))' : 'var(--surface-neutral, rgb(241, 245, 249))',
                        color: isChecked ? 'var(--success-text, rgb(6, 95, 70))' : 'var(--text-secondary, rgb(100, 116, 139))',
                      }}
                    >
                      {isChecked ? 'ACTIVE' : 'HIDDEN'}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: isChecked ? 'var(--text-muted, rgb(71, 85, 105))' : 'var(--text-placeholder, rgb(148, 163, 184))',
                      marginTop: 2,
                      lineHeight: 1.35,
                    }}
                  >
                    {ag.description}
                  </div>
                </div>
              </div>

              {/* Toggle Switch */}
              <div
                role="switch"
                aria-checked={isChecked}
                style={{
                  width: 42,
                  height: 24,
                  borderRadius: 12,
                  backgroundColor: isChecked ? 'var(--brand-primary, rgb(0, 128, 105))' : 'var(--border-neutral, rgb(203, 213, 225))',
                  position: 'relative',
                  transition: 'background-color 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    backgroundColor: 'white',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.25)',
                    position: 'absolute',
                    top: 2,
                    left: isChecked ? 20 : 2,
                    transition: 'left 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {isChecked && <Check size={12} color="rgb(0, 128, 105)" strokeWidth={3} />}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
