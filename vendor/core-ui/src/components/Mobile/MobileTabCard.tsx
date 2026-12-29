import React from 'react';
import type { AppTab } from '../../types/MobileTabTypes';
import { WrongIcon, CheckIcon, HomeIcon } from '../../icons';
import { TabContentPreview } from './MobileTabPreview';

export interface MobileTabCardProps {
  tab: AppTab;
  isActive: boolean;
  isBeingDismissed: boolean;
  onTouchStart: (e: React.TouchEvent) => void;
  onTouchEnd: (e: React.TouchEvent, tab: AppTab) => void;
  onSelect: () => void;
  onCloseTab: (path: string, e: React.MouseEvent) => void;
}

export const MobileTabCard: React.FC<MobileTabCardProps> = ({
  tab,
  isActive,
  isBeingDismissed,
  onTouchStart,
  onTouchEnd,
  onSelect,
  onCloseTab,
}) => {
  const TabIcon = tab.icon || HomeIcon;
  const isHome = tab.path === '/home' || tab.path === '/';

  return (
    <div
      onTouchStart={onTouchStart}
      onTouchEnd={(e) => onTouchEnd(e, tab)}
      onClick={onSelect}
      style={{
        height: '215px',
        borderRadius: '16px',
        backgroundColor: '#1e293b',
        border: isActive ? '2.5px solid #3b82f6' : '1px solid rgba(255, 255, 255, 0.12)',
        boxShadow: isActive
          ? '0 12px 24px -6px rgba(59, 130, 246, 0.5), 0 0 0 1px #3b82f6 inset'
          : '0 8px 16px -4px rgba(0, 0, 0, 0.5)',
        transform: `rotateX(4deg) ${isBeingDismissed ? 'translateX(100vw)' : 'translateX(0)'}`,
        transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        cursor: 'pointer',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        opacity: isBeingDismissed ? 0 : 1,
      }}
    >
      <div
        style={{
          height: '34px',
          backgroundColor: isActive ? '#1d4ed8' : '#0f172a',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 0.55rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', minWidth: 0, flex: 1 }}>
          <TabIcon size={14} color={isActive ? '#ffffff' : '#94a3b8'} />
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#ffffff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {tab.label}
          </span>
        </div>

        {!isHome && tab.closable !== false && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onCloseTab(tab.path, e);
            }}
            style={{
              background: 'rgba(255, 255, 255, 0.15)',
              border: 'none',
              borderRadius: '50%',
              width: '20px',
              height: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              cursor: 'pointer',
              marginLeft: '0.25rem',
              padding: 0,
            }}
            title="Close tab"
          >
            <WrongIcon size={11} />
          </button>
        )}
      </div>

      <TabContentPreview tab={tab} />

      <div
        style={{
          height: '22px',
          backgroundColor: '#0b1120',
          borderTop: '1px solid rgba(255, 255, 255, 0.06)',
          padding: '0 0.55rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0,
        }}
      >
        <span style={{ fontSize: '0.62rem', color: '#64748b', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {tab.path}
        </span>

        {isActive && (
          <span style={{ fontSize: '0.6rem', fontWeight: 800, color: '#60a5fa', display: 'flex', alignItems: 'center', gap: '0.15rem', flexShrink: 0 }}>
            <CheckIcon size={10} /> Active
          </span>
        )}
      </div>
    </div>
  );
};
