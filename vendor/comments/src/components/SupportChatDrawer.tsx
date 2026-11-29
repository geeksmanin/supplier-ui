import React, { useState, useEffect } from 'react';
import { X, Headphones } from 'lucide-react';

export interface SupportChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  headerIcon?: React.ReactNode;
  headerExtra?: React.ReactNode;
  children: React.ReactNode;
}

export const SupportChatDrawer: React.FC<SupportChatDrawerProps> = ({
  isOpen,
  onClose,
  title = 'Support Team',
  subtitle = 'Online · Customer Care',
  headerIcon,
  headerExtra,
  children,
}) => {
  const [drawerHeight, setDrawerHeight] = useState<number>(() => {
    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    return vv ? Math.round(vv.height * 0.92) : (typeof window !== 'undefined' ? Math.round(window.innerHeight * 0.92) : 600);
  });
  const [bottomOffset, setBottomOffset] = useState<number>(0);

  // Dynamically listen to visualViewport resize and scroll to adapt when virtual keyboard opens
  // Always registered (not gated on isOpen) so children stay mounted and the handler doesn't
  // reset drawerHeight to a stale value the next time the drawer opens.
  useEffect(() => {
    const updateViewport = () => {
      const vv = window.visualViewport;
      if (vv) {
        const keyboardHeight = Math.max(0, window.innerHeight - (vv.offsetTop + vv.height));
        setBottomOffset(keyboardHeight);
        setDrawerHeight(Math.min(vv.height, window.innerHeight * 0.92));
      } else {
        setBottomOffset(0);
        setDrawerHeight(window.innerHeight * 0.92);
      }
    };

    updateViewport();

    const vv = window.visualViewport;
    if (vv) {
      vv.addEventListener('resize', updateViewport);
      vv.addEventListener('scroll', updateViewport);
    }
    window.addEventListener('resize', updateViewport);

    return () => {
      if (vv) {
        vv.removeEventListener('resize', updateViewport);
        vv.removeEventListener('scroll', updateViewport);
      }
      window.removeEventListener('resize', updateViewport);
    };
  }, []); // ← no [isOpen] dependency — always active so children never unmount

  // NOTE: We intentionally do NOT return null when !isOpen.
  // Returning null would unmount SupportChatView + ChatPanelMobile on every close,
  // destroying the WebSocket connection, token, message list, and draft text.
  // Instead we hide the drawer with CSS (visibility + pointer-events) so React keeps
  // the entire subtree alive between open/close cycles.

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100000,
        pointerEvents: isOpen ? 'auto' : 'none',
        // Keep in DOM but invisible when closed
        visibility: isOpen ? 'visible' : 'hidden',
      }}
    >
      {/* Backdrop Overlay */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.55)',
          backdropFilter: 'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
          zIndex: 100001,
          opacity: isOpen ? 1 : 0,
          transition: 'opacity 0.22s ease-out',
          pointerEvents: isOpen ? 'auto' : 'none',
        }}
      />

      {/* Bottom Drawer Container */}
      <div
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: `${bottomOffset}px`,
          height: `${drawerHeight}px`,
          maxHeight: '94vh',
          backgroundColor: '#ffffff',
          borderRadius: '24px 24px 0 0',
          boxShadow: '0 -10px 40px rgba(0, 0, 0, 0.25)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 100002,
          overflow: 'hidden',
          // Slide in/out with CSS transform instead of mount/unmount
          transform: isOpen ? 'translateY(0)' : 'translateY(100%)',
          transition: 'transform 0.28s cubic-bezier(0.32, 0.72, 0, 1), bottom 0.15s ease-out, height 0.15s ease-out',
        }}
      >
        {/* Drag Handle Bar */}
        <div
          style={{
            width: '100%',
            paddingTop: '8px',
            paddingBottom: '4px',
            display: 'flex',
            justifyContent: 'center',
            cursor: 'grab',
            backgroundColor: '#ffffff',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: '38px',
              height: '4px',
              borderRadius: '2px',
              backgroundColor: '#cbd5e1',
            }}
          />
        </div>

        {/* Header Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.6rem 1rem 0.75rem 1rem',
            borderBottom: '1px solid #f1f5f9',
            backgroundColor: '#ffffff',
            flexShrink: 0,
          }}
        >
          {/* Left Identity with pulsing green online pill */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {headerIcon ? (
              headerIcon
            ) : (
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
                <span
                  style={{
                    position: 'absolute',
                    bottom: '-2px',
                    right: '-2px',
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    backgroundColor: '#10b981',
                    border: '2px solid #ffffff',
                  }}
                />
              </div>
            )}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <h3
                  style={{
                    margin: 0,
                    fontSize: '0.98rem',
                    fontWeight: 800,
                    color: '#0f172a',
                    letterSpacing: '-0.01em',
                  }}
                >
                  {title}
                </h3>
              </div>
              {subtitle && (
                <div
                  style={{
                    fontSize: '0.72rem',
                    color: '#64748b',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    marginTop: '1px',
                  }}
                >
                  <span
                    style={{
                      display: 'inline-block',
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      backgroundColor: '#10b981',
                    }}
                  />
                  {subtitle}
                </div>
              )}
            </div>
          </div>

          {/* Right Action / Close */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {headerExtra}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close support chat"
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                border: '1px solid #e2e8f0',
                backgroundColor: '#f8fafc',
                color: '#64748b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                padding: 0,
                transition: 'background 0.2s, color 0.2s',
              }}
            >
              <X size={18} strokeWidth={2.2} />
            </button>
          </div>
        </div>

        {/* Chat Body Container */}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            backgroundColor: '#efeae2',
            position: 'relative',
          }}
        >
          {children}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};
