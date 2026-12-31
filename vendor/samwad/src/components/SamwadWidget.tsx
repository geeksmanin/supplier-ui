import React, { useState } from 'react';
import { MessageSquare, X, Send, Paperclip, Loader2 } from 'lucide-react';
import { useSamwadWidget } from '../hooks/useSamwadWidget';

export interface SamwadWidgetProps {
  entityType?: 'sales_order' | 'purchase_order' | 'enquiry' | 'ticket' | 'general';
  entityId?: string;
  title?: string;
  organisationId?: string;
  organisationType?: 'customer' | 'supplier';
  mode?: 'floating' | 'inline' | 'drawer';
  isOpen?: boolean;
  onClose?: () => void;
  accentColor?: string;
}

interface WidgetMessage {
  id: string;
  sender_name: string;
  sender_type: string;
  body: string;
  created_at: string;
  is_self: boolean;
}

export const SamwadWidget: React.FC<SamwadWidgetProps> = ({
  entityType = 'general',
  entityId,
  title = 'Support & Inquiries',
  organisationId,
  organisationType,
  mode = 'floating',
  isOpen: controlledIsOpen,
  onClose,
  accentColor = '#2563eb',
}) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = controlledIsOpen !== undefined ? controlledIsOpen : internalOpen;

  const [inputText, setInputText] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);

  const {
    threadId,
    messages,
    loading,
    sending,
    sendMessage,
  } = useSamwadWidget({
    isOpen: !isOpen && mode === 'floating' ? false : isOpen,
    entityType,
    entityId,
    organisationId,
    organisationType,
    title,
    mode: mode === 'floating' ? 'popup' : 'panel',
  });

  const handleSend = async () => {
    if (!inputText.trim() || !threadId || sending) return;
    const content = inputText.trim();
    setInputText('');
    await sendMessage(content);
  };

  const toggleOpen = () => {
    if (onClose && isOpen) {
      onClose();
    } else {
      setInternalOpen(!internalOpen);
    }
  };

  const contentUI = (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: '#ffffff',
        borderRadius: mode === 'inline' ? '12px' : '16px',
        overflow: 'hidden',
        boxShadow: mode === 'floating' ? '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)' : 'none',
        border: '1px solid #e2e8f0',
      }}
    >
      {/* Widget Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 16px',
          backgroundColor: accentColor,
          color: '#ffffff',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MessageSquare size={20} />
          <div>
            <div style={{ fontWeight: 600, fontSize: '14px' }}>{title}</div>
            <div style={{ fontSize: '11px', opacity: 0.85 }}>Connected to Samwad</div>
          </div>
        </div>
        {mode !== 'inline' && (
          <button
            onClick={toggleOpen}
            style={{
              background: 'none',
              border: 'none',
              color: '#ffffff',
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Messages Stream */}
      <div
        style={{
          flex: 1,
          padding: '16px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          backgroundColor: '#f8fafc',
        }}
      >
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
            <Loader2 size={24} style={{ animation: 'spin 1s linear infinite', color: accentColor }} />
          </div>
        ) : messages.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#64748b', fontSize: '13px', marginTop: '40px' }}>
            No messages yet. Send a message to start communicating with our team.
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              style={{
                alignSelf: m.is_self ? 'flex-end' : 'flex-start',
                maxWidth: '80%',
                backgroundColor: m.is_self ? accentColor : '#ffffff',
                color: m.is_self ? '#ffffff' : '#1e293b',
                padding: '8px 12px',
                borderRadius: '12px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                border: m.is_self ? 'none' : '1px solid #e2e8f0',
                fontSize: '13px',
              }}
            >
              {!m.is_self && (
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', marginBottom: '2px' }}>
                  {m.sender_name}
                </div>
              )}
              <div>{m.body}</div>
              <div
                style={{
                  fontSize: '10px',
                  opacity: 0.75,
                  textAlign: 'right',
                  marginTop: '4px',
                }}
              >
                {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input Bar */}
      <div
        style={{
          padding: '12px',
          borderTop: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          backgroundColor: '#ffffff',
        }}
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type a message..."
          style={{
            flex: 1,
            padding: '8px 12px',
            borderRadius: '20px',
            border: '1px solid #cbd5e1',
            fontSize: '13px',
            outline: 'none',
          }}
        />
        <button
          onClick={handleSend}
          disabled={!inputText.trim() || sending}
          style={{
            backgroundColor: accentColor,
            color: '#ffffff',
            border: 'none',
            borderRadius: '50%',
            width: '36px',
            height: '36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: inputText.trim() && !sending ? 'pointer' : 'default',
            opacity: inputText.trim() && !sending ? 1 : 0.5,
          }}
        >
          {sending ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Send size={16} />}
        </button>
      </div>
    </div>
  );

  if (mode === 'inline') {
    return <div style={{ height: '500px', width: '100%' }}>{contentUI}</div>;
  }

  return (
    <>
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={toggleOpen}
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            backgroundColor: accentColor,
            color: '#ffffff',
            border: 'none',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 9999,
          }}
          aria-label="Open Samwad Support"
        >
          <MessageSquare size={26} />
          {unreadCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: '-2px',
                right: '-2px',
                backgroundColor: '#ef4444',
                color: '#ffffff',
                fontSize: '11px',
                fontWeight: 700,
                borderRadius: '10px',
                padding: '2px 6px',
              }}
            >
              {unreadCount}
            </span>
          )}
        </button>
      )}

      {/* Floating / Drawer Window */}
      {isOpen && (
        <div
          style={
            mode === 'drawer'
              ? {
                  position: 'fixed',
                  top: 0,
                  right: 0,
                  bottom: 0,
                  width: '380px',
                  zIndex: 9999,
                  boxShadow: '-4px 0 16px rgba(0,0,0,0.1)',
                }
              : {
                  position: 'fixed',
                  bottom: '90px',
                  right: '24px',
                  width: '360px',
                  height: '520px',
                  zIndex: 9999,
                }
          }
        >
          {contentUI}
        </div>
      )}
    </>
  );
};
export default SamwadWidget;
