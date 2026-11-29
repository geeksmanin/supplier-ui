import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient, Button } from '@geeksman/core-ui';
import { MaxxSyncModalDialog } from './MaxxSyncModalDialog';

export interface CreateWithMaxxActionProps {
  entityType: 'quotations' | 'orders' | 'enquiries';
  createLabel: string;
  createPath: string;
  organisations?: any[];
  onRefresh?: () => void;
  isMobile?: boolean;
}

export const useMaxxStatus = () => {
  const [isMaxxEnabled, setIsMaxxEnabled] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const checkMaxx = async () => {
      try {
        const res = await apiClient.get('/integrations/sync/maxxerp/status');
        if (isMounted && res.data?.data?.enabled !== undefined) {
          setIsMaxxEnabled(Boolean(res.data.data.enabled));
        }
      } catch (err) {
        if (isMounted) setIsMaxxEnabled(false);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    checkMaxx();
    return () => {
      isMounted = false;
    };
  }, []);

  return { isMaxxEnabled, loading };
};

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
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s ease',
            }}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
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
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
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
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
              </svg>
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
export interface CreateWithMaxxMobileModalProps {
  isOpen: boolean;
  onClose: () => void;
  entityType: 'quotations' | 'orders' | 'enquiries';
  createLabel: string;
  createPath: string;
  onCreateClick?: () => void;
  organisations?: any[];
  onRefresh?: () => void;
}

export const CreateWithMaxxMobileModal: React.FC<CreateWithMaxxMobileModalProps> = ({
  isOpen,
  onClose,
  entityType,
  createLabel,
  createPath,
  onCreateClick,
  organisations,
  onRefresh,
}) => {
  const navigate = useNavigate();
  const [showMaxxModal, setShowMaxxModal] = useState(false);

  const handleCreate = () => {
    onClose();
    if (onCreateClick) {
      onCreateClick();
    } else {
      navigate(`${createPath}${window.location.search}`);
    }
  };

  const handleOpenMaxx = () => {
    onClose();
    setShowMaxxModal(true);
  };

  return (
    <>
      {isOpen && (
        <>
          <div
            onClick={onClose}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(15, 23, 42, 0.45)',
              backdropFilter: 'blur(6px)',
              zIndex: 100005,
              animation: 'fadeIn 0.2s ease',
            }}
          />
          <div
            style={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: '#ffffff',
              borderTopLeftRadius: '24px',
              borderTopRightRadius: '24px',
              padding: '1.5rem 1.25rem calc(1.5rem + env(safe-area-inset-bottom, 0px))',
              boxShadow: '0 -10px 25px rgba(0,0,0,0.15)',
              zIndex: 100006,
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              animation: 'slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Handle indicator */}
            <div
              style={{
                width: '36px',
                height: '4px',
                borderRadius: '999px',
                backgroundColor: '#cbd5e1',
                alignSelf: 'center',
                marginBottom: '0.25rem',
              }}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
                {entityType === 'quotations' ? 'Quotation Actions' : entityType === 'orders' ? 'Sales Order Actions' : 'Enquiry Actions'}
              </h3>
              <button
                type="button"
                onClick={onClose}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '1.25rem',
                  color: '#94a3b8',
                  cursor: 'pointer',
                }}
              >
                &times;
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {/* Option 1: Create */}
              <button
                type="button"
                onClick={handleCreate}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1rem',
                  borderRadius: '14px',
                  border: '1px solid #e2e8f0',
                  backgroundColor: '#ffffff',
                  cursor: 'pointer',
                  textAlign: 'left',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                  transition: 'all 0.15s ease',
                }}
              >
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(37, 99, 235, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#2563eb',
                    flexShrink: 0,
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>
                    {createLabel}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                    Create a new document manually
                  </span>
                </div>
              </button>

              {/* Option 2: Sync from Maxx */}
              <button
                type="button"
                onClick={handleOpenMaxx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1rem',
                  borderRadius: '14px',
                  border: '1px solid #c7d2fe',
                  backgroundColor: '#eef2ff',
                  cursor: 'pointer',
                  textAlign: 'left',
                  boxShadow: '0 2px 6px rgba(79, 70, 229, 0.08)',
                  transition: 'all 0.15s ease',
                }}
              >
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ffffff',
                    flexShrink: 0,
                    boxShadow: '0 3px 6px rgba(79, 70, 229, 0.25)',
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
                  </svg>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#3730a3' }}>
                    Sync from Maxx
                  </span>
                  <span style={{ fontSize: '0.78rem', color: '#6366f1' }}>
                    Fetch records and lines directly from MaxxERP
                  </span>
                </div>
              </button>
            </div>
          </div>
        </>
      )}

      {/* MaxxSyncModalDialog */}
      <MaxxSyncModalDialog
        isOpen={showMaxxModal}
        onClose={() => setShowMaxxModal(false)}
        target={entityType === 'quotations' ? 'quotations' : 'orders'}
        organisations={organisations}
        onSyncTriggered={() => {
          setShowMaxxModal(false);
          if (onRefresh) onRefresh();
        }}
      />
    </>
  );
};
