import React from 'react';
import { metaStyles } from './MetaWhatsAppPage.desktop.styles';
import {
  MetaWhatsAppTestFormBodyProps,
  MetaWhatsAppTestFormBody,
} from './MetaWhatsAppTestFormBody';

export const MetaWhatsAppTestModalDesktop: React.FC<MetaWhatsAppTestFormBodyProps> = (props) => {
  const { onClose } = props;

  return (
    <div style={metaStyles.modalOverlay}>
      <div style={metaStyles.modalCardLg}>
        <div style={metaStyles.modalHeader}>
          <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
            🚀 Send Test WhatsApp Message
          </h2>
          <button type="button" onClick={onClose} style={metaStyles.modalCloseBtn}>✕</button>
        </div>

        <MetaWhatsAppTestFormBody {...props} />
      </div>
    </div>
  );
};
