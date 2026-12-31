import React, { useMemo, useState } from 'react';
import { ArrowLeft, Search, X, ChevronRight, Zap, Plus } from 'lucide-react';
import type { NavItem } from './LayoutTabUtils';
import type { SearchItemConfig } from '../../registry/registry';

export interface MobileSubAgentHubProps {
  agent: NavItem | null;
  subNavs: NavItem[];
  searchItems?: SearchItemConfig[];
  onNavigate: (path: string) => void;
}

export const MobileSubAgentHub: React.FC<MobileSubAgentHubProps> = ({
  agent,
  subNavs,
  searchItems = [],
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const trimmed = query.trim().toLowerCase();

  const filteredSubNavs = useMemo(() => {
    if (!trimmed) return subNavs;
    return subNavs.filter(
      (sub) =>
        sub.label.toLowerCase().includes(trimmed) ||
        (sub.sublabel && sub.sublabel.toLowerCase().includes(trimmed)) ||
        sub.path.toLowerCase().includes(trimmed)
    );
  }, [subNavs, trimmed]);

  const agentActions = useMemo(() => {
    if (!agent) return [];
    const agentLabel = agent.label.toLowerCase();
    return searchItems
      .filter((item) => {
        const matchesAgent =
          item.category.toLowerCase().includes(agentLabel) ||
          (item.keywords && item.keywords.some((kw) => kw.toLowerCase().includes(agentLabel)));
        if (!matchesAgent) return false;
        if (!trimmed) return true;
        return (
          item.title.toLowerCase().includes(trimmed) ||
          (item.description && item.description.toLowerCase().includes(trimmed))
        );
      })
      .slice(0, 6);
  }, [agent, searchItems, trimmed]);

  if (!agent) {
    return (
      <div
        data-testid="whatsapp-subagent-hub"
        style={{
          minHeight: '100dvh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem',
          backgroundColor: '#FFFFFF',
          textAlign: 'center',
        }}
      >
        <p style={{ color: '#667781', fontSize: '0.95rem', marginBottom: '1rem' }}>
          Agent not found.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/dashboard')}
          style={{
            padding: '0.6rem 1.2rem',
            borderRadius: '20px',
            border: 'none',
            backgroundColor: '#008069',
            color: '#FFFFFF',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Back to Agents
        </button>
      </div>
    );
  }

  return (
    <div
      data-testid="whatsapp-subagent-hub"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100dvh',
        overflow: 'hidden',
        backgroundColor: '#FFFFFF',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif',
      }}
    >
      {/* Fixed WhatsApp-style Agent Top Header + Search */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 110,
          backgroundColor: '#FFFFFF',
        }}
      >
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '10px 12px',
            backgroundColor: '#008069',
            color: '#FFFFFF',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12)',
          }}
        >
          <button
            type="button"
            data-testid="sub-agent-hub-back"
            aria-label="Back to Agents"
            onClick={() => onNavigate('/dashboard')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              border: 'none',
              backgroundColor: 'rgba(255, 255, 255, 0.14)',
              color: '#FFFFFF',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <ArrowLeft size={20} />
          </button>

          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: agent.bgGradient || 'rgba(255, 255, 255, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: agent.iconColor || '#FFFFFF',
              flexShrink: 0,
              boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.25)',
            }}
          >
            {agent.icon}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: '1rem',
                fontWeight: 700,
                lineHeight: 1.2,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {agent.label}
            </div>
            <div style={{ fontSize: '0.72rem', opacity: 0.88, marginTop: '1px' }}>
              {subNavs.length} {subNavs.length === 1 ? 'sub-agent' : 'sub-agents'} available
            </div>
          </div>
        </header>

        {/* Inline WhatsApp-style Sub-Agent Search */}
        <div
          style={{
            padding: '10px 12px',
            backgroundColor: '#FFFFFF',
            borderBottom: '1px solid #F0F2F5',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 14px',
              borderRadius: '20px',
              backgroundColor: '#F0F2F5',
            }}
          >
            <Search size={16} color="#54656F" />
            <input
              data-testid="whatsapp-subagent-search-input"
              type="text"
              placeholder={`Search ${agent.label} sub-agents & actions...`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{
                flex: 1,
                border: 'none',
                backgroundColor: 'transparent',
                outline: 'none',
                fontSize: '0.88rem',
                color: '#111B21',
              }}
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery('')}
                style={{
                  border: 'none',
                  background: 'none',
                  color: '#54656F',
                  cursor: 'pointer',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Sub-Agents List */}
      <div data-testid="whatsapp-subagent-list" style={{ flex: 1, overflowY: 'auto', paddingTop: '118px', paddingBottom: '24px' }}>
        {filteredSubNavs.length === 0 ? (
          <div style={{ padding: '2rem 1rem', textAlign: 'center', color: '#667781', fontSize: '0.88rem' }}>
            No sub-agents match "{query}"
          </div>
        ) : (
          filteredSubNavs.map((sub) => {
            const subLabelLower = sub.label.toLowerCase();
            const quickCreate = searchItems.find((act) => {
              const t = act.title.toLowerCase();
              const isCreate = t.startsWith('create ') || t.startsWith('new ') || t.startsWith('add ');
              return isCreate && (t.includes(subLabelLower) || subLabelLower.includes(t.replace(/^(create|new|add)\s+/, '')));
            });

            return (
              <div
                key={sub.id || sub.path}
                data-testid="whatsapp-subagent-item"
                data-subagent-id={sub.id || sub.path}
                role="button"
                tabIndex={0}
                onClick={() => onNavigate(sub.path)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onNavigate(sub.path);
                  }
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 14px',
                  borderBottom: '1px solid #F0F2F5',
                  cursor: 'pointer',
                  backgroundColor: '#FFFFFF',
                }}
              >
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    background: sub.bgGradient || '#E7FCE3',
                    color: sub.iconColor || '#008069',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {sub.icon}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span
                      style={{
                        fontSize: '0.94rem',
                        fontWeight: 600,
                        color: '#111B21',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {sub.label}
                    </span>
                    <span
                      style={{
                        fontSize: '0.6rem',
                        fontWeight: 700,
                        color: '#008069',
                        backgroundColor: '#E7FCE3',
                        padding: '1px 6px',
                        borderRadius: '10px',
                        letterSpacing: '0.03em',
                        flexShrink: 0,
                      }}
                    >
                      SUB-AGENT
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: '0.78rem',
                      color: '#667781',
                      marginTop: '2px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {sub.sublabel || `Open ${sub.label} chat list & actions`}
                  </div>
                </div>

                {quickCreate && (
                  <button
                    type="button"
                    data-testid={`subagent-new-${sub.id || sub.path}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      quickCreate.action(onNavigate);
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '2px',
                      padding: '4px 9px',
                      borderRadius: '14px',
                      border: '1px solid #008069',
                      backgroundColor: '#E7FCE3',
                      color: '#008069',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    <Plus size={12} />
                    New
                  </button>
                )}

                <ChevronRight size={18} color="#8696A0" style={{ flexShrink: 0 }} />
              </div>
            );
          })
        )}

        {/* Quick Actions for this Agent */}
        {agentActions.length > 0 && (
          <div style={{ marginTop: '8px', borderTop: '6px solid #F0F2F5', paddingTop: '8px' }}>
            <div
              style={{
                padding: '6px 14px',
                fontSize: '0.72rem',
                fontWeight: 700,
                color: '#008069',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              Quick Actions
            </div>
            {agentActions.map((act) => (
              <div
                key={act.id}
                role="button"
                tabIndex={0}
                onClick={() => act.action(onNavigate)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    act.action(onNavigate);
                  }
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderBottom: '1px solid #F0F2F5',
                  cursor: 'pointer',
                }}
              >
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    backgroundColor: '#EFF6FF',
                    color: '#2563EB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Zap size={16} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#111B21' }}>
                    {act.title}
                  </div>
                  {act.description && (
                    <div style={{ fontSize: '0.74rem', color: '#667781', marginTop: '1px' }}>
                      {act.description}
                    </div>
                  )}
                </div>
                <ChevronRight size={16} color="#8696A0" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

