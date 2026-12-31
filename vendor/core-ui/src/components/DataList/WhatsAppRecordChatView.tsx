import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, MoreVertical } from 'lucide-react';
import type { DataListDetailConfig } from './DataListMobile.types';
import { WhatsAppRecordChatBubbles } from './WhatsAppRecordChatBubbles';
import { useShortcutAction, useShortcutScope } from '../../shortcuts';

export interface WhatsAppRecordChatViewProps {
  isOpen: boolean;
  onClose: () => void;
  detail: DataListDetailConfig | null;
  avatarText?: string;
  avatarBg?: string;
  avatarIcon?: React.ReactNode;
  contextLabel?: string;
  headerActions?: React.ReactNode;
  children?: React.ReactNode;
}

const getInitials = (title: React.ReactNode): string => {
  if (typeof title === 'string' && title.trim()) {
    const parts = title.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return title.trim().slice(0, 2).toUpperCase();
  }
  return 'RC';
};

/**
 * Full-screen WhatsApp chat-style detail view for mobile DataList records.
 */
export const WhatsAppRecordChatView: React.FC<WhatsAppRecordChatViewProps> = ({
  isOpen,
  onClose,
  detail,
  avatarText,
  avatarBg = '#DCFCE7',
  avatarIcon,
  contextLabel = 'RECORD DETAILS',
  headerActions,
  children,
}) => {
  useShortcutScope('modal:record-chat-view', isOpen);
  const [actionsMenuOpen, setActionsMenuOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) setActionsMenuOpen(false);
  }, [isOpen]);
  useShortcutAction('modal.record_chat.close', onClose, {
    scope: 'modal:record-chat-view',
    defaultShortcut: 'escape',
    label: 'Close Record Chat View',
    allowInInput: true,
    enabled: isOpen,
  });

  if (!isOpen || !detail) return null;

  const initials = avatarText || getInitials(detail.title);

  const content = (
    <div
      data-testid="whatsapp-record-chat-view"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#EFEAE2',
        backgroundImage: 'radial-gradient(rgba(17, 27, 33, 0.045) 1px, transparent 1px)',
        backgroundSize: '18px 18px',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
    >
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '8px 12px',
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
          boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)',
          flexShrink: 0,
          minHeight: '56px',
          boxSizing: 'border-box',
        }}
      >
        <button
          type="button"
          aria-label="Back"
          onClick={onClose}
          style={{
            border: 'none',
            background: 'none',
            padding: '6px',
            marginLeft: '-4px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#008069',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <ArrowLeft size={22} />
        </button>

        <div
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: avatarBg,
            color: '#008069',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '14px',
            flexShrink: 0,
            boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.06)',
          }}
        >
          {avatarIcon || initials}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
            <span
              style={{
                fontSize: '15.5px',
                fontWeight: 700,
                color: '#111B21',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {detail.title}
            </span>
            {detail.badge}
          </div>
          {detail.subtitle && (
            <div
              style={{
                fontSize: '12px',
                color: '#667781',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                marginTop: '1px',
              }}
            >
              {detail.subtitle}
            </div>
          )}
        </div>

        {(headerActions || (detail.actions && detail.actions.length > 0)) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0, position: 'relative' }}>
            {headerActions}
            {detail.actions && detail.actions.length > 0 && (
              <>
                <button
                  type="button"
                  data-testid="whatsapp-chat-more-actions"
                  aria-label="More actions"
                  onClick={() => setActionsMenuOpen((prev) => !prev)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    padding: '8px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#54656F',
                    cursor: 'pointer',
                  }}
                >
                  <MoreVertical size={20} />
                </button>

                {actionsMenuOpen && (
                  <>
                    <div
                      onClick={() => setActionsMenuOpen(false)}
                      style={{
                        position: 'fixed',
                        inset: 0,
                        zIndex: 1099,
                      }}
                    />
                    <div
                      data-testid="whatsapp-chat-actions-menu"
                      style={{
                        position: 'absolute',
                        top: '42px',
                        right: 0,
                        minWidth: '185px',
                        backgroundColor: '#FFFFFF',
                        borderRadius: '10px',
                        boxShadow: '0 6px 24px rgba(0, 0, 0, 0.16)',
                        border: '1px solid #E2E8F0',
                        padding: '4px 0',
                        zIndex: 1100,
                      }}
                    >
                      {detail.actions.map((act, aIdx) => {
                        const isDanger = act.variant === 'danger';
                        return (
                          <button
                            key={aIdx}
                            type="button"
                            data-testid={`whatsapp-chat-action-${aIdx}`}
                            onClick={() => {
                              setActionsMenuOpen(false);
                              act.onClick();
                            }}
                            style={{
                              width: '100%',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                              padding: '11px 16px',
                              border: 'none',
                              backgroundColor: 'transparent',
                              color: isDanger ? '#DC2626' : '#111B21',
                              fontSize: '14px',
                              fontWeight: 500,
                              textAlign: 'left',
                              cursor: 'pointer',
                            }}
                          >
                            {act.icon}
                            <span>{act.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        )}
      </header>

      <WhatsAppRecordChatBubbles detail={detail} contextLabel={contextLabel}>
        {children}
      </WhatsAppRecordChatBubbles>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(content, document.body);
  }
  return content;
};
