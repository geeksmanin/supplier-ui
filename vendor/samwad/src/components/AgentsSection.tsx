import React, { useState } from 'react';
import { Search, Sparkles, ArrowRight, X, Bot, ShieldCheck } from 'lucide-react';
import { useSamwadAgents } from '../agents/registry';
import { AgentAvatar } from './AgentAvatar';
import { VerifiedBlueTick } from './VerifiedBlueTick';

export interface AgentsSectionProps {
  onSelectAgent: (agentId: string) => void;
  isMobile?: boolean;
}

export const AgentsSection: React.FC<AgentsSectionProps> = ({
  onSelectAgent,
  isMobile = false
}) => {
  const { agents } = useSamwadAgents();
  const [search, setSearch] = useState('');

  const filteredAgents = agents.filter((agent) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const nameMatch = agent.name.toLowerCase().includes(q);
    const subMatch = (agent.subtitle || '').toLowerCase().includes(q);
    const descMatch = (agent.description || '').toLowerCase().includes(q);
    const promptMatch = (agent.quickPrompts || []).some((p) => p.label.toLowerCase().includes(q) || p.prompt.toLowerCase().includes(q));
    return nameMatch || subMatch || descMatch || promptMatch;
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: '#F8FAFC',
        overflowY: 'auto',
        padding: isMobile ? '16px' : '28px 36px',
        WebkitOverflowScrolling: 'touch'
      }}
    >
      {/* 1. Header Hero Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #008069 0%, #005C4B 100%)',
          borderRadius: isMobile ? '14px' : '18px',
          padding: isMobile ? '18px 16px' : '26px 28px',
          color: '#FFFFFF',
          marginBottom: '20px',
          boxShadow: '0 4px 14px rgba(0, 128, 105, 0.18)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                background: 'rgba(255, 255, 255, 0.2)',
                backdropFilter: 'blur(8px)',
                padding: '3px 9px',
                borderRadius: '14px',
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'uppercase'
              }}
            >
              <Sparkles size={12} color="#FFFFFF" />
              Verified Operations Assistants
            </span>
          </div>

          <h2 style={{ margin: 0, fontSize: isMobile ? '1.3rem' : '1.65rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
            AI Operations Agents
          </h2>
          <p
            style={{
              margin: '6px 0 0 0',
              fontSize: isMobile ? '0.84rem' : '0.92rem',
              color: 'rgba(255, 255, 255, 0.9)',
              maxWidth: '680px',
              lineHeight: 1.45
            }}
          >
            Autonomous assistants embedded into warehouse workflows for real-time stock balances, ledger queries, and customer helpdesk triage.
          </p>
        </div>

        {/* Subtle decorative background circle */}
        <div
          style={{
            position: 'absolute',
            right: '-20px',
            top: '-30px',
            width: '140px',
            height: '140px',
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.08)',
            pointerEvents: 'none'
          }}
        />
      </div>

      {/* 2. Search Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          padding: isMobile ? '10px 14px' : '12px 18px',
          gap: '10px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          marginBottom: '20px'
        }}
      >
        <Search size={18} color="#64748B" style={{ flexShrink: 0 }} />
        <input
          type="text"
          placeholder="Search agents by capability, name, or command..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            border: 'none',
            outline: 'none',
            background: 'transparent',
            width: '100%',
            fontSize: '14px',
            color: '#111B21'
          }}
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            style={{
              border: 'none',
              background: 'none',
              padding: '2px',
              cursor: 'pointer',
              color: '#64748B',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* 3. Agents Grid / List */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(360px, 1fr))',
          gap: isMobile ? '14px' : '20px'
        }}
      >
        {filteredAgents.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '40px 20px',
              backgroundColor: '#FFFFFF',
              borderRadius: '14px',
              border: '1px solid #E2E8F0',
              color: '#64748B',
              gridColumn: '1 / -1'
            }}
          >
            <Bot size={36} color="#94A3B8" style={{ marginBottom: '8px' }} />
            <div style={{ fontSize: '1rem', fontWeight: 600, color: '#1E293B' }}>No agents match your search</div>
            <div style={{ fontSize: '0.84rem', marginTop: '4px' }}>Try searching for "stock", "ledger", "support", or "tickets".</div>
          </div>
        ) : (
          filteredAgents.map((agent) => (
            <div
              key={agent.id}
              onClick={() => onSelectAgent(agent.id)}
              className="agent-hub-card"
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '14px',
                border: '1px solid #E2E8F0',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
                cursor: 'pointer',
                transition: 'transform 0.15s cubic-bezier(0.25, 0.1, 0.25, 1), box-shadow 0.15s ease',
                position: 'relative'
              }}
              onMouseEnter={(e) => {
                if (!isMobile) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 18px rgba(0,128,105,0.12)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isMobile) {
                  e.currentTarget.style.transform = 'none';
                  e.currentTarget.style.boxShadow = '0 2px 6px rgba(0,0,0,0.04)';
                }
              }}
            >
              <div>
                {/* Agent Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <AgentAvatar
                      size={50}
                      icon={agent.avatarIcon}
                      bg={agent.avatarBg}
                      isVerified={agent.isVerified}
                    />

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#111B21' }}>
                          {agent.name}
                        </span>
                        {agent.isVerified && <VerifiedBlueTick size={16} />}
                        <span
                          style={{
                            fontSize: '0.62rem',
                            fontWeight: 700,
                            color: '#008069',
                            backgroundColor: '#E7FCE8',
                            padding: '1px 5px',
                            borderRadius: '4px',
                            letterSpacing: '0.04em',
                            textTransform: 'uppercase'
                          }}
                        >
                          AI
                        </span>
                      </div>

                      <div style={{ fontSize: '0.8rem', color: '#64748B', marginTop: '2px', fontWeight: 500 }}>
                        {agent.subtitle || 'Operations Assistant'}
                      </div>
                    </div>
                  </div>

                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: '#15803D',
                      backgroundColor: '#DCFCE7',
                      padding: '3px 8px',
                      borderRadius: '12px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#16A34A' }} />
                    Ready
                  </span>
                </div>

                {/* Description */}
                <p
                  style={{
                    fontSize: '0.86rem',
                    color: '#334155',
                    lineHeight: 1.5,
                    margin: '0 0 16px 0'
                  }}
                >
                  {agent.description || 'Specialized AI assistant for operations and communications.'}
                </p>

                {/* Quick Prompts */}
                {agent.quickPrompts && agent.quickPrompts.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
                    {agent.quickPrompts.slice(0, 3).map((prompt) => (
                      <span
                        key={prompt.id}
                        style={{
                          fontSize: '0.75rem',
                          color: '#475569',
                          backgroundColor: '#F1F5F9',
                          padding: '4px 9px',
                          borderRadius: '14px',
                          fontWeight: 500,
                          border: '1px solid #E2E8F0'
                        }}
                      >
                        {prompt.label}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectAgent(agent.id);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  backgroundColor: '#008069',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '10px 16px',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  width: '100%',
                  marginTop: '6px',
                  transition: 'background-color 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#006c59';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#008069';
                }}
              >
                <span>Chat with {agent.name}</span>
                <ArrowRight size={15} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
