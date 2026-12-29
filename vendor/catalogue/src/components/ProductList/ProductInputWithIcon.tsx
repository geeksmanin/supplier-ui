import React from 'react';

export const InputWithIcon: React.FC<{
  icon: React.ReactNode;
  label: string;
  required?: boolean;
  isTextarea?: boolean;
  children: React.ReactNode;
}> = ({ icon, label, required, isTextarea, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', width: '100%', textAlign: 'left' }}>
    <label style={{ fontSize: '0.9rem', fontWeight: 600, color: '#374151' }}>
      {label} {required && <span style={{ color: '#ef4444' }}>*</span>}
    </label>
    <div style={{ position: 'relative', width: '100%' }}>
      <div style={{
        position: 'absolute',
        left: '8px',
        top: isTextarea ? '16px' : '50%',
        transform: isTextarea ? 'none' : 'translateY(-50%)',
        width: '34px',
        height: '34px',
        borderRadius: '8px',
        backgroundColor: '#eff6ff',
        color: '#2563eb',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 5,
        pointerEvents: 'none',
      }}>
        {icon}
      </div>
      {children}
    </div>
  </div>
);
