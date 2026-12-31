import React from 'react';
import { MessageSquare, Bot, Users, Settings } from 'lucide-react';

interface AgentRoomBottomNavProps {
  onNavigate: (path: string) => void;
}

const NAV_ITEMS = [
  { key: 'chats', label: 'Chats', path: '/', icon: MessageSquare, active: false },
  { key: 'agents', label: 'Agents', path: '/?tab=agents', icon: Bot, active: true },
  { key: 'directory', label: 'Directory', path: '/?tab=directory', icon: Users, active: false },
  { key: 'settings', label: 'Settings', path: '/?tab=settings', icon: Settings, active: false },
] as const;

export const AgentRoomBottomNav: React.FC<AgentRoomBottomNavProps> = ({ onNavigate }) => (
  <nav
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-around',
      backgroundColor: '#FFFFFF',
      borderTop: '1px solid #F0F2F5',
      height: '60px',
      paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      flexShrink: 0,
      zIndex: 100,
    }}
  >
    {NAV_ITEMS.map(({ key, label, path, icon: Icon, active }) => (
      <button
        key={key}
        type="button"
        onClick={() => onNavigate(path)}
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: '4px 0',
        }}
      >
        <div
          style={{
            width: '56px',
            height: '28px',
            borderRadius: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: active ? '#d9fdd3' : 'transparent',
          }}
        >
          <Icon size={22} color={active ? '#008069' : '#54656F'} strokeWidth={active ? 2.5 : 2} />
        </div>
        <span
          style={{
            fontSize: '12px',
            fontWeight: active ? 700 : 500,
            color: active ? '#008069' : '#54656F',
            marginTop: '2px',
          }}
        >
          {label}
        </span>
      </button>
    ))}
  </nav>
);
