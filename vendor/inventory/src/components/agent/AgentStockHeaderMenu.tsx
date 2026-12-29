import React, { useEffect, useRef } from 'react';
import { useShortcutAction, useShortcutScope } from '@geeksman/core-ui';
import { MapPin, BarChart2, Settings, RefreshCw, ShieldCheck, X } from 'lucide-react';

export interface AgentStockHeaderMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSettings?: () => void;
  onOpenLiveStock?: () => void;
  onRefresh?: () => void;
  onShowPolicy?: () => void;
  activeBranchCode?: string;
  activeBranchName?: string;
}

export const AgentStockHeaderMenu: React.FC<AgentStockHeaderMenuProps> = ({
  isOpen,
  onClose,
  onOpenSettings,
  onOpenLiveStock,
  onRefresh,
  onShowPolicy,
  activeBranchCode,
  activeBranchName,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useShortcutScope('dropdown:agent-stock-header-menu', isOpen);
  useShortcutAction('dropdown.agent_stock_header_menu.close', onClose, {
    scope: 'dropdown:agent-stock-header-menu',
    defaultShortcut: 'escape',
    label: 'Close Header Menu',
    allowInInput: true,
    enabled: isOpen,
  });

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.35)',
          backdropFilter: 'blur(2px)',
          WebkitBackdropFilter: 'blur(2px)',
          zIndex: 9998,
        }}
      />

      {/* Floating Action Menu */}
      <div
        ref={menuRef}
        role="menu"
        style={{
          position: 'absolute',
          top: 'calc(100% + 6px)',
          right: 12,
          width: 250,
          backgroundColor: '#FFFFFF',
          borderRadius: 14,
          boxShadow: '0 12px 30px -6px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0, 0, 0, 0.08)',
          padding: '6px',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          animation: 'fadeIn 0.15s cubic-bezier(0.25, 0.1, 0.25, 1)',
        }}
      >
        {/* Operating Branch Indicator & Switcher */}
        {onOpenSettings && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSettings();
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 12px',
              borderRadius: 10,
              border: 'none',
              backgroundColor: '#F8FAFC',
              cursor: 'pointer',
              textAlign: 'left',
              width: '100%',
              boxSizing: 'border-box',
              marginBottom: 4,
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 7,
                backgroundColor: '#EFF6FF',
                color: '#2563EB',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <MapPin size={16} />
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                Operating Branch
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {activeBranchName || activeBranchCode || 'Head Office'}
              </div>
            </div>
          </button>
        )}

        {/* Live Stock Breakdown */}
        {onOpenLiveStock && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenLiveStock();
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '9px 12px',
              borderRadius: 8,
              border: 'none',
              backgroundColor: 'transparent',
              cursor: 'pointer',
              textAlign: 'left',
              width: '100%',
              fontSize: 13,
              fontWeight: 600,
              color: '#1E293B',
              transition: 'background-color 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F1F5F9')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <BarChart2 size={16} color="#008069" />
            <span>Live Stock Breakdown</span>
          </button>
        )}

        {/* Samwad Display & Typography Settings */}
        {onOpenSettings && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSettings();
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '9px 12px',
              borderRadius: 8,
              border: 'none',
              backgroundColor: 'transparent',
              cursor: 'pointer',
              textAlign: 'left',
              width: '100%',
              fontSize: 13,
              fontWeight: 600,
              color: '#1E293B',
              transition: 'background-color 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F1F5F9')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Settings size={16} color="#2563EB" />
            <span>Agent Setting</span>
          </button>
        )}

        {/* Refresh Stock Cache */}
        {onRefresh && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onRefresh();
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '9px 12px',
              borderRadius: 8,
              border: 'none',
              backgroundColor: 'transparent',
              cursor: 'pointer',
              textAlign: 'left',
              width: '100%',
              fontSize: 13,
              fontWeight: 600,
              color: '#1E293B',
              transition: 'background-color 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F1F5F9')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <RefreshCw size={16} color="#64748B" />
            <span>Refresh Stock Cache</span>
          </button>
        )}

        {/* Agent Policy */}
        {onShowPolicy && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onShowPolicy();
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '9px 12px',
              borderRadius: 8,
              border: 'none',
              backgroundColor: 'transparent',
              cursor: 'pointer',
              textAlign: 'left',
              width: '100%',
              fontSize: 13,
              fontWeight: 600,
              color: '#1E293B',
              transition: 'background-color 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F1F5F9')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <ShieldCheck size={16} color="#7C3AED" />
            <span>Agent Stock Policy</span>
          </button>
        )}
      </div>
    </>
  );
};
