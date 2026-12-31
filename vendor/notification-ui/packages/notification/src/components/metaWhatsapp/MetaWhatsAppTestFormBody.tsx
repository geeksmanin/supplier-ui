import React from 'react';
import { Select } from '@geeksman/core-ui';
import {
  META_BLUE,
  WhatsAppAccount,
  WhatsAppTemplate,
  MetaTestPayload,
  ParsedTemplateSummary,
} from './types';
import { inputStyle, labelStyle, metaStyles } from './MetaWhatsAppPage.desktop.styles';
import { renderBodyWithHighlights } from './templateUtils';

export interface MetaWhatsAppTestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  accounts: WhatsAppAccount[];
  templates: WhatsAppTemplate[];
  testPayload: MetaTestPayload;
  setTestPayload: React.Dispatch<React.SetStateAction<MetaTestPayload>>;
  selectedTemplate: WhatsAppTemplate | undefined;
  parsedTemplate: ParsedTemplateSummary;
  templateVariableValues: Record<string, string>;
  setTemplateVariableValues: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  buttonVariableValues: Record<number, string>;
  setButtonVariableValues: React.Dispatch<React.SetStateAction<Record<number, string>>>;
  sendLoading: boolean;
  uploadLoading: boolean;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  templateHeaderFileInputRef: React.RefObject<HTMLInputElement | null>;
  isDraggingHeader: boolean;
  setIsDraggingHeader: (val: boolean) => void;
  isDraggingSessionMedia: boolean;
  setIsDraggingSessionMedia: (val: boolean) => void;
  handleUploadMedia: (file: File) => void;
}

export type MetaWhatsAppTestFormBodyProps = Omit<MetaWhatsAppTestModalProps, 'isOpen'>;

export const MetaWhatsAppTestFormBody: React.FC<MetaWhatsAppTestFormBodyProps> = ({
  onClose,
  onSubmit,
  accounts,
  templates,
  testPayload,
  setTestPayload,
  selectedTemplate,
  parsedTemplate,
  templateVariableValues,
  setTemplateVariableValues,
  buttonVariableValues,
  setButtonVariableValues,
  sendLoading,
  uploadLoading,
  fileInputRef,
  templateHeaderFileInputRef,
  isDraggingHeader,
  setIsDraggingHeader,
  isDraggingSessionMedia,
  setIsDraggingSessionMedia,
  handleUploadMedia,
}) => (
  <form onSubmit={onSubmit} style={metaStyles.modalForm}>
    <div>
      <label style={labelStyle}>Select WhatsApp Connection</label>
      <div style={{ marginTop: '4px' }}>
        <Select
          value={testPayload.account_id}
          onChange={(val) => setTestPayload({ ...testPayload, account_id: typeof val === 'string' ? val : '' })}
          options={[
            { value: '', label: 'Default Active Connection' },
            ...accounts.map((acc) => ({ value: acc.id, label: `${acc.connection_name} (${acc.phone_number})` })),
          ]}
          placeholder="Select WhatsApp Connection"
        />
      </div>
    </div>

    <div>
      <label style={labelStyle}>Recipient Phone Number (with Country Code)</label>
      <input
        type="text"
        required
        placeholder="e.g. +14155552671 or +919876543210"
        value={testPayload.recipient_phone}
        onChange={(e) => setTestPayload({ ...testPayload, recipient_phone: e.target.value })}
        style={inputStyle}
      />
    </div>

    <div>
      <label style={labelStyle}>Message Dispatch Type</label>
      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '4px' }}>
        {(['TEMPLATE', 'SESSION_TEXT', 'SESSION_MEDIA'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTestPayload({ ...testPayload, message_type: t })}
            style={{
              flex: 1,
              padding: '0.5rem',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              fontSize: '0.78rem',
              fontWeight: 800,
              backgroundColor: testPayload.message_type === t ? META_BLUE : '#f8fafc',
              color: testPayload.message_type === t ? '#ffffff' : '#475569',
              cursor: 'pointer',
            }}
          >
            {t === 'TEMPLATE' ? '📄 Template (HSM)' : t === 'SESSION_TEXT' ? '💬 Free Text' : '📎 Media / PDF'}
          </button>
        ))}
      </div>
    </div>

    {testPayload.message_type === 'TEMPLATE' && (
      <>
        <div>
          <label style={labelStyle}>Select WhatsApp Template</label>
          <div style={{ marginTop: '4px' }}>
            {templates.length > 0 ? (
              <Select
                value={testPayload.template_name}
                onChange={(val) => setTestPayload((prev) => ({ ...prev, template_name: typeof val === 'string' ? val : '' }))}
                options={templates.map((tpl) => ({
                  value: tpl.name,
                  label: `${tpl.name} [${tpl.language}] ${tpl.status !== 'APPROVED' ? `(${tpl.status})` : ''}`,
                }))}
                placeholder="— Choose an Approved Template —"
              />
            ) : (
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input
                  type="text"
                  required
                  placeholder="e.g. hello_world — sync templates first"
                  value={testPayload.template_name}
                  onChange={(e) => setTestPayload({ ...testPayload, template_name: e.target.value })}
                  style={inputStyle}
                />
                <span style={{ fontSize: '0.75rem', color: '#f59e0b', whiteSpace: 'nowrap' }}>⚠ No templates synced</span>
              </div>
            )}
          </div>
        </div>

        {(parsedTemplate.headerFormat === 'IMAGE' || parsedTemplate.headerFormat === 'DOCUMENT' || parsedTemplate.headerFormat === 'VIDEO') && (
          <div style={{ backgroundColor: '#fffbeb', borderRadius: '10px', padding: '0.85rem', border: '1px solid #fde68a' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#92400e' }}>
                📸 Header {parsedTemplate.headerFormat} (Required by Meta)
              </span>
              <span style={{ fontSize: '0.72rem', color: '#b45309', fontWeight: 600 }}>Required Attachment</span>
            </div>
            <div
              onClick={() => templateHeaderFileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setIsDraggingHeader(true); }}
              onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setIsDraggingHeader(false); }}
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDraggingHeader(false);
                const file = e.dataTransfer.files?.[0];
                if (file) handleUploadMedia(file);
              }}
              style={{
                padding: '0.85rem',
                borderRadius: '8px',
                border: isDraggingHeader ? '2px dashed #2563eb' : '2px dashed #f59e0b',
                backgroundColor: isDraggingHeader ? '#eff6ff' : '#ffffff',
                cursor: 'pointer',
                textAlign: 'center',
                marginBottom: '6px',
              }}
            >
              {uploadLoading ? (
                <span style={{ color: '#b45309', fontSize: '0.82rem' }}>⏳ Uploading to Meta…</span>
              ) : testPayload.media_url ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.78rem', color: '#15803d', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    ✅ Attached: {testPayload.media_url}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setTestPayload((p) => ({ ...p, media_url: '' })); }}
                    style={{ fontSize: '0.72rem', color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700 }}
                  >
                    ✕ Remove
                  </button>
                </div>
              ) : (
                <span style={{ fontSize: '0.82rem', color: '#92400e', fontWeight: 700 }}>
                  Click or drop {parsedTemplate.headerFormat.toLowerCase()} here
                </span>
              )}
            </div>
            <input
              ref={templateHeaderFileInputRef}
              type="file"
              accept={parsedTemplate.headerFormat === 'IMAGE' ? 'image/jpeg,image/png,image/webp' : parsedTemplate.headerFormat === 'DOCUMENT' ? '.pdf,application/pdf' : 'video/mp4,video/3gpp'}
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUploadMedia(file);
                e.target.value = '';
              }}
            />
            <input
              type="text"
              placeholder="— or paste image/media URL directly (https://...) —"
              value={testPayload.media_url}
              onChange={(e) => setTestPayload({ ...testPayload, media_url: e.target.value })}
              style={{ ...inputStyle, marginTop: 0 }}
            />
          </div>
        )}

        {parsedTemplate.bodyVariables.length > 0 ? (
          <div style={{ backgroundColor: '#f8fafc', padding: '0.85rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <label style={{ ...labelStyle, color: '#1e293b', marginBottom: '8px' }}>
              Template Variables ({parsedTemplate.bodyVariables.length})
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: parsedTemplate.bodyVariables.length > 1 ? '1fr 1fr' : '1fr', gap: '0.65rem' }}>
              {parsedTemplate.bodyVariables.map((vNum) => (
                <div key={vNum}>
                  <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '2px' }}>
                    {isNaN(Number(vNum)) ? `Parameter {{${vNum}}}` : `Variable {{${vNum}}}`}
                  </span>
                  <input
                    type="text"
                    required
                    placeholder={`Value for {{${vNum}}}`}
                    value={templateVariableValues[vNum] || ''}
                    onChange={(e) => setTemplateVariableValues({ ...templateVariableValues, [vNum]: e.target.value })}
                    style={inputStyle}
                  />
                </div>
              ))}
            </div>
          </div>
        ) : selectedTemplate && parsedTemplate.bodyVariables.length === 0 && parsedTemplate.dynamicUrlButtons.length === 0 ? (
          <div style={{ padding: '0.65rem 0.85rem', borderRadius: '8px', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', fontSize: '0.8rem', color: '#166534' }}>
            ✓ This template has no dynamic variable placeholders.
          </div>
        ) : !selectedTemplate ? (
          <div>
            <label style={labelStyle}>Template Parameters (Comma-separated)</label>
            <input
              type="text"
              placeholder="e.g. Challan #1002, $500.00"
              value={testPayload.template_params}
              onChange={(e) => setTestPayload({ ...testPayload, template_params: e.target.value })}
              style={inputStyle}
            />
          </div>
        ) : null}

        {parsedTemplate.dynamicUrlButtons.length > 0 && (
          <div style={{ backgroundColor: '#f0f9ff', padding: '0.85rem', borderRadius: '10px', border: '1px solid #bae6fd' }}>
            <label style={{ ...labelStyle, color: '#0369a1', marginBottom: '8px' }}>
              🔗 Dynamic URL Button Parameters ({parsedTemplate.dynamicUrlButtons.length})
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: parsedTemplate.dynamicUrlButtons.length > 1 ? '1fr 1fr' : '1fr', gap: '0.65rem' }}>
              {parsedTemplate.dynamicUrlButtons.map((btn) => (
                <div key={btn.index}>
                  <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0f172a', display: 'block', marginBottom: '2px' }}>
                    Button &quot;{btn.text}&quot; URL Parameter
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 12345 or order-tracking-id"
                    value={buttonVariableValues[btn.index] || ''}
                    onChange={(e) => setButtonVariableValues({ ...buttonVariableValues, [btn.index]: e.target.value })}
                    style={inputStyle}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {(parsedTemplate.bodyText || parsedTemplate.headerText || parsedTemplate.dynamicUrlButtons.length > 0) && (
          <div>
            <label style={{ ...labelStyle, marginBottom: '6px' }}>Live WhatsApp Chat Preview</label>
            <div style={metaStyles.previewBackdrop}>
              <div style={metaStyles.previewBubble}>
                {parsedTemplate.headerText && (
                  <div style={{ fontWeight: 800, color: '#0f172a', marginBottom: '4px', fontSize: '0.9rem' }}>
                    {parsedTemplate.headerText}
                  </div>
                )}
                <div style={{ whiteSpace: 'pre-wrap' }}>
                  {renderBodyWithHighlights(parsedTemplate.bodyText || '', templateVariableValues)}
                </div>
                {parsedTemplate.footerText && (
                  <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '6px', borderTop: '1px solid #f1f5f9', paddingTop: '4px' }}>
                    {parsedTemplate.footerText}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </>
    )}

    {testPayload.message_type === 'SESSION_TEXT' && (
      <div>
        <label style={labelStyle}>Text Content</label>
        <textarea
          rows={3}
          required
          placeholder="Enter message text..."
          value={testPayload.text_content}
          onChange={(e) => setTestPayload({ ...testPayload, text_content: e.target.value })}
          style={{ ...inputStyle, resize: 'vertical' }}
        />
      </div>
    )}

    {testPayload.message_type === 'SESSION_MEDIA' && (
      <>
        <div>
          <label style={labelStyle}>Attach PDF / Image</label>
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setIsDraggingSessionMedia(true); }}
            onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setIsDraggingSessionMedia(false); }}
            onDrop={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsDraggingSessionMedia(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleUploadMedia(file);
            }}
            style={{
              marginTop: '6px',
              padding: '1.25rem',
              borderRadius: '10px',
              border: isDraggingSessionMedia ? '2px dashed #2563eb' : '2px dashed #cbd5e1',
              backgroundColor: isDraggingSessionMedia ? '#eff6ff' : '#f8fafc',
              cursor: 'pointer',
              textAlign: 'center',
            }}
          >
            {uploadLoading ? (
              <span style={{ color: '#64748b', fontSize: '0.85rem' }}>⏳ Uploading to Meta…</span>
            ) : testPayload.media_url ? (
              <div>
                <div style={{ color: '#16a34a', fontWeight: 700, fontSize: '0.85rem' }}>✅ Uploaded — Media ID ready</div>
                <code style={{ fontSize: '0.72rem', color: '#475569', wordBreak: 'break-all' }}>{testPayload.media_url}</code>
              </div>
            ) : (
              <div style={{ fontSize: '0.85rem', color: '#475569', fontWeight: 600 }}>
                📎 Click or drag &amp; drop PDF / image (max 16 MB)
              </div>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,image/jpeg,image/png,image/webp"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleUploadMedia(file);
              e.target.value = '';
            }}
          />
        </div>
        <div>
          <label style={labelStyle}>— or paste Media URL / Media ID directly —</label>
          <input
            type="text"
            placeholder="https://example.com/invoice.pdf  or  Meta Media ID"
            value={testPayload.media_url}
            onChange={(e) => setTestPayload({ ...testPayload, media_url: e.target.value })}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={labelStyle}>Caption / Text Message</label>
          <input
            type="text"
            placeholder="Please find attached your Sales Invoice"
            value={testPayload.text_content}
            onChange={(e) => setTestPayload({ ...testPayload, text_content: e.target.value })}
            style={inputStyle}
          />
        </div>
      </>
    )}

    <div style={metaStyles.modalFooter}>
      <button type="button" onClick={onClose} style={metaStyles.cancelBtn}>Cancel</button>
      <button
        type="submit"
        disabled={sendLoading || uploadLoading}
        style={{ ...metaStyles.greenBtn, opacity: sendLoading || uploadLoading ? 0.7 : 1 }}
      >
        {sendLoading ? 'Sending…' : 'Send Message Now'}
      </button>
    </div>
  </form>
);
