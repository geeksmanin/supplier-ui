import React from 'react';
import { MetaAccountFormData } from './types';
import { inputStyle, labelStyle, metaStyles } from './MetaWhatsAppPage.desktop.styles';

interface MetaWhatsAppAccountModalProps {
  isOpen: boolean;
  formData: MetaAccountFormData;
  setFormData: React.Dispatch<React.SetStateAction<MetaAccountFormData>>;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const MetaWhatsAppAccountModal: React.FC<MetaWhatsAppAccountModalProps> = ({
  isOpen,
  formData,
  setFormData,
  onClose,
  onSubmit,
}) => {
  if (!isOpen) return null;

  return (
    <div style={metaStyles.modalOverlay}>
      <div style={metaStyles.modalCardMd}>
        <h2 style={{ margin: '0 0 1rem', fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
          Connect Meta WhatsApp Business
        </h2>
        <form onSubmit={onSubmit} style={metaStyles.modalForm}>
          <div>
            <label style={labelStyle}>Connection Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Primary Sales & Support"
              value={formData.connection_name}
              onChange={(e) => setFormData({ ...formData, connection_name: e.target.value })}
              style={inputStyle}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
            <div>
              <label style={labelStyle}>Phone Number</label>
              <input
                type="text"
                required
                placeholder="+14155552671"
                value={formData.phone_number}
                onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Phone Number ID</label>
              <input
                type="text"
                required
                placeholder="Meta Phone Number ID"
                value={formData.phone_number_id}
                onChange={(e) => setFormData({ ...formData, phone_number_id: e.target.value })}
                style={inputStyle}
              />
            </div>
          </div>
          <div>
            <label style={labelStyle}>WABA ID</label>
            <input
              type="text"
              required
              placeholder="Meta WABA ID"
              value={formData.waba_id}
              onChange={(e) => setFormData({ ...formData, waba_id: e.target.value })}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Access Token</label>
            <textarea
              required
              rows={3}
              placeholder="EAAG..."
              value={formData.access_token}
              onChange={(e) => setFormData({ ...formData, access_token: e.target.value })}
              style={{ ...inputStyle, fontFamily: 'monospace', fontSize: '0.8rem', resize: 'vertical' }}
            />
          </div>
          <div style={metaStyles.modalFooter}>
            <button type="button" onClick={onClose} style={metaStyles.cancelBtn}>Cancel</button>
            <button type="submit" style={metaStyles.primaryBtn}>Save Connection</button>
          </div>
        </form>
      </div>
    </div>
  );
};
