import React from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { AgentAvatar } from './AgentAvatar';
import { VerifiedBlueTick } from './VerifiedBlueTick';

export interface AgentInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  name: string;
  subtitle?: string;
  description?: string;
  avatarIcon?: React.ReactNode;
  avatarBg?: string;
  isVerified?: boolean;
}

export const AgentInfoModal: React.FC<AgentInfoModalProps> = ({
  isOpen, onClose, name, subtitle, description, avatarIcon, avatarBg = '#e2e8f0', isVerified = false,
}) => {
  if (!isOpen) return null;
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 10020, backgroundColor: '#f0f2f5', display: 'flex', flexDirection: 'column', overflow: 'hidden', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
      <header style={{ display: 'flex', alignItems: 'center', gap: '14px', backgroundColor: '#008069', color: '#ffffff', paddingTop: 'calc(10px + env(safe-area-inset-top, 0px))', paddingBottom: '12px', paddingLeft: '14px', paddingRight: '14px', flexShrink: 0, boxShadow: '0 1px 3px rgba(0,0,0,0.12)' }}>
        <button type="button" onClick={onClose} aria-label="Back" style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '4px', borderRadius: '50%' }}>
          <ArrowLeft size={22} />
        </button>
        <span style={{ fontSize: '17px', fontWeight: 600 }}>Agent info</span>
      </header>
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', paddingBottom: '24px' }}>
        <div style={{ backgroundColor: '#ffffff', padding: '24px 20px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '8px', boxShadow: '0 1px 2px rgba(0,0,0,0.04)' }}>
          <AgentAvatar size={88} icon={avatarIcon} bg={avatarBg} isVerified={isVerified} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
            <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#111b21' }}>{name}</h2>
            {isVerified && <VerifiedBlueTick size={18} />}
          </div>
          {subtitle && <div style={{ fontSize: '13.5px', color: '#667781' }}>{subtitle}</div>}
          {isVerified && (
            <div style={{ marginTop: '4px', display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '4px 10px', borderRadius: '14px', backgroundColor: '#e7f8f0', color: '#008069', fontSize: '12px', fontWeight: 600 }}>
              <ShieldCheck size={14} />
              <span>Official Verified Agent</span>
            </div>
          )}
        </div>
        {description && (
          <div style={{ backgroundColor: '#ffffff', padding: '14px 18px', boxShadow: '0 1px 2px rgba(0,0,0,0.04)' }}>
            <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#008069', marginBottom: '6px' }}>About</div>
            <p style={{ margin: 0, fontSize: '14.5px', lineHeight: 1.5, color: '#111b21' }}>{description}</p>
          </div>
        )}
      </div>
    </div>
  );
};
