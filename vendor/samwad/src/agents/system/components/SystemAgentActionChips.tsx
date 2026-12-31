import React from 'react';
import {
  ChevronRight,
  Database,
  FileImage,
  Layers,
  LogOut,
  MapPin,
  Sparkles,
  Type,
  User,
} from 'lucide-react';
import { ActiveCardType } from '../types';

interface SystemAgentActionChipsProps {
  activeCard: ActiveCardType;
  onSelectCard: (card: ActiveCardType, title: string) => void;
}

interface ActionMenuItem {
  card: ActiveCardType;
  label: string;
  subtitle: string;
  cardTitle: string;
  icon: React.ReactNode;
  danger?: boolean;
}

const ACTION_ITEMS: ActionMenuItem[] = [
  {
    card: 'branch',
    label: 'Switch Branch',
    subtitle: 'Change active operating branch for vouchers & stock',
    cardTitle: '📍 **Operating Branch Selector**',
    icon: <MapPin size={16} color="#008069" />,
  },
  {
    card: 'appearance',
    label: 'Font & Theme',
    subtitle: 'Adjust text size and display preferences',
    cardTitle: '🎨 **Display & Typography Settings**',
    icon: <Type size={16} color="#008069" />,
  },
  {
    card: 'profile',
    label: 'My Profile',
    subtitle: 'View account details and update status bio',
    cardTitle: '👤 **My Profile & Status Bio**',
    icon: <User size={16} color="#008069" />,
  },
  {
    card: 'version',
    label: 'Version & Updates',
    subtitle: 'Check client build, OTA status & install APK',
    cardTitle: 'ℹ️ **Version & OTA Updates**',
    icon: <Sparkles size={16} color="#008069" />,
  },
  {
    card: 'database',
    label: 'Database Explorer',
    subtitle: 'Inspect AppDB, TenantDB & UserDB SQLite tables',
    cardTitle: '🗄️ **Local Database Explorer**',
    icon: <Database size={16} color="#008069" />,
  },
  {
    card: 'media',
    label: 'Cached Media',
    subtitle: 'Inspect locally cached images & disk storage usage',
    cardTitle: '🖼️ **Cached Media Explorer**',
    icon: <FileImage size={16} color="#008069" />,
  },
  {
    card: 'agents',
    label: 'Assistants',
    subtitle: 'Enable or hide operational workspace assistants',
    cardTitle: '✨ **Manage Operational Assistants**',
    icon: <Layers size={16} color="#008069" />,
  },
  {
    card: 'logout',
    label: 'Log Out',
    subtitle: 'Sign out and clear local session data',
    cardTitle: '🚪 **Sign Out Confirmation**',
    icon: <LogOut size={16} color="#DC2626" />,
    danger: true,
  },
];

export const SystemAgentActionChips: React.FC<SystemAgentActionChipsProps> = ({
  activeCard,
  onSelectCard,
}) => {
  return (
    <div
      data-testid="system-assistant-action-list"
      style={{
        marginTop: 8,
        width: '100%',
        maxWidth: 420,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        border: '1px solid #E2E8F0',
        boxShadow: '0 2px 8px rgba(11, 20, 26, 0.08)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          padding: '8px 12px',
          fontSize: '0.72rem',
          fontWeight: 700,
          color: '#008069',
          backgroundColor: '#F8FAFC',
          borderBottom: '1px solid #E2E8F0',
          textTransform: 'uppercase',
          letterSpacing: '0.03em',
        }}
      >
        Quick Actions
      </div>
      {ACTION_ITEMS.map((item, idx) => {
        const isActive = activeCard === item.card;
        return (
          <button
            key={item.card}
            type="button"
            onClick={() => onSelectCard(item.card, item.cardTitle)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '9px 12px',
              backgroundColor: isActive ? '#F0FDF4' : '#FFFFFF',
              border: 'none',
              borderBottom: idx < ACTION_ITEMS.length - 1 ? '1px solid #F1F5F9' : 'none',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                backgroundColor: item.danger ? '#FEF2F2' : '#E8F5E9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {item.icon}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: item.danger ? '#DC2626' : '#0F172A',
                }}
              >
                {item.label}
              </div>
              <div
                style={{
                  fontSize: '0.72rem',
                  color: '#64748B',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {item.subtitle}
              </div>
            </div>
            <ChevronRight size={15} color="#94A3B8" style={{ flexShrink: 0 }} />
          </button>
        );
      })}
    </div>
  );
};
