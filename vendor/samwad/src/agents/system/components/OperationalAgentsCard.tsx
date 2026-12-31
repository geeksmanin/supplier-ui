import React from 'react';
import { Layers } from 'lucide-react';
import { AvailableAgentMeta } from '../../registry';
import { SamvadAssistantAvatar } from '../../../components/SamvadAssistantAvatar';

interface OperationalAgentsCardProps {
  agentsList: AvailableAgentMeta[];
  onToggleAgent: (slug: string) => void;
}

export const OperationalAgentsCard: React.FC<OperationalAgentsCardProps> = ({
  agentsList,
  onToggleAgent,
}) => {
  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 7,
          fontSize: '0.82rem',
          fontWeight: 700,
          color: '#1E293B',
          marginBottom: 10,
          textTransform: 'uppercase',
        }}
      >
        <Layers size={16} color="#008069" />
        <span>Operational Assistants in Workspace</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {agentsList.map((ag) => (
          <div
            key={ag.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 10px',
              borderRadius: 8,
              backgroundColor: '#F8FAFC',
              border: '1px solid #E2E8F0',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {ag.id === 'agent-system' || ag.avatarIcon === 'samwad-assistant' ? (
                <SamvadAssistantAvatar size={22} />
              ) : (
                <span style={{ fontSize: '1.1rem' }}>{ag.avatarIcon || '🤖'}</span>
              )}
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 650, color: '#1E293B' }}>
                  {ag.name}
                </div>
                <div style={{ fontSize: '0.7rem', color: '#64748B' }}>
                  {ag.description}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onToggleAgent(ag.slug)}
              style={{
                padding: '4px 10px',
                borderRadius: 6,
                border: 'none',
                fontSize: '0.72rem',
                fontWeight: 700,
                backgroundColor: ag.isEnabled ? '#E8F5E9' : '#F1F5F9',
                color: ag.isEnabled ? '#008069' : '#64748B',
                cursor: 'pointer',
              }}
            >
              {ag.isEnabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
