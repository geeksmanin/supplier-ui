import React, { useState } from 'react';
import type { AppTab } from '../../types/MobileTabTypes';
import { PlusIcon, DeleteIcon } from '../../icons';
import { MobileTabCard } from './MobileTabCard';

export interface MobileTabSwitcher3DProps {
  isOpen: boolean;
  onClose: () => void;
  tabs: AppTab[];
  activePath: string;
  onSelectTab: (path: string) => void;
  onCloseTab: (path: string, e: React.MouseEvent) => void;
  onCloseAllTabs: () => void;
  onNewTab: () => void;
}

export const MobileTabSwitcher3D: React.FC<MobileTabSwitcher3DProps> = ({
  isOpen,
  onClose,
  tabs,
  activePath,
  onSelectTab,
  onCloseTab,
  onCloseAllTabs,
  onNewTab,
}) => {
  const [swipedPath, setSwipedPath] = useState<string | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  if (!isOpen) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent, tab: AppTab) => {
    if (touchStartX === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchEndX - touchStartX;

    // If swiped left or right by > 80px, dismiss tab (if closable)
    if (Math.abs(diff) > 80 && tab.closable !== false && tab.path !== '/home') {
      setSwipedPath(tab.path);
      setTimeout(() => {
        onCloseTab(tab.path, e as any);
        setSwipedPath(null);
      }, 200);
    }
    setTouchStartX(null);
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 2000,
        backgroundColor: '#090d16',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        animation: 'fadeIn 0.2s ease',
        fontFamily: '"Outfit", "Inter", sans-serif',
      }}
    >
      {/* ── Top Header Toolbar ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.85rem 1.25rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          background: 'rgba(15, 23, 42, 0.8)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span
            style={{
              fontSize: '1.05rem',
              fontWeight: 800,
              color: '#ffffff',
              letterSpacing: '-0.02em',
            }}
          >
            Open Tabs
          </span>
          <span
            style={{
              backgroundColor: 'rgba(59, 130, 246, 0.25)',
              color: '#60a5fa',
              fontSize: '0.75rem',
              fontWeight: 800,
              padding: '2px 8px',
              borderRadius: '9999px',
              border: '1px solid rgba(96, 165, 250, 0.4)',
            }}
          >
            {tabs.length}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          {tabs.length > 1 && (
            <button
              type="button"
              onClick={onCloseAllTabs}
              style={{
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#f87171',
                borderRadius: '8px',
                padding: '0.35rem 0.65rem',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem',
              }}
            >
              <DeleteIcon size={13} />
              Close All
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            style={{
              background: '#2563eb',
              border: 'none',
              borderRadius: '8px',
              color: '#ffffff',
              padding: '0.4rem 0.95rem',
              fontSize: '0.82rem',
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(37, 99, 235, 0.4)',
            }}
          >
            Done
          </button>
        </div>
      </div>

      {/* ── 3D Card Grid Viewport (2-Column Safari Grid) ── */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          padding: '1.25rem 1rem 6rem',
          perspective: '1000px',
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '0.85rem',
          alignContent: 'start',
        }}
      >
        {tabs.map((tab) => (
          <MobileTabCard
            key={tab.path}
            tab={tab}
            isActive={activePath === tab.path}
            isBeingDismissed={swipedPath === tab.path}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onSelect={() => {
              onSelectTab(tab.path);
              onClose();
            }}
            onCloseTab={onCloseTab}
          />
        ))}
      </div>

      {/* ── Floating Bottom Action Bar (+ New Tab) ── */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          padding: '0.85rem 1.25rem calc(0.85rem + env(safe-area-inset-bottom, 0px))',
          background: 'rgba(15, 23, 42, 0.9)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <button
          type="button"
          onClick={() => {
            onNewTab();
            onClose();
          }}
          style={{
            backgroundColor: '#2563eb',
            border: 'none',
            borderRadius: '9999px',
            color: '#ffffff',
            padding: '0.65rem 1.75rem',
            fontSize: '0.9rem',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            boxShadow: '0 10px 20px -5px rgba(37, 99, 235, 0.5)',
            cursor: 'pointer',
          }}
        >
          <PlusIcon size={18} />
          New Tab (Home)
        </button>
      </div>
    </div>
  );
};
