import React from 'react';
import {
  Button,
  RefreshIcon,
  DeleteIcon,
  MessageIcon,
  SearchIcon,
  SendIcon,
  XCircleIcon,
} from '@geeksman/core-ui';
import { WhatsAppConnectionInfo } from './WhatsAppIntegrationPage.desktop';
import { WhatsAppMessageLogPanel } from './WhatsAppMessageLogPanel';

export interface WhatsAppDetailModalBodyProps {
  connection: WhatsAppConnectionInfo;
  isConnected: boolean;
  fromPhone: string;
  toPhone: string;
  setToPhone: (v: string) => void;
  text: string;
  setText: (v: string) => void;
  mediaType: 'text' | 'image' | 'pdf';
  setMediaType: (t: 'text' | 'image' | 'pdf') => void;
  mediaName: string;
  caption: string;
  setCaption: (v: string) => void;
  sending: boolean;
  checking: boolean;
  checkResult: { checked: boolean; exists?: boolean } | null;
  lastResult: string | null;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onCheckNumber: () => void;
  onSend: () => void;
  onClose: () => void;
  onRefresh: () => void;
  onDisconnect: (id: string) => Promise<void>;
  onReconnect: (id: string) => Promise<void>;
  onDelete: (id: string) => void;
}

export const WhatsAppDetailModalBody: React.FC<WhatsAppDetailModalBodyProps> = ({
  connection,
  isConnected,
  fromPhone,
  toPhone,
  setToPhone,
  text,
  setText,
  mediaType,
  setMediaType,
  mediaName,
  caption,
  setCaption,
  sending,
  checking,
  checkResult,
  lastResult,
  onFileChange,
  onCheckNumber,
  onSend,
  onClose,
  onRefresh,
  onDisconnect,
  onReconnect,
  onDelete,
}) => (
  <div style={{ padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'var(--color-bg-subtle, #f8fafc)',
        padding: '12px 16px',
        borderRadius: '10px',
        border: '1px solid var(--color-border, #e2e8f0)',
        flexWrap: 'wrap',
        gap: '8px',
      }}
    >
      <span style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary, #475569)', fontWeight: 600 }}>
        Device Session Actions:
      </span>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {!isConnected ? (
          <Button
            variant="secondary"
            style={{ padding: '0.35rem 0.85rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            onClick={() => {
              void onReconnect(connection.connection_id).then(onRefresh);
            }}
          >
            <RefreshIcon size={14} strokeWidth={2.2} />
            Reconnect Device
          </Button>
        ) : (
          <Button
            variant="secondary"
            style={{
              padding: '0.35rem 0.85rem',
              fontSize: '0.8rem',
              color: 'var(--color-danger, #b91c1c)',
              borderColor: 'var(--color-danger-border, #fecaca)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
            onClick={() => {
              void onDisconnect(connection.connection_id).then(onRefresh);
            }}
          >
            <XCircleIcon size={14} strokeWidth={2.2} />
            Disconnect &amp; Unlink
          </Button>
        )}
        <Button
          variant="danger"
          style={{ padding: '0.35rem 0.85rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          onClick={() => {
            onClose();
            onDelete(connection.connection_id);
          }}
        >
          <DeleteIcon size={14} strokeWidth={2.2} />
          Delete
        </Button>
      </div>
    </div>

    <div
      style={{
        backgroundColor: 'var(--color-surface, #ffffff)',
        borderRadius: '12px',
        border: '1px solid var(--color-border, #e2e8f0)',
        padding: '18px',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
      }}
    >
      <div style={{ borderBottom: '1px solid var(--color-bg-subtle, #f1f5f9)', paddingBottom: '10px' }}>
        <h3 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--color-text-primary, #0f172a)', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MessageIcon size={16} color="var(--color-primary, #2563eb)" />
          Send Live WhatsApp Message from +{fromPhone}
        </h3>
        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted, #64748b)' }}>
          Test outbound messaging directly from this active connection
        </span>
      </div>

      <div>
        <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-secondary, #334155)', display: 'block', marginBottom: '4px' }}>
          Recipient Phone Number (with Country Code)
        </label>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            placeholder="e.g. 919053204903"
            value={toPhone}
            onChange={(e) => setToPhone(e.target.value)}
            style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--color-border, #cbd5e1)', fontSize: '0.85rem' }}
          />
          <Button variant="secondary" onClick={onCheckNumber} disabled={checking} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <SearchIcon size={14} strokeWidth={2.2} />
            {checking ? 'Checking...' : 'Check Registered'}
          </Button>
        </div>
        {checkResult && (
          <span
            style={{
              fontSize: '0.75rem',
              color: checkResult.exists ? 'var(--color-success, #15803d)' : 'var(--color-danger, #b91c1c)',
              marginTop: '4px',
              display: 'block',
              fontWeight: 600,
            }}
          >
            {checkResult.exists ? '✓ Number exists on WhatsApp' : '✕ Not registered on WhatsApp'}
          </span>
        )}
      </div>

      <div>
        <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-secondary, #334155)', display: 'block', marginBottom: '4px' }}>
          Message Format
        </label>
        <div style={{ display: 'flex', gap: '8px' }}>
          {(['text', 'image', 'pdf'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setMediaType(type)}
              style={{
                padding: '5px 14px',
                borderRadius: '6px',
                border: '1px solid',
                borderColor: mediaType === type ? 'var(--color-primary, #2563eb)' : 'var(--color-border, #cbd5e1)',
                backgroundColor: mediaType === type ? 'var(--color-primary-bg, #eff6ff)' : 'var(--color-surface, #ffffff)',
                color: mediaType === type ? 'var(--color-primary, #1d4ed8)' : 'var(--color-text-secondary, #475569)',
                fontWeight: 600,
                fontSize: '0.78rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              {type.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {mediaType === 'text' ? (
        <div>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-secondary, #334155)', display: 'block', marginBottom: '4px' }}>
            Message Content
          </label>
          <textarea
            rows={3}
            placeholder="Type your WhatsApp message..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px',
              borderRadius: '8px',
              border: '1px solid var(--color-border, #cbd5e1)',
              fontSize: '0.85rem',
              fontFamily: 'inherit',
            }}
          />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-secondary, #334155)' }}>
            Upload {mediaType === 'image' ? 'Image' : 'PDF Document'}
          </label>
          <input
            type="file"
            accept={mediaType === 'image' ? 'image/*' : 'application/pdf'}
            onChange={onFileChange}
            style={{ fontSize: '0.8rem' }}
          />
          {mediaName && <span style={{ fontSize: '0.75rem', color: 'var(--color-success, #15803d)' }}>Selected: {mediaName}</span>}
          <input
            type="text"
            placeholder="Optional caption..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--color-border, #cbd5e1)', fontSize: '0.85rem' }}
          />
        </div>
      )}

      {lastResult && (
        <div
          style={{
            padding: '10px 14px',
            borderRadius: '8px',
            fontSize: '0.8rem',
            backgroundColor: lastResult.includes('dispatched') ? 'var(--color-success-bg, #f0fdf4)' : 'var(--color-danger-bg, #fef2f2)',
            border: `1px solid ${lastResult.includes('dispatched') ? 'var(--color-success-border, #bbf7d0)' : 'var(--color-danger-border, #fecaca)'}`,
            color: lastResult.includes('dispatched') ? 'var(--color-success, #166534)' : 'var(--color-danger, #991b1b)',
            fontWeight: 600,
          }}
        >
          {lastResult}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
        <Button variant="primary" onClick={onSend} disabled={sending || !isConnected} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <SendIcon size={14} strokeWidth={2.2} />
          {sending ? 'Sending...' : 'Send WhatsApp Message'}
        </Button>
      </div>
    </div>

    <WhatsAppMessageLogPanel connectionId={connection.connection_id} />
  </div>
);
