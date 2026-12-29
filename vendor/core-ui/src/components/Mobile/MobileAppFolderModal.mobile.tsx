import React from 'react';
import { WrongIcon } from '../../icons';
import type { MobileAppFolderModalProps } from './MobileAppFolderModal';

export const MobileAppFolderModalMobile: React.FC<MobileAppFolderModalProps> = ({
  group,
  onClose,
  onSelectApp,
  currentPath,
}) => {
  if (!group) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        backgroundColor: 'rgba(15, 23, 42, 0.45)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        padding: '0.75rem',
        paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 1rem)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '380px',
          backgroundColor: 'rgba(255, 255, 255, 0.96)',
          borderRadius: '24px',
          padding: '1.25rem 1rem',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          border: '1px solid rgba(226, 232, 240, 0.8)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.1rem',
            padding: '0 0.25rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '10px',
                backgroundColor: group.color || '#2563eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
              }}
            >
              {React.createElement(group.icon, { size: 18 })}
            </div>
            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
              {group.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'rgba(241, 245, 249, 0.9)',
              border: 'none',
              borderRadius: '50%',
              width: '34px',
              height: '34px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#64748b',
              cursor: 'pointer',
            }}
          >
            <WrongIcon size={16} />
          </button>
        </div>

        <div
          style={{
            width: '100%',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '0.9rem 0.5rem',
            justifyItems: 'center',
          }}
        >
          {group.items.map((item) => {
            const isActive = currentPath === item.path;
            const ItemIcon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectApp(item);
                  onClose();
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.45rem',
                  cursor: 'pointer',
                  padding: '0.4rem',
                  borderRadius: '16px',
                  width: '84px',
                  outline: 'none',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: '54px',
                    height: '54px',
                    borderRadius: '18px',
                    backgroundColor: isActive ? '#2563eb' : '#ffffff',
                    border: isActive ? '2px solid #2563eb' : '1px solid #e2e8f0',
                    boxShadow: isActive
                      ? '0 8px 16px -4px rgba(37, 99, 235, 0.4)'
                      : '0 4px 8px -2px rgba(0, 0, 0, 0.06)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: isActive ? '#ffffff' : (item.color || '#334155'),
                  }}
                >
                  <ItemIcon size={24} />
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '-4px',
                        right: '-4px',
                        backgroundColor: '#ef4444',
                        color: '#ffffff',
                        fontSize: '0.6rem',
                        fontWeight: 800,
                        borderRadius: '9999px',
                        padding: '1px 5px',
                        border: '2px solid #ffffff',
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: isActive ? 700 : 500,
                    color: isActive ? '#2563eb' : '#1e293b',
                    textAlign: 'center',
                    lineHeight: '1.15',
                    maxWidth: '80px',
                    wordBreak: 'break-word',
                  }}
                >
                  {item.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
