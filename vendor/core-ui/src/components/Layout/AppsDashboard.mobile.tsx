import React, { useMemo, useState } from 'react';
import { Search, X, ChevronRight, Zap, Pin, Clock } from 'lucide-react';
import type { AppConfig } from './AppsDashboard';
import type { NavItem } from './LayoutTabUtils';
import type { SearchItemConfig } from '../../registry/registry';
import { APM3DIcon } from '../icons3d';
import { DownloadIcon, LogOutIcon, RefreshIcon } from '../../icons';

const PINNED_STORAGE_KEY = 'geeksman_mobile_pinned_agents';
const RECENT_STORAGE_KEY = 'geeksman_mobile_recent_agents';

function readStoredIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function writeStoredIds(key: string, ids: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    // ignore storage quota errors
  }
}

interface AppsDashboardMobileProps {
  navItems: AppConfig[];
  allNavItems?: NavItem[];
  searchItems?: SearchItemConfig[];
  onNavigate: (path: string) => void;
  userEmail?: string;
  onLogout?: () => void;
  showUpdateBanner?: boolean;
  onUpdate?: () => void;
  showInstallBanner?: boolean;
  onInstall?: () => void;
}

export const AppsDashboardMobile: React.FC<AppsDashboardMobileProps> = ({
  navItems,
  allNavItems = [],
  searchItems = [],
  onNavigate,
  userEmail,
  onLogout,
  showUpdateBanner,
  onUpdate,
  showInstallBanner,
  onInstall,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => readStoredIds(PINNED_STORAGE_KEY));
  const [recentIds, setRecentIds] = useState<string[]>(() => readStoredIds(RECENT_STORAGE_KEY));
  const trimmedQuery = searchQuery.trim().toLowerCase();

  const mainAgents = useMemo(() => {
    return navItems.filter(
      (item: any) => !item.parentId && item.path !== '/dashboard' && item.path !== '/'
    );
  }, [navItems]);

  const subNavsByParent = useMemo(() => {
    const map = new Map<string, NavItem[]>();
    for (const item of allNavItems) {
      if (item.parentId) {
        const list = map.get(item.parentId) || [];
        list.push(item);
        map.set(item.parentId, list);
      }
    }
    return map;
  }, [allNavItems]);

  const parentLabelById = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of mainAgents) {
      if (item.id) map.set(item.id, item.label);
    }
    return map;
  }, [mainAgents]);

  const pinnedAgents = useMemo(() => {
    const set = new Set(pinnedIds);
    return mainAgents.filter((a) => {
      const key = a.id || a.path;
      return set.has(key);
    });
  }, [mainAgents, pinnedIds]);

  const recentAgents = useMemo(() => {
    const pinnedSet = new Set(pinnedIds);
    const byKey = new Map(mainAgents.map((a) => [a.id || a.path, a]));
    return recentIds
      .filter((id) => !pinnedSet.has(id) && byKey.has(id))
      .map((id) => byKey.get(id)!)
      .slice(0, 3);
  }, [mainAgents, pinnedIds, recentIds]);

  const remainingAgents = useMemo(() => {
    const pinnedSet = new Set(pinnedIds);
    return mainAgents.filter((a) => !pinnedSet.has(a.id || a.path));
  }, [mainAgents, pinnedIds]);

  const filteredMainAgents = useMemo(() => {
    if (!trimmedQuery) return mainAgents;
    return mainAgents.filter((agent) => {
      const subs = agent.id ? subNavsByParent.get(agent.id) || [] : [];
      const matchesSelf =
        agent.label.toLowerCase().includes(trimmedQuery) ||
        (agent.sublabel && agent.sublabel.toLowerCase().includes(trimmedQuery));
      const matchesSub = subs.some((s) => s.label.toLowerCase().includes(trimmedQuery));
      return matchesSelf || matchesSub;
    });
  }, [mainAgents, subNavsByParent, trimmedQuery]);

  const filteredSubAgents = useMemo(() => {
    if (!trimmedQuery) return [];
    return allNavItems.filter(
      (item) =>
        Boolean(item.parentId) &&
        (item.label.toLowerCase().includes(trimmedQuery) ||
          (item.sublabel && item.sublabel.toLowerCase().includes(trimmedQuery)) ||
          item.path.toLowerCase().includes(trimmedQuery))
    );
  }, [allNavItems, trimmedQuery]);

  const filteredActions = useMemo(() => {
    if (!trimmedQuery) return [];
    return searchItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(trimmedQuery) ||
          (item.description && item.description.toLowerCase().includes(trimmedQuery)) ||
          (item.keywords && item.keywords.some((kw) => kw.toLowerCase().includes(trimmedQuery)))
      )
      .slice(0, 8);
  }, [searchItems, trimmedQuery]);

  const togglePin = (agentKey: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setPinnedIds((prev) => {
      const next = prev.includes(agentKey) ? prev.filter((id) => id !== agentKey) : [agentKey, ...prev];
      writeStoredIds(PINNED_STORAGE_KEY, next);
      return next;
    });
  };

  const handleOpenMainAgent = (agent: AppConfig) => {
    const agentKey = agent.id || agent.path;
    setRecentIds((prev) => {
      const next = [agentKey, ...prev.filter((id) => id !== agentKey)].slice(0, 5);
      writeStoredIds(RECENT_STORAGE_KEY, next);
      return next;
    });

    const subs = agent.id ? subNavsByParent.get(agent.id) || [] : [];
    if (subs.length > 0 && agent.id) {
      onNavigate(`/agent/${encodeURIComponent(agent.id)}`);
    } else {
      onNavigate(agent.path);
    }
  };

  const renderMainAgentRow = (item: AppConfig, isPinned: boolean) => {
    const agentKey = item.id || item.path;
    const isTelemetry =
      (item.id || '').toLowerCase().includes('telemetry') ||
      (item.id || '').toLowerCase().includes('apm') ||
      (item.path || '').toLowerCase().includes('telemetry') ||
      (item.label || '').toLowerCase().includes('apm');
    const bgGradient = isTelemetry
      ? 'transparent'
      : item.bgGradient || 'linear-gradient(135deg, #008069 0%, #059669 100%)';
    const isTransparentBg = bgGradient === 'transparent' || bgGradient === 'none' || isTelemetry;
    const iconColor = item.iconColor || '#ffffff';
    const appIcon = item.icon || (isTelemetry ? <APM3DIcon size={40} /> : null);
    const subs = item.id ? subNavsByParent.get(item.id) || [] : [];
    const subPreview =
      subs.length > 0
        ? subs
            .slice(0, 3)
            .map((s) => s.label)
            .join(', ') + (subs.length > 3 ? ` +${subs.length - 3}` : '')
        : item.sublabel || 'Tap to open workspace';

    return (
      <div
        key={agentKey}
        data-testid="whatsapp-main-agent-item"
        data-agent-id={agentKey}
        role="button"
        tabIndex={0}
        onClick={() => handleOpenMainAgent(item)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleOpenMainAgent(item);
          }
        }}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '11px 14px',
          borderBottom: '1px solid #F0F2F5',
          backgroundColor: '#FFFFFF',
          cursor: 'pointer',
          userSelect: 'none',
        }}
      >
        <div
          style={{
            width: '46px',
            height: '46px',
            borderRadius: '50%',
            background: isTransparentBg ? '#F0F2F5' : bgGradient,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: iconColor,
            flexShrink: 0,
            boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.06)',
          }}
        >
          {appIcon}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
            }}
          >
            <span
              style={{
                fontSize: '0.96rem',
                fontWeight: 600,
                color: '#111B21',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {item.label}
            </span>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
              <button
                type="button"
                data-testid={`pin-agent-${agentKey}`}
                aria-label={isPinned ? `Unpin ${item.label}` : `Pin ${item.label}`}
                onClick={(e) => togglePin(agentKey, e)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: isPinned ? '#008069' : '#94A3B8',
                  cursor: 'pointer',
                  padding: '2px',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <Pin size={14} fill={isPinned ? '#008069' : 'none'} />
              </button>

              {subs.length > 0 && (
                <span
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    color: '#FFFFFF',
                    backgroundColor: '#25D366',
                    minWidth: '20px',
                    height: '20px',
                    padding: '0 6px',
                    borderRadius: '10px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {subs.length}
                </span>
              )}
            </div>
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
            {subPreview}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100dvh',
        backgroundColor: '#FFFFFF',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif',
      }}
    >
      {/* WhatsApp-style Brand Header */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 16px',
          backgroundColor: '#008069',
          color: '#FFFFFF',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        }}
      >
        <div>
          <div style={{ fontSize: '1.15rem', fontWeight: 700, letterSpacing: '-0.01em', lineHeight: 1.15 }}>
            Geeksman Agents
          </div>
          <div style={{ fontSize: '0.7rem', opacity: 0.85, marginTop: '2px' }}>
            {mainAgents.length} active applications
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {showUpdateBanner && (
            <button
              type="button"
              onClick={onUpdate}
              title="Update Available! Click to reload."
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: 'rgba(255,255,255,0.2)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <RefreshIcon width="15" height="15" strokeWidth="2.5" />
            </button>
          )}
          {showInstallBanner && (
            <button
              type="button"
              onClick={onInstall}
              title="Install App"
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: 'rgba(255,255,255,0.2)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <DownloadIcon width="15" height="15" strokeWidth="2.5" />
            </button>
          )}
        </div>
      </header>

      {/* WhatsApp-style Main Global Search Bar */}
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
            padding: '9px 14px',
            borderRadius: '22px',
            backgroundColor: '#F0F2F5',
          }}
        >
          <Search size={16} color="#54656F" />
          <input
            data-testid="whatsapp-agent-search-input"
            type="text"
            placeholder="Search agents, sub-agents & actions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              flex: 1,
              border: 'none',
              backgroundColor: 'transparent',
              outline: 'none',
              fontSize: '0.9rem',
              color: '#111B21',
            }}
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearchQuery('')}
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

      {/* Inline Search Results Mode OR Main Agents Chat List */}
      {trimmedQuery ? (
        <div data-testid="whatsapp-inline-search-results" style={{ flex: 1, overflowY: 'auto' }}>
          {filteredMainAgents.length === 0 &&
            filteredSubAgents.length === 0 &&
            filteredActions.length === 0 && (
              <div style={{ padding: '2rem 1rem', textAlign: 'center', color: '#667781', fontSize: '0.88rem' }}>
                No agents or actions match "{searchQuery}"
              </div>
            )}

          {filteredMainAgents.length > 0 && (
            <div>
              <div
                style={{
                  padding: '8px 14px 4px',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  color: '#008069',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                Main Agents
              </div>
              {filteredMainAgents.map((agent) => {
                const subs = agent.id ? subNavsByParent.get(agent.id) || [] : [];
                return (
                  <div
                    key={agent.id || agent.path}
                    data-testid="whatsapp-search-result-item"
                    role="button"
                    tabIndex={0}
                    onClick={() => handleOpenMainAgent(agent)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleOpenMainAgent(agent);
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
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        background: agent.bgGradient || '#E7FCE3',
                        color: agent.iconColor || '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {agent.icon}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.92rem', fontWeight: 600, color: '#111B21' }}>
                        {agent.label}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#667781' }}>
                        {subs.length > 0 ? `${subs.length} sub-agents` : agent.sublabel || 'Main Agent'}
                      </div>
                    </div>
                    <ChevronRight size={16} color="#8696A0" />
                  </div>
                );
              })}
            </div>
          )}

          {filteredSubAgents.length > 0 && (
            <div>
              <div
                style={{
                  padding: '10px 14px 4px',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  color: '#008069',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                Sub-Agents
              </div>
              {filteredSubAgents.map((sub) => {
                const parentName = sub.parentId ? parentLabelById.get(sub.parentId) : undefined;
                return (
                  <div
                    key={sub.id || sub.path}
                    data-testid="whatsapp-search-result-item"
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
                      padding: '10px 14px',
                      borderBottom: '1px solid #F0F2F5',
                      cursor: 'pointer',
                    }}
                  >
                    <div
                      style={{
                        width: '38px',
                        height: '38px',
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
                      <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#111B21' }}>
                        {sub.label}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: '#667781' }}>
                        {parentName ? `${parentName} • Sub-Agent` : 'Sub-Agent'}
                      </div>
                    </div>
                    <ChevronRight size={16} color="#8696A0" />
                  </div>
                );
              })}
            </div>
          )}

          {filteredActions.length > 0 && (
            <div>
              <div
                style={{
                  padding: '10px 14px 4px',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  color: '#008069',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                Quick Actions
              </div>
              {filteredActions.map((act) => (
                <div
                  key={act.id}
                  data-testid="whatsapp-search-result-item"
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
                    <div style={{ fontSize: '0.73rem', color: '#667781' }}>
                      {act.category}
                      {act.description ? ` • ${act.description}` : ''}
                    </div>
                  </div>
                  <ChevronRight size={16} color="#8696A0" />
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div data-testid="whatsapp-main-agents-list" style={{ flex: 1, overflowY: 'auto' }}>
          {/* Pinned Agents Section */}
          {pinnedAgents.length > 0 && (
            <div data-testid="whatsapp-pinned-agents-section">
              <div
                style={{
                  padding: '8px 14px 4px',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  color: '#008069',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  backgroundColor: '#F8FAFC',
                }}
              >
                Pinned Agents
              </div>
              {pinnedAgents.map((item) => renderMainAgentRow(item, true))}
            </div>
          )}

          {/* Recent Agents Chips */}
          {recentAgents.length > 0 && (
            <div
              data-testid="whatsapp-recent-agents-strip"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 12px',
                overflowX: 'auto',
                borderBottom: '1px solid #F0F2F5',
                backgroundColor: '#FAFAFA',
              }}
            >
              <Clock size={14} color="#667781" style={{ flexShrink: 0 }} />
              {recentAgents.map((agent) => (
                <button
                  key={`recent-${agent.id || agent.path}`}
                  type="button"
                  onClick={() => handleOpenMainAgent(agent)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '14px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: '#FFFFFF',
                    color: '#111B21',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  {agent.label}
                </button>
              ))}
            </div>
          )}

          {/* All Remaining Main Agents */}
          {remainingAgents.map((item) => renderMainAgentRow(item, false))}

          {/* User Session Profile & Logout Footer */}
          <div
            style={{
              margin: '16px 12px 24px',
              padding: '12px 14px',
              borderRadius: '14px',
              backgroundColor: '#F8FAFC',
              border: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: '#008069',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  flexShrink: 0,
                }}
              >
                {userEmail ? userEmail[0].toUpperCase() : 'U'}
              </div>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    color: '#111B21',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {userEmail ? userEmail.split('@')[0] : 'Logged In User'}
                </div>
                <div
                  style={{
                    fontSize: '0.7rem',
                    color: '#667781',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {userEmail || 'Active Session'}
                </div>
              </div>
            </div>

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '6px 12px',
                  borderRadius: '9px',
                  backgroundColor: '#FEF2F2',
                  border: '1px solid #FECACA',
                  color: '#DC2626',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                <LogOutIcon width="14" height="14" strokeWidth="2.2" />
                Logout
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
