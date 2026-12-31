import React from 'react';
import { Select } from '@geeksman/core-ui';
import { META_BLUE, WhatsAppAccount, NewMetaTemplateForm } from './types';
import { inputStyle, labelStyle, metaStyles } from './MetaWhatsAppPage.desktop.styles';
import { renderBodyWithHighlights } from './templateUtils';

export interface MetaWhatsAppCreateTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  accounts: WhatsAppAccount[];
  newTemplate: NewMetaTemplateForm;
  setNewTemplate: React.Dispatch<React.SetStateAction<NewMetaTemplateForm>>;
  createTemplateLoading: boolean;
  sampleUploading: boolean;
  handleUploadSample: (file: File) => void;
}

export type MetaWhatsAppCreateTemplateBodyProps = Omit<MetaWhatsAppCreateTemplateModalProps, 'isOpen'>;

export const MetaWhatsAppCreateTemplateFormBody: React.FC<MetaWhatsAppCreateTemplateBodyProps> = ({
  onClose,
  onSubmit,
  accounts,
  newTemplate,
  setNewTemplate,
  createTemplateLoading,
  sampleUploading,
  handleUploadSample,
}) => (
  <>
    <div style={{ backgroundColor: '#eff6ff', borderRadius: '10px', padding: '0.75rem 1rem', border: '1px solid #bfdbfe', marginBottom: '1rem', fontSize: '0.78rem', color: '#1e40af', lineHeight: 1.45 }}>
      <div style={{ fontWeight: 800, marginBottom: '2px' }}>ℹ️ How Meta Template Approvals Work:</div>
      <div>• <strong>UTILITY</strong>: Order status, shipping updates, receipts &amp; invoices (Automated AI review: <strong>1–5 minutes</strong>).</div>
      <div>• <strong>MARKETING</strong>: Promotional campaigns &amp; offers (Review takes <strong>15m–2 hours</strong>).</div>
      <div>• <strong>AUTHENTICATION</strong>: One-time login passcodes &amp; verification codes.</div>
    </div>

    <form onSubmit={onSubmit} style={metaStyles.modalForm}>
      {accounts.length > 1 && (
        <div>
          <label style={labelStyle}>WhatsApp Business Account</label>
          <div style={{ marginTop: '4px' }}>
            <Select
              value={newTemplate.account_id || accounts[0]?.id}
              onChange={(val) => setNewTemplate({ ...newTemplate, account_id: typeof val === 'string' ? val : '' })}
              options={accounts.map((acc) => ({ value: acc.id, label: `${acc.connection_name} (${acc.phone_number})` }))}
            />
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '0.85rem' }}>
        <div>
          <label style={labelStyle}>Template Name (Unique identifier)</label>
          <input
            type="text"
            required
            placeholder="e.g. order_delivered_alert"
            value={newTemplate.name}
            onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_') })}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={labelStyle}>Category</label>
          <div style={{ marginTop: '4px' }}>
            <Select
              value={newTemplate.category}
              onChange={(val) => setNewTemplate({ ...newTemplate, category: typeof val === 'string' ? val : 'UTILITY' })}
              options={[
                { value: 'UTILITY', label: 'UTILITY (Fast approval)' },
                { value: 'MARKETING', label: 'MARKETING' },
                { value: 'AUTHENTICATION', label: 'AUTHENTICATION' },
              ]}
            />
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
        <div>
          <label style={labelStyle}>Language</label>
          <div style={{ marginTop: '4px' }}>
            <Select
              value={newTemplate.language}
              onChange={(val) => setNewTemplate({ ...newTemplate, language: typeof val === 'string' ? val : 'en_US' })}
              options={[
                { value: 'en_US', label: 'English (US) — en_US' },
                { value: 'en_GB', label: 'English (UK) — en_GB' },
                { value: 'hi', label: 'Hindi (India) — hi' },
                { value: 'es', label: 'Spanish — es' },
                { value: 'ar', label: 'Arabic — ar' },
              ]}
            />
          </div>
        </div>
        <div>
          <label style={labelStyle}>Header Format (Optional)</label>
          <div style={{ marginTop: '4px' }}>
            <Select
              value={newTemplate.header_type}
              onChange={(val) => setNewTemplate({ ...newTemplate, header_type: typeof val === 'string' ? val : 'NONE' })}
              options={[
                { value: 'NONE', label: 'None (No header)' },
                { value: 'TEXT', label: 'Text Header (Bold title)' },
                { value: 'DOCUMENT', label: 'Document Header (PDF Invoice / Challan / PO)' },
                { value: 'IMAGE', label: 'Image Header (JPEG / PNG)' },
              ]}
            />
          </div>
        </div>
      </div>

      {newTemplate.header_type === 'TEXT' && (
        <div>
          <label style={labelStyle}>Header Text</label>
          <input
            type="text"
            placeholder="e.g. Order Delivery Status"
            value={newTemplate.header_text}
            onChange={(e) => setNewTemplate({ ...newTemplate, header_text: e.target.value })}
            style={inputStyle}
          />
        </div>
      )}

      {(newTemplate.header_type === 'DOCUMENT' || newTemplate.header_type === 'IMAGE') && (
        <div style={{ backgroundColor: '#f8fafc', padding: '0.85rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <label style={labelStyle}>
              {newTemplate.header_type === 'DOCUMENT' ? 'Sample PDF Document (Required by Meta)' : 'Sample Image (Required by Meta)'}
            </label>
            {newTemplate.sample_handle && (
              <span style={{ fontSize: '0.72rem', color: '#15803d', fontWeight: 800 }}>✓ Sample Handle Ready</span>
            )}
          </div>
          <input
            type="file"
            accept={newTemplate.header_type === 'DOCUMENT' ? 'application/pdf' : 'image/jpeg,image/png'}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleUploadSample(file);
            }}
            style={{ fontSize: '0.8rem', color: '#475569' }}
          />
          {sampleUploading && <p style={{ fontSize: '0.75rem', color: '#2563eb', margin: '4px 0 0' }}>Uploading sample to Meta…</p>}
        </div>
      )}

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
          <label style={labelStyle}>Body Message Text</label>
          <div style={{ display: 'flex', gap: '4px' }}>
            {['{{1}}', '{{2}}', '{{3}}', '{{4}}'].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setNewTemplate((prev) => ({ ...prev, body_text: prev.body_text + (prev.body_text ? ' ' : '') + v }))}
                style={{ backgroundColor: '#f1f5f9', color: '#0f172a', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 700, padding: '1px 6px', cursor: 'pointer' }}
              >
                + {v}
              </button>
            ))}
          </div>
        </div>
        <textarea
          rows={4}
          required
          placeholder="e.g. Hello {{1}}, your invoice #{{2}} of {{3}} is generated."
          value={newTemplate.body_text}
          onChange={(e) => setNewTemplate({ ...newTemplate, body_text: e.target.value })}
          style={{ ...inputStyle, resize: 'vertical' }}
        />
      </div>

      <div>
        <label style={labelStyle}>Footer Text (Optional)</label>
        <input
          type="text"
          placeholder="e.g. Reply STOP to opt out"
          value={newTemplate.footer_text}
          onChange={(e) => setNewTemplate({ ...newTemplate, footer_text: e.target.value })}
          style={inputStyle}
        />
      </div>

      <div>
        <label style={labelStyle}>Interactive Button (Optional)</label>
        <div style={{ marginTop: '4px' }}>
          <Select
            value={newTemplate.button_type}
            onChange={(val) => setNewTemplate({ ...newTemplate, button_type: typeof val === 'string' ? val : 'NONE' })}
            options={[
              { value: 'NONE', label: 'None (No buttons)' },
              { value: 'URL', label: 'Call To Action URL (e.g. Pay Now / Download Link)' },
              { value: 'QUICK_REPLY', label: 'Quick Reply (e.g. Confirm Received)' },
            ]}
          />
        </div>
      </div>

      {newTemplate.button_type === 'URL' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '0.85rem' }}>
          <div>
            <label style={labelStyle}>Button Label</label>
            <input
              type="text"
              placeholder="e.g. Pay Now"
              value={newTemplate.button_text}
              onChange={(e) => setNewTemplate({ ...newTemplate, button_text: e.target.value })}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Website URL (with variable suffix)</label>
            <input
              type="text"
              placeholder="e.g. https://pay.geeksman.in/invoice/{{1}}"
              value={newTemplate.button_url}
              onChange={(e) => setNewTemplate({ ...newTemplate, button_url: e.target.value })}
              style={inputStyle}
            />
          </div>
        </div>
      )}

      {newTemplate.button_type === 'QUICK_REPLY' && (
        <div>
          <label style={labelStyle}>Quick Reply Button Label</label>
          <input
            type="text"
            placeholder="e.g. Confirm Received"
            value={newTemplate.button_text}
            onChange={(e) => setNewTemplate({ ...newTemplate, button_text: e.target.value })}
            style={inputStyle}
          />
        </div>
      )}

      {(newTemplate.body_text || newTemplate.header_text || newTemplate.header_type !== 'NONE') && (
        <div style={metaStyles.previewBackdrop}>
          <div style={metaStyles.previewBubble}>
            {newTemplate.header_type === 'TEXT' && newTemplate.header_text && (
              <div style={{ fontWeight: 800, color: '#0f172a', marginBottom: '4px', fontSize: '0.9rem' }}>
                {newTemplate.header_text}
              </div>
            )}
            <div style={{ whiteSpace: 'pre-wrap' }}>{renderBodyWithHighlights(newTemplate.body_text, {})}</div>
            {newTemplate.footer_text && (
              <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '6px', borderTop: '1px solid #f1f5f9', paddingTop: '4px' }}>
                {newTemplate.footer_text}
              </div>
            )}
            <div style={{ textAlign: 'right', fontSize: '0.65rem', color: '#94a3b8', marginTop: '4px' }}>
              12:00 PM <span style={{ color: META_BLUE }}>✓✓</span>
            </div>
          </div>
        </div>
      )}

      <div style={metaStyles.modalFooter}>
        <button type="button" onClick={onClose} style={metaStyles.cancelBtn}>Cancel</button>
        <button
          type="submit"
          disabled={createTemplateLoading}
          style={{ ...metaStyles.primaryBtn, opacity: createTemplateLoading ? 0.7 : 1 }}
        >
          {createTemplateLoading ? 'Submitting to Meta…' : '🚀 Submit Template to Meta'}
        </button>
      </div>
    </form>
  </>
);
