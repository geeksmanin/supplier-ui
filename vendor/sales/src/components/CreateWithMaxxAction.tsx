import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, ChevronDownIcon, PlusIcon, RefreshIcon } from '@geeksman/core-ui';
import { MaxxSyncModalDialog } from './MaxxSyncModalDialog';
import { useMaxxStatus } from '../hooks/useMaxxStatus';

export { useMaxxStatus };

export interface CreateWithMaxxActionProps {
  entityType: 'quotations' | 'orders' | 'enquiries';
  createLabel: string;
  createPath: string;
  organisations?: any[];
  onRefresh?: () => void;
  isMobile?: boolean;
}

/**
 * Unified Desktop Action Button with Dropdown when Maxx sync is active.
 */
export const CreateWithMaxxDesktopAction: React.FC<CreateWithMaxxActionProps> = ({
  entityType,
  createLabel,
  createPath,
  organisations,
  onRefresh,
}) => {
  const navigate = useNavigate();
  const { isMaxxEnabled } = useMaxxStatus();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [dropdownOpen]);

  const handlePrimaryClick = () => {
    if (isMaxxEnabled) {
      setDropdownOpen(prev => !prev);
    } else {
      navigate(`${createPath}${window.location.search}`);
    }
  };

  const handleCreate = () => {
    setDropdownOpen(false);
    navigate(`${createPath}${window.location.search}`);
  };

  const handleSyncMaxx = () => {
    setDropdownOpen(false);
    setIsSyncModalOpen(true);
  };

  return (
    <div ref={containerRef} style={{ position: 'relative', display: 'inline-flex' }}>
      <Button
        onClick={handlePrimaryClick}
        variant="primary"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          fontWeight: 700,
        }}
      >
        <span>{createLabel}</span>
        {isMaxxEnabled && (
          <ChevronDownIcon
            size={12}
            strokeWidth={3}
            style={{
              transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s ease',
            }}
          />
        )}
      </Button>

      {/* Dropdown menu */}
      {dropdownOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            right: 0,
            zIndex: 1000,
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(226, 232, 240, 0.8)',
            minWidth: '220px',
            padding: '6px',
            display: 'flex',
            flexDirection: 'column',
            gap: '3px',
            animation: 'fadeIn 0.15s ease-out',
          }}
        >
          <button
            type="button"
            onClick={handleCreate}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              width: '100%',
              padding: '10px 12px',
              border: 'none',
              borderRadius: '8px',
              backgroundColor: 'transparent',
              color: '#1e293b',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'background-color 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#f1f5f9';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '6px',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#2563eb',
              }}
            >
              <PlusIcon size={15} strokeWidth={2.5} />
            </div>
            <span>{createLabel}</span>
          </button>

          <button
            type="button"
            onClick={handleSyncMaxx}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              width: '100%',
              padding: '10px 12px',
              border: 'none',
              borderRadius: '8px',
              backgroundColor: 'transparent',
              color: '#4f46e5',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'background-color 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#eef2ff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '6px',
                background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
              }}
            >
              <RefreshIcon size={15} strokeWidth={2.5} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span>Sync from Maxx</span>
              <span style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 400 }}>Pull records from MaxxERP</span>
            </div>
          </button>
        </div>
      )}

      {/* Reusable MaxxSyncModalDialog instance */}
      <MaxxSyncModalDialog
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
        target={entityType === 'quotations' ? 'quotations' : 'orders'}
        organisations={organisations}
        onSyncTriggered={() => {
          setIsSyncModalOpen(false);
          if (onRefresh) onRefresh();
        }}
      />
    </div>
  );
};

/**
 * Mobile Modal Sheet for choosing between Create and Sync from Maxx.
 */
export { CreateWithMaxxMobileModal } from './CreateWithMaxxMobileModal';
export type { CreateWithMaxxMobileModalProps } from './CreateWithMaxxMobileModal';
