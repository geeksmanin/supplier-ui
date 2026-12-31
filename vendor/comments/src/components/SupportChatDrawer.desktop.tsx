import React from 'react';
import { X, Headphones } from 'lucide-react';
import type { SupportChatDrawerProps } from './SupportChatDrawer';

export const SupportChatDrawerDesktop: React.FC<SupportChatDrawerProps> = ({
  isOpen,
  onClose,
  title = 'Support Team',
  subtitle = 'Online · Customer Care',
  headerIcon,
  headerExtra,
  children,
}) => {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100000,
        pointerEvents: isOpen ? 'auto' : 'none',
        visibility: isOpen ? 'visible' : 'hidden',
      }}
    >
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.45)',
          backdropFilter: 'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
          zIndex: 100001,
          opacity: isOpen ? 1 : 0,
          transition: 'opacity 0.22s cubic-bezier(0.32, 0.72, 0, 1)',
          pointerEvents: isOpen ? 'auto' : 'none',
        }}
      />

      <div
        style={{
          position: 'fixed',
          right: '24px',
          bottom: '24px',
          width: '440px',
          height: '640px',
          maxHeight: 'calc(100vh - 48px)',
          backgroundColor: '#ffffff',
          borderRadius: '20px',
          boxShadow: '0 24px 48px rgba(0, 0, 0, 0.22)',
          border: '1px solid #e2e8f0',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 100002,
          overflow: 'hidden',
          transform: isOpen ? 'translateY(0) scale(1)' : 'translateY(24px) scale(0.96)',
          opacity: isOpen ? 1 : 0,
          transition: 'transform 0.28s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.22s cubic-bezier(0.32, 0.72, 0, 1)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.85rem 1.15rem',
            borderBottom: '1px solid #f1f5f9',
            backgroundColor: '#ffffff',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {headerIcon ? headerIcon : (
              <div
                style={{
                  position: 'relative',
                  width: '38px',
                  height: '38px',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, var(--primary, #1e40af), #3b82f6)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
                }}
              >
                <Headphones size={20} strokeWidth={2.2} />
                <span style={{ position: 'absolute', bottom: '-2px', right: '-2px', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#10b981', border: '2px solid #ffffff' }} />
              </div>
            )}
            <div>
              <h3 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.01em' }}>{title}</h3>
              {subtitle && (
                <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginTop: '1px' }}>
                  <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                  {subtitle}
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {headerExtra}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close support chat"
              style={{
                width: '34px', height: '34px', borderRadius: '50%', border: '1px solid #e2e8f0',
                backgroundColor: '#f8fafc', color: '#64748b', display: 'flex', alignItems: 'center',
                justifyContent: 'center', cursor: 'pointer', padding: 0,
              }}
            >
              <X size={18} strokeWidth={2.2} />
            </button>
          </div>
        </div>

        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden', backgroundColor: '#efeae2', position: 'relative' }}>
          {children}
        </div>
      </div>
    </div>
  );
};
