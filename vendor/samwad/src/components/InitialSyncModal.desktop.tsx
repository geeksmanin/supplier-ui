import React from 'react';
import { MessageSquare, ShieldCheck } from 'lucide-react';
import { InitialSyncModalViewProps } from './InitialSyncModal.types';

export const InitialSyncModalDesktop: React.FC<InitialSyncModalViewProps> = ({
  title,
  subtitle,
}) => (
  <div
    style={{
      position: 'fixed',
      inset: 0,
      zIndex: 99999,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(15, 23, 42, 0.65)',
      backdropFilter: 'blur(8px)',
      WebkitBackdropFilter: 'blur(8px)',
      padding: '20px',
    }}
  >
    <div
      style={{
        width: '100%',
        maxWidth: '380px',
        backgroundColor: '#FFFFFF',
        borderRadius: '20px',
        padding: '32px 24px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.25)',
        border: '1px solid rgba(226, 232, 240, 0.8)',
        boxSizing: 'border-box',
        animation: 'modalSlideUp 0.3s cubic-bezier(0.25, 0.1, 0.25, 1)',
      }}
    >
      <div
        style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          backgroundColor: '#E7FCE3',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '20px',
          position: 'relative',
        }}
      >
        <MessageSquare size={32} color="#008069" />
        <div
          style={{
            position: 'absolute',
            bottom: '-2px',
            right: '-2px',
            backgroundColor: '#FFFFFF',
            borderRadius: '50%',
            padding: '2px',
          }}
        >
          <ShieldCheck size={18} color="#008069" />
        </div>
      </div>

      <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 700, color: '#111B21', letterSpacing: '-0.3px' }}>
        {title}
      </h3>
      <p style={{ margin: '0 0 24px 0', fontSize: '13px', lineHeight: 1.5, color: '#64748B', maxWidth: '300px' }}>
        {subtitle}
      </p>

      <div style={{ width: '100%', height: '5px', backgroundColor: '#E2E8F0', borderRadius: '4px', overflow: 'hidden', position: 'relative' }}>
        <div style={{ height: '100%', backgroundColor: '#008069', borderRadius: '4px', width: '45%', position: 'absolute', animation: 'syncProgress 1.4s infinite cubic-bezier(0.22, 1, 0.36, 1)' }} />
      </div>

      <span style={{ marginTop: '14px', fontSize: '11px', fontWeight: 600, color: '#94A3B8', letterSpacing: '0.2px' }}>
        END-TO-END ENCRYPTED & LOCAL FIRST
      </span>
    </div>

    <style>{`
      @keyframes syncProgress { 0% { left: -45%; } 100% { left: 100%; } }
      @keyframes modalSlideUp { from { opacity: 0; transform: translateY(12px) scale(0.97); } to { opacity: 1; transform: translateY(0) scale(1); } }
    `}</style>
  </div>
);
