import React from 'react';
import { metaStyles } from './MetaWhatsAppPage.desktop.styles';
import {
  MetaWhatsAppCreateTemplateBodyProps,
  MetaWhatsAppCreateTemplateFormBody,
} from './MetaWhatsAppCreateTemplateFormBody';

export const MetaWhatsAppCreateTemplateModalDesktop: React.FC<MetaWhatsAppCreateTemplateBodyProps> = (props) => {
  const { onClose } = props;

  return (
    <div style={metaStyles.modalOverlay}>
      <div style={metaStyles.modalCardXl}>
        <div style={metaStyles.modalHeader}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
              ✨ Create WhatsApp Message Template
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: '#64748b' }}>
              Templates are registered directly on Meta Cloud API and reviewed for delivery approval.
            </p>
          </div>
          <button type="button" onClick={onClose} style={metaStyles.modalCloseBtn}>✕</button>
        </div>

        <MetaWhatsAppCreateTemplateFormBody {...props} />
      </div>
    </div>
  );
};
