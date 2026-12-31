import React from 'react';
import { Check, Forward, Search, Users, MessageSquare, X } from 'lucide-react';
import { ForwardMessageModalProps } from './ForwardMessageModal.types';

export const ForwardMessageModalDesktop: React.FC<ForwardMessageModalProps> = ({
  message,
  channels,
  loading,
  submitting,
  searchQuery,
  selectedIds,
  onSearchChange,
  onToggleChannel,
  onConfirm,
  onClose,
}) => {
  if (!message) return null;

  const previewText = message.content?.trim()
    ? message.content.trim().slice(0, 100)
    : message.mediaUrl
      ? 'Media attachment'
      : 'Message';

  return (
    <div
      data-testid="forward-message-modal"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        backgroundColor: 'rgba(15, 23, 42, 0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '440px',
          maxHeight: '78vh',
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 16px',
            borderBottom: '1px solid #e2e8f0',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, fontSize: '15px', color: '#0f172a' }}>
            <Forward size={18} color="#008069" />
            <span>Forward message to...</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close forward modal"
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#64748b', display: 'inline-flex', alignItems: 'center' }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '10px 16px', backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '2px' }}>Message preview</div>
          <div style={{ fontSize: '13px', color: '#1e293b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {previewText}
          </div>
        </div>

        <div style={{ padding: '10px 16px', borderBottom: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#f1f5f9', borderRadius: '8px', padding: '7px 10px' }}>
            <Search size={15} color="#64748b" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search groups or chats..."
              data-testid="forward-search-input"
              style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '13.5px', color: '#0f172a' }}
            />
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '6px 0' }}>
          {loading ? (
            <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[1, 2, 3, 4].map((n) => (
                <div key={n} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#e2e8f0' }} />
                  <div style={{ flex: 1, height: '14px', borderRadius: '6px', backgroundColor: '#e2e8f0' }} />
                </div>
              ))}
            </div>
          ) : channels.length === 0 ? (
            <div style={{ padding: '24px', textAlign: 'center', color: '#64748b', fontSize: '13.5px' }}>No chats found</div>
          ) : (
            channels.map((ch) => {
              const isSelected = selectedIds.includes(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  data-testid={`forward-channel-${ch.id}`}
                  onClick={() => onToggleChannel(ch.id)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 16px',
                    border: 'none',
                    backgroundColor: isSelected ? '#ecfdf5' : 'transparent',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: ch.isGroup ? '#dcfce7' : '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: ch.isGroup ? '#15803d' : '#0369a1' }}>
                    {ch.isGroup ? <Users size={18} /> : <MessageSquare size={18} />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '14px', fontWeight: 500, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ch.title}</div>
                    {ch.subtitle && <div style={{ fontSize: '12px', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ch.subtitle}</div>}
                  </div>
                  <div style={{ width: '20px', height: '20px', borderRadius: '50%', border: isSelected ? 'none' : '1.5px solid #cbd5e1', backgroundColor: isSelected ? '#008069' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {isSelected && <Check size={13} color="#ffffff" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div style={{ padding: '12px 16px', borderTop: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px', backgroundColor: '#ffffff' }}>
          <button type="button" onClick={onClose} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', color: '#334155', fontSize: '13.5px', fontWeight: 500, cursor: 'pointer' }}>
            Cancel
          </button>
          <button
            type="button"
            data-testid="forward-confirm-btn"
            disabled={selectedIds.length === 0 || submitting}
            onClick={onConfirm}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: selectedIds.length === 0 || submitting ? '#94a3b8' : '#008069',
              color: '#ffffff',
              fontSize: '13.5px',
              fontWeight: 600,
              cursor: selectedIds.length === 0 || submitting ? 'not-allowed' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Forward size={15} />
            <span>{submitting ? 'Forwarding...' : `Forward${selectedIds.length > 0 ? ` (${selectedIds.length})` : ''}`}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
