import React from 'react';
import { META_BLUE, WHATSAPP_GREEN } from './types';
import { MetaWhatsAppTestPayload } from '../../hooks/useMetaWhatsAppMobile';
import { metaWaMobileStyles } from './MetaWhatsAppPage.mobile.styles';

interface MetaWhatsAppTestSheetProps {
  isOpen: boolean;
  onClose: () => void;
  testPayload: MetaWhatsAppTestPayload;
  setTestPayload: (p: MetaWhatsAppTestPayload) => void;
  sendLoading: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export const MetaWhatsAppTestSheet: React.FC<MetaWhatsAppTestSheetProps> = ({
  isOpen,
  onClose,
  testPayload,
  setTestPayload,
  sendLoading,
  onSubmit,
}) => {
  if (!isOpen) return null;

  return (
    <div style={metaWaMobileStyles.modalOverlay}>
      <div style={metaWaMobileStyles.modalSheet}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>🚀 Test Send WhatsApp</h3>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', fontWeight: 800, fontSize: '1.1rem' }}>
            ✕
          </button>
        </div>

        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div>
            <label style={metaWaMobileStyles.label}>Recipient Phone Number</label>
            <input
              type="text"
              required
              placeholder="+14155552671"
              value={testPayload.recipient_phone}
              onChange={(e) => setTestPayload({ ...testPayload, recipient_phone: e.target.value })}
              style={metaWaMobileStyles.input}
            />
          </div>

          <div>
            <label style={metaWaMobileStyles.label}>Dispatch Type</label>
            <div style={{ display: 'flex', gap: '0.4rem', marginTop: '4px' }}>
              {(['TEMPLATE', 'SESSION_TEXT', 'SESSION_MEDIA'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTestPayload({ ...testPayload, message_type: t })}
                  style={{
                    flex: 1,
                    padding: '0.45rem',
                    borderRadius: '8px',
                    border: '1px solid var(--color-border, #cbd5e1)',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    backgroundColor: testPayload.message_type === t ? META_BLUE : 'var(--color-bg-subtle, #f8fafc)',
                    color: testPayload.message_type === t ? 'var(--color-on-primary, #ffffff)' : 'var(--color-text-secondary, #475569)',
                  }}
                >
                  {t === 'TEMPLATE' ? 'Template' : t === 'SESSION_TEXT' ? 'Text' : 'Media'}
                </button>
              ))}
            </div>
          </div>

          {testPayload.message_type === 'TEMPLATE' && (
            <>
              <div>
                <label style={metaWaMobileStyles.label}>Template Name</label>
                <input
                  type="text"
                  required
                  placeholder="hello_world"
                  value={testPayload.template_name}
                  onChange={(e) => setTestPayload({ ...testPayload, template_name: e.target.value })}
                  style={metaWaMobileStyles.input}
                />
              </div>
              <div>
                <label style={metaWaMobileStyles.label}>Body Variables (Comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. John, 1002"
                  value={testPayload.template_params}
                  onChange={(e) => setTestPayload({ ...testPayload, template_params: e.target.value })}
                  style={metaWaMobileStyles.input}
                />
              </div>
              <div>
                <label style={metaWaMobileStyles.label}>Dynamic URL Button Parameter (Required if template has dynamic URL)</label>
                <input
                  type="text"
                  placeholder="e.g. 12345 or order-id-slug"
                  value={testPayload.dynamic_url_param}
                  onChange={(e) => setTestPayload({ ...testPayload, dynamic_url_param: e.target.value })}
                  style={metaWaMobileStyles.input}
                />
              </div>
            </>
          )}

          {testPayload.message_type === 'SESSION_TEXT' && (
            <div>
              <label style={metaWaMobileStyles.label}>Text Message</label>
              <textarea
                rows={2}
                required
                placeholder="Hello from ERP..."
                value={testPayload.text_content}
                onChange={(e) => setTestPayload({ ...testPayload, text_content: e.target.value })}
                style={metaWaMobileStyles.input}
              />
            </div>
          )}

          {testPayload.message_type === 'SESSION_MEDIA' && (
            <div>
              <label style={metaWaMobileStyles.label}>Media PDF/Image URL</label>
              <input
                type="text"
                required
                placeholder="https://example.com/invoice.pdf"
                value={testPayload.media_url}
                onChange={(e) => setTestPayload({ ...testPayload, media_url: e.target.value })}
                style={metaWaMobileStyles.input}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={sendLoading}
            style={{
              width: '100%',
              marginTop: '1rem',
              backgroundColor: WHATSAPP_GREEN,
              color: 'var(--color-on-primary, #ffffff)',
              border: 'none',
              borderRadius: '10px',
              padding: '0.75rem',
              fontWeight: 800,
            }}
          >
            {sendLoading ? 'Sending...' : 'Send Message Now'}
          </button>
        </form>
      </div>
    </div>
  );
};
