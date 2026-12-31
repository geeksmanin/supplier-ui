import React from 'react';
import { LocationTypeFormFields } from './LocationTypeFormFields';
import type { LocationTypeModalProps } from './LocationTypeModal.types';

export const LocationTypeModalMobile: React.FC<LocationTypeModalProps> = (props) => {
  if (!props.isOpen) return null;
  return (
    <>
      <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0, 0, 0, 0.45)', zIndex: 999 }} onClick={props.onClose} />
      <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, maxHeight: '90vh', backgroundColor: '#ffffff', borderTopLeftRadius: '16px', borderTopRightRadius: '16px', boxShadow: '0 -8px 30px rgba(0, 0, 0, 0.16)', zIndex: 1000, display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>{props.editItem ? 'Edit Location Type' : 'New Location Type'}</h3>
          <button type="button" onClick={props.onClose} style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#f1f5f9', border: 'none', cursor: 'pointer', color: '#475569', fontSize: '1.1rem', fontWeight: 'bold' }}>
            &times;
          </button>
        </div>
        <LocationTypeFormFields {...props} />
      </div>
    </>
  );
};
