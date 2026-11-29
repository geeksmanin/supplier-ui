import React, { useState } from 'react';
import { ArrowLeft, MessageSquare, Plus, Ticket } from 'lucide-react';
import { AgentConfig, AgentContext, AgentAvatar, VerifiedBlueTick, CustomerCareIcon } from '@geeksman/core-ui';
import { StaffTicketChatTab } from './StaffTicketChatTab';
import { StaffTicketInboxTab } from './StaffTicketInboxTab';

export interface StaffTicketAgentViewProps {
  agent: AgentConfig;
  context: AgentContext;
  onBack?: () => void;
}

export const StaffTicketAgentView: React.FC<StaffTicketAgentViewProps> = ({
  agent,
  context,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'tickets'>('tickets');

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: '#ffffff',
        overflow: 'hidden',
      }}
    >
      {/* 1. Header */}
      <div
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#ffffff',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {onBack && (
            <button
              onClick={onBack}
              style={{
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                padding: '4px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#475569',
              }}
            >
              <ArrowLeft size={18} />
            </button>
          )}

          <AgentAvatar
            icon={agent.avatarIcon || React.createElement(CustomerCareIcon, { size: 36 })}
            size={36}
            bg={agent.avatarBg || 'transparent'}
            isVerified={agent.isVerified}
          />

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>
                {agent.name}
              </span>
              <VerifiedBlueTick size={14} />
            </div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>
              {agent.subtitle || 'Helpdesk Triage & Customer Resolution'}
            </div>
          </div>
        </div>

        {/* Right controls: New Ticket + Tab switch */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={() => {
              if (context?.navigate) {
                context.navigate('/tickets/new');
              } else {
                window.location.hash = '#/tickets/new';
              }
            }}
            style={{
              padding: '6px 12px',
              borderRadius: '14px',
              border: 'none',
              fontSize: '12px',
              fontWeight: 700,
              backgroundColor: '#008069',
              color: '#ffffff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
            }}
          >
            <Plus size={14} />
            New Ticket
          </button>

          <div style={{ display: 'flex', backgroundColor: '#f1f5f9', borderRadius: '16px', padding: '2px' }}>
          <button
            onClick={() => setActiveTab('tickets')}
            style={{
              padding: '6px 14px',
              borderRadius: '14px',
              border: 'none',
              fontSize: '12px',
              fontWeight: activeTab === 'tickets' ? 700 : 500,
              backgroundColor: activeTab === 'tickets' ? '#ffffff' : 'transparent',
              color: activeTab === 'tickets' ? '#0f172a' : '#64748b',
              boxShadow: activeTab === 'tickets' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Ticket size={14} />
            Tickets & Queue
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            style={{
              padding: '6px 14px',
              borderRadius: '14px',
              border: 'none',
              fontSize: '12px',
              fontWeight: activeTab === 'chat' ? 700 : 500,
              backgroundColor: activeTab === 'chat' ? '#ffffff' : 'transparent',
              color: activeTab === 'chat' ? '#0f172a' : '#64748b',
              boxShadow: activeTab === 'chat' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <MessageSquare size={14} />
            Support Room
          </button>
          </div>
        </div>
      </div>

      {/* 2. Active Tab Content */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        {activeTab === 'tickets' ? (
          <StaffTicketInboxTab
            context={context}
            onNavigateToTab={(tabId) => {
              if (tabId === 'chat') setActiveTab('chat');
            }}
          />
        ) : (
          <StaffTicketChatTab
            context={context}
            onNavigateToTab={(tabId) => {
              if (tabId === 'tickets') setActiveTab('tickets');
            }}
          />
        )}
      </div>
    </div>
  );
};
