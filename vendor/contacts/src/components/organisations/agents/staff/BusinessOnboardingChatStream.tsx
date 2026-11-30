import React, { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Send,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { QuickGstOnboardingCard } from '../../cards/QuickGstOnboardingCard';
import '../../cards/ProfileAgentCards.css';

export interface BusinessOnboardingChatStreamProps {
  profileApi: any;
  onSuccess?: (newOrgId?: string) => void;
  onBack: () => void;
  isMobile?: boolean;
  isEdit?: boolean;
  initialData?: any;
}

interface StreamMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export const BusinessOnboardingChatStream: React.FC<BusinessOnboardingChatStreamProps> = ({
  profileApi,
  onSuccess,
  onBack,
  isMobile = false,
  isEdit = false,
  initialData,
}) => {
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<StreamMessage[]>([
    {
      id: 'welcome-1',
      sender: 'assistant',
      text: isEdit
        ? `👋 Welcome back! I'm your Business Concierge. Let's update the official profile, statutory credentials, and banking information for ${initialData?.trade_name || initialData?.name || 'this enterprise'}.`
        : `👋 Welcome to Business Onboarding! I'm your automated business setup assistant. I'll guide you through setting up your new enterprise profile, statutory verification, and banking credentials in seconds. Choose your registration path in the card below or type your details:`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: StreamMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: timeStr,
    };

    setMessages((prev) => [...prev, userMsg]);
    setChatInput('');

    // Conversational assistance
    const gstPattern = /[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}/i;
    const panPattern = /[A-Z]{5}[0-9]{4}[A-Z]{1}/i;
    const gstMatch = trimmed.match(gstPattern);
    const panMatch = trimmed.match(panPattern);

    let replyText = '';
    if (gstMatch) {
      replyText = `🔍 Detected GSTIN ${gstMatch[0].toUpperCase()}. You can select "I have a GST Number" in the card above and verify it for instant 1-click legal auto-fill!`;
    } else if (panMatch) {
      replyText = `🆔 Detected PAN ${panMatch[0].toUpperCase()}. You can select "I have only PAN Number" in the setup card above for quick statutory registration.`;
    } else if (trimmed.toLowerCase().includes('help') || trimmed.toLowerCase().includes('guide')) {
      replyText = `I'm here to help! For the quickest onboarding, click "I have a GST Number" in the setup card above to auto-populate company name, trade name, and registered addresses directly from the official portal.`;
    } else {
      replyText = `Noted: "${trimmed}". Please complete the required fields in the setup card above, or let me know if you need any assistance with GSTIN, PAN, or address details.`;
    }

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `asst-${Date.now()}`,
          sender: 'assistant',
          text: replyText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }, 200);
  };

  return (
    <div
      className="profile-stream-container"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 0,
        backgroundColor: '#EFEAE2',
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      {/* 1. Chat Header Bar */}
      <div
        className="profile-stream-header"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '52px',
          minHeight: '52px',
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
          padding: '0 14px',
          gap: '10px',
          zIndex: 10,
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
          <button
            type="button"
            className="profile-stream-header-back"
            onClick={onBack}
            aria-label="Back to directory"
            title="Back to directory"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              border: 'none',
              background: 'transparent',
              color: '#334155',
              cursor: 'pointer',
              transition: 'background-color 0.15s ease',
            }}
          >
            <ArrowLeft size={18} />
          </button>

          <div
            className="profile-avatar-circle"
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              backgroundColor: '#EFF6FF',
              color: '#2563EB',
              border: '1px solid #BFDBFE',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Building2 size={17} />
          </div>

          <div className="profile-stream-header-info" style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
            <div className="profile-stream-header-name" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {isEdit ? 'Edit Business Profile' : 'Onboard New Business'}
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  fontSize: '0.62rem',
                  fontWeight: 700,
                  color: '#1D4ED8',
                  backgroundColor: '#DBEAFE',
                  padding: '1px 5px',
                  borderRadius: '4px',
                  letterSpacing: '0.03em',
                  textTransform: 'uppercase',
                  flexShrink: 0,
                }}
              >
                AI
              </span>
            </div>
            <div className="profile-stream-header-sub" style={{ fontSize: '11px', color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {isEdit ? 'Enterprise Concierge • Active' : 'Instant KYC & Statutory Concierge • Online'}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '11px',
              fontWeight: 600,
              color: '#059669',
              backgroundColor: '#ECFDF5',
              border: '1px solid #A7F3D0',
              padding: '2px 8px',
              borderRadius: '12px',
            }}
          >
            <Sparkles size={11} /> 1-Click KYC
          </span>
        </div>
      </div>

      {/* 2. Conversational Stream Scroll Feed */}
      <div
        className="profile-stream-scroll"
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: isMobile ? '10px 12px' : '14px 20px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          gap: '10px',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ textAlign: 'center', margin: '2px 0 6px 0' }}>
          <span
            style={{
              display: 'inline-block',
              fontSize: '11px',
              fontWeight: 600,
              padding: '2px 9px',
              borderRadius: '10px',
              backgroundColor: 'rgba(0, 0, 0, 0.05)',
              color: '#64748B',
            }}
          >
            Today
          </span>
        </div>

        {/* Message Bubbles */}
        {messages.map((m) => {
          const isUser = m.sender === 'user';
          return (
            <div
              key={m.id}
              style={{
                display: 'flex',
                justifyContent: isUser ? 'flex-end' : 'flex-start',
                margin: '2px 0',
              }}
            >
              <div
                style={{
                  maxWidth: isMobile ? '92%' : '80%',
                  padding: '9px 13px',
                  borderRadius: isUser ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                  backgroundColor: isUser ? '#DCF8C6' : '#FFFFFF',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
                  fontSize: '13px',
                  color: '#0F172A',
                  lineHeight: 1.45,
                }}
              >
                <div>{m.text}</div>
                <div style={{ fontSize: '10px', color: '#94A3B8', textAlign: 'right', marginTop: '4px' }}>
                  {m.timestamp}
                </div>
              </div>
            </div>
          );
        })}

        {/* Embedded Interactive Setup Card Bubble */}
        <div
          style={{
            margin: '4px 0 10px 0',
            width: '100%',
            maxWidth: '920px',
            alignSelf: 'center',
          }}
        >
          <QuickGstOnboardingCard
            profileApi={profileApi}
            onSuccess={onSuccess}
            onDismiss={onBack}
            isEdit={isEdit}
            initialData={initialData}
          />
        </div>
      </div>

      {/* 3. Bottom Chat Composer Tier */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderTop: '1px solid #E2E8F0',
          padding: '6px 12px 10px 12px',
        }}
      >
        <form onSubmit={handleSendMessage} className="profile-chat-input-tier" style={{ margin: 0, padding: 0 }}>
          <input
            type="text"
            className="profile-chat-input-box"
            placeholder="Ask onboarding assistant, type GSTIN or business name..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
          />
          <button
            type="submit"
            disabled={!chatInput.trim()}
            className="profile-chat-send-btn"
            title="Send Message"
            aria-label="Send Message"
          >
            <Send size={15} />
          </button>
        </form>
      </div>
    </div>
  );
};
