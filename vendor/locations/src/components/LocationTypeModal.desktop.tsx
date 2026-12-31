import React from 'react';
import { LocationTypeFormFields } from './LocationTypeFormFields';
import type { LocationTypeModalProps } from './LocationTypeModal.types';

export const LocationTypeModalDesktop: React.FC<LocationTypeModalProps> = (props) => {
  if (!props.isOpen) return null;
  return (
    <>
      <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0, 0, 0, 0.35)', backdropFilter: 'blur(4px)', zIndex: 999 }} onClick={props.onClose} />
      <div style={{ position: 'fixed', top: 0, right: 0, width: '480px', maxWidth: '90vw', height: '100vh', backgroundColor: '#ffffff', boxShadow: '-4px 0 24px rgba(0, 0, 0, 0.12)', zIndex: 1000, display: 'flex', flexDirection: 'column', borderLeft: '1px solid #e2e8f0' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>{props.editItem ? 'Edit Location Type' : 'New Location Type'}</h3>
            <span style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px', display: 'block' }}>Configure role, hierarchy parent, and self-nesting rules</span>
          </div>
          <button type="button" onClick={props.onClose} style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#f1f5f9', border: 'none', cursor: 'pointer', color: '#475569', fontSize: '1.1rem', fontWeight: 'bold' }}>
            &times;
          </button>
        </div>
        <LocationTypeFormFields {...props} />
      </div>
    </>
  );
};
