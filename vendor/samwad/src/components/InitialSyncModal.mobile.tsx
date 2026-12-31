import React from 'react';
import { MessageSquare, ShieldCheck } from 'lucide-react';
import { InitialSyncModalViewProps } from './InitialSyncModal.types';

export const InitialSyncModalMobile: React.FC<InitialSyncModalViewProps> = ({
  title,
  subtitle,
}) => (
  <div
    style={{
      position: 'fixed',
      inset: 0,
      zIndex: 99999,
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'center',
      backgroundColor: 'rgba(15, 23, 42, 0.65)',
      backdropFilter: 'blur(8px)',
      WebkitBackdropFilter: 'blur(8px)',
    }}
  >
    <div
      style={{
        width: '100%',
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: '20px',
        borderTopRightRadius: '20px',
        padding: '28px 20px 32px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        boxShadow: '0 -12px 32px rgba(0, 0, 0, 0.2)',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          backgroundColor: '#E7FCE3',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '16px',
          position: 'relative',
        }}
      >
        <MessageSquare size={28} color="#008069" />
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
          <ShieldCheck size={16} color="#008069" />
        </div>
      </div>

      <h3 style={{ margin: '0 0 6px 0', fontSize: '17px', fontWeight: 700, color: '#111B21' }}>
        {title}
      </h3>
      <p style={{ margin: '0 0 20px 0', fontSize: '13px', lineHeight: 1.5, color: '#64748B', maxWidth: '300px' }}>
        {subtitle}
      </p>

      <div style={{ width: '100%', height: '5px', backgroundColor: '#E2E8F0', borderRadius: '4px', overflow: 'hidden', position: 'relative' }}>
        <div style={{ height: '100%', backgroundColor: '#008069', borderRadius: '4px', width: '45%', position: 'absolute', animation: 'syncProgress 1.4s infinite cubic-bezier(0.22, 1, 0.36, 1)' }} />
      </div>

      <span style={{ marginTop: '12px', fontSize: '11px', fontWeight: 600, color: '#94A3B8', letterSpacing: '0.2px' }}>
        END-TO-END ENCRYPTED & LOCAL FIRST
      </span>
    </div>

    <style>{`@keyframes syncProgress { 0% { left: -45%; } 100% { left: 100%; } }`}</style>
  </div>
);
