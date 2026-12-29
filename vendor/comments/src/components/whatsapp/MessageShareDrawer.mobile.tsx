import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, FileText, Image as ImageIcon, Share2, X } from 'lucide-react';
import { resolveMediaUrl } from '@geeksman/core-ui';
import { WhatsAppIcon } from './WhatsAppIcon';
import { styles } from './WhatsAppMessageBubble.styles';
import { menuStyles } from './MessageBubbleMenus.styles';
import {
  ShareableMediaItem,
  WhatsAppTarget,
  getPreferredWhatsAppApp,
  isShareableImageItem,
  normalizeShareText,
} from './shareUtils';
import { ParsedPhoneNumber } from '../../utils/phoneUtils';

export interface MessageShareDrawerMobileProps {
  isOpen: boolean;
  text: string;
  mediaItems: ShareableMediaItem[];
  detectedPhoneNumbers: ParsedPhoneNumber[];
  onShareWhatsApp: (
    target: WhatsAppTarget,
    selectedText: string,
    selectedMedia: ShareableMediaItem[],
    phone?: string
  ) => Promise<void>;
  onShareSystem: (selectedText: string, selectedMedia: ShareableMediaItem[]) => Promise<void>;
  onCopyText: (selectedText: string) => Promise<void>;
  onClose: () => void;
}

export const MessageShareDrawerMobile: React.FC<MessageShareDrawerMobileProps> = ({
  isOpen,
  text,
  mediaItems,
  detectedPhoneNumbers,
  onShareWhatsApp,
  onShareSystem,
  onCopyText,
  onClose,
}) => {
  const cleanText = normalizeShareText(text);
  const hasText = cleanText.length > 0;
  const hasMedia = mediaItems.length > 0;

  const [includeText, setIncludeText] = useState<boolean>(hasText);
  const [selectedUrls, setSelectedUrls] = useState<string[]>(() => mediaItems.map((m) => m.url));
  const [selectedPhone, setSelectedPhone] = useState<string | undefined>(
    detectedPhoneNumbers.length === 1 ? detectedPhoneNumbers[0].normalized : undefined
  );
  const [copiedLocal, setCopiedLocal] = useState(false);

  if (!isOpen || (!hasText && !hasMedia)) return null;

  const selectedMedia = mediaItems.filter((m) => selectedUrls.includes(m.url));
  const activeText = includeText ? cleanText : '';
  const isMultiImageWithText = selectedMedia.length > 1 && Boolean(activeText);
  const isSingleMediaWithText = selectedMedia.length === 1 && Boolean(activeText);
  const nothingSelected = !activeText && selectedMedia.length === 0;
  const preferredApp = getPreferredWhatsAppApp();

  const toggleMediaUrl = (url: string) => {
    setSelectedUrls((prev) =>
      prev.includes(url) ? prev.filter((u) => u !== url) : [...prev, url]
    );
  };

  const handleCopyOnly = async () => {
    const textToCopy = activeText || cleanText;
    if (!textToCopy) return;
    await onCopyText(textToCopy);
    setCopiedLocal(true);
    setTimeout(() => {
      setCopiedLocal(false);
    }, 1200);
  };

  const handleTriggerWhatsApp = async (target: WhatsAppTarget, overrideText?: string, overrideMedia?: ShareableMediaItem[]) => {
    const t = overrideText !== undefined ? overrideText : activeText;
    const m = overrideMedia !== undefined ? overrideMedia : selectedMedia;
    if (!t && m.length === 0) return;
    onClose();
    await onShareWhatsApp(target, t, m, selectedPhone);
  };

  const handleTriggerSystem = async (overrideText?: string, overrideMedia?: ShareableMediaItem[]) => {
    const t = overrideText !== undefined ? overrideText : activeText;
    const m = overrideMedia !== undefined ? overrideMedia : selectedMedia;
    if (!t && m.length === 0) return;
    onClose();
    await onShareSystem(t, m);
  };

  const content = (
    <>
      <div
        style={menuStyles.phoneSheetBackdrop}
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        onTouchStart={(e) => {
          e.stopPropagation();
          onClose();
        }}
      />
      <div
        className="wa-share-drawer"
        data-testid="message-share-drawer"
        style={{
          ...menuStyles.phoneActionSheet,
          maxHeight: '82vh',
          overflowY: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
      >
        <div style={menuStyles.phoneSheetHandle} />
        <div style={{ ...menuStyles.phoneMenuHeader, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>Share Message</span>
          <button
            type="button"
            aria-label="Close share drawer"
            onClick={onClose}
            style={{ ...styles.actionBtn, padding: '4px' }}
          >
            <X size={16} color="var(--color-icon-secondary, #54656F)" />
          </button>
        </div>

        <div style={styles.menuDivider} />

        {/* Content selection */}
        <div style={{ padding: '8px 14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-text-secondary, #64748B)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Select data to share
          </div>

          {hasText && (
            <button
              type="button"
              onClick={() => setIncludeText((prev) => !prev)}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                padding: '8px 10px',
                borderRadius: '10px',
                border: includeText ? '1.5px solid #008069' : '1px solid #E2E8F0',
                backgroundColor: includeText ? '#F0FDF4' : '#F8FAFC',
                textAlign: 'left',
                cursor: 'pointer',
              }}
            >
              <span
                style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '5px',
                  border: includeText ? 'none' : '1.5px solid #94A3B8',
                  backgroundColor: includeText ? '#008069' : '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: '1px',
                }}
              >
                {includeText && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
              </span>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--color-text-primary, #0F172A)' }}>Message Text</div>
                <div
                  style={{
                    fontSize: '12px',
                    color: 'var(--color-text-secondary, #475569)',
                    overflow: 'hidden',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    wordBreak: 'break-word',
                    marginTop: '2px',
                  }}
                >
                  {cleanText}
                </div>
              </div>
            </button>
          )}

          {hasMedia && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {mediaItems.map((item) => {
                const isSelected = selectedUrls.includes(item.url);
                const isImg = isShareableImageItem(item);
                const label = item.name || (isImg ? 'Image attachment' : 'File attachment');
                return (
                  <button
                    key={item.url}
                    type="button"
                    onClick={() => toggleMediaUrl(item.url)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '7px 10px',
                      borderRadius: '10px',
                      border: isSelected ? '1.5px solid #008069' : '1px solid #E2E8F0',
                      backgroundColor: isSelected ? '#F0FDF4' : '#F8FAFC',
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <span
                      style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '5px',
                        border: isSelected ? 'none' : '1.5px solid #94A3B8',
                        backgroundColor: isSelected ? '#008069' : '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {isSelected && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                    </span>
                    {isImg ? (
                      <img
                        src={resolveMediaUrl(item.url)}
                        alt={label}
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '6px',
                          objectFit: 'cover',
                          flexShrink: 0,
                          backgroundColor: 'var(--color-bg-muted, #E2E8F0)',
                        }}
                      />
                    ) : (
                      <span
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '6px',
                          backgroundColor: 'var(--color-bg-muted, #E2E8F0)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <FileText size={16} color="#475569" />
                      </span>
                    )}
                    <span
                      style={{
                        fontSize: '12.5px',
                        fontWeight: 500,
                        color: '#0F172A',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        flex: 1,
                      }}
                    >
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Multi-image + text guidance & quick split actions */}
          {isMultiImageWithText && (
            <div
              data-testid="multi-image-share-notice"
              style={{
                backgroundColor: '#FFFBEB',
                border: '1px solid #FDE68A',
                borderRadius: '10px',
                padding: '9px 10px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div style={{ fontSize: '12px', color: '#92400E', lineHeight: 1.35 }}>
                WhatsApp does not auto-fill text when sharing multiple images. Share images and text separately in 2 quick taps:
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => {
                    void handleTriggerWhatsApp(preferredApp || 'messenger', '', selectedMedia);
                  }}
                  style={{
                    flex: 1,
                    minWidth: '120px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '7px 10px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: '#008069',
                    color: '#FFFFFF',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <ImageIcon size={14} />
                  <span>Share Images ({selectedMedia.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void handleTriggerWhatsApp(preferredApp || 'messenger', activeText, []);
                  }}
                  style={{
                    flex: 1,
                    minWidth: '120px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '7px 10px',
                    borderRadius: '8px',
                    border: '1px solid #D97706',
                    backgroundColor: '#FFFFFF',
                    color: '#92400E',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <WhatsAppIcon size={14} />
                  <span>Share Text Only</span>
                </button>
              </div>
            </div>
          )}

          {isSingleMediaWithText && (
            <div
              style={{
                backgroundColor: '#F0F9FF',
                border: '1px solid #BAE6FD',
                borderRadius: '8px',
                padding: '7px 10px',
                fontSize: '11.5px',
                color: '#0369A1',
                lineHeight: 1.35,
              }}
            >
              Tip: WhatsApp Business may not pre-fill captions with images — Samwad auto-copies your text to the clipboard so you can paste if needed.
            </div>
          )}

          {/* Optional detected phone selector */}
          {detectedPhoneNumbers.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center', paddingTop: '2px' }}>
              <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Recipient:</span>
              <button
                type="button"
                onClick={() => setSelectedPhone(undefined)}
                style={{
                  fontSize: '11.5px',
                  padding: '3px 8px',
                  borderRadius: '999px',
                  border: !selectedPhone ? '1px solid #008069' : '1px solid #CBD5E1',
                  backgroundColor: !selectedPhone ? '#ECFDF5' : '#FFFFFF',
                  color: !selectedPhone ? '#008069' : '#475569',
                  cursor: 'pointer',
                }}
              >
                Pick in app
              </button>
              {detectedPhoneNumbers.map((p) => {
                const active = selectedPhone === p.normalized;
                return (
                  <button
                    key={p.normalized}
                    type="button"
                    onClick={() => setSelectedPhone(p.normalized)}
                    style={{
                      fontSize: '11.5px',
                      padding: '3px 8px',
                      borderRadius: '999px',
                      border: active ? '1px solid #008069' : '1px solid #CBD5E1',
                      backgroundColor: active ? '#ECFDF5' : '#FFFFFF',
                      color: active ? '#008069' : '#475569',
                      cursor: 'pointer',
                    }}
                  >
                    {p.display}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div style={styles.menuDivider} />

        {/* Share targets */}
        <div style={{ opacity: nothingSelected ? 0.5 : 1, pointerEvents: nothingSelected ? 'none' : 'auto' }}>
          <button
            type="button"
            style={styles.menuItem}
            onClick={() => { void handleTriggerWhatsApp('messenger'); }}
          >
            <WhatsAppIcon size={17} />
            <div>
              <span>WhatsApp Messenger{preferredApp === 'messenger' ? ' (Preferred)' : ''}</span>
              <span style={menuStyles.phoneMenuSubtext}>
                {selectedMedia.length > 1 && activeText
                  ? 'Shares images (text auto-copied to clipboard)'
                  : 'Share selected content to WhatsApp Messenger'}
              </span>
            </div>
          </button>

          <button
            type="button"
            style={styles.menuItem}
            onClick={() => { void handleTriggerWhatsApp('business'); }}
          >
            <WhatsAppIcon size={17} />
            <div>
              <span>WhatsApp Business{preferredApp === 'business' ? ' (Preferred)' : ''}</span>
              <span style={menuStyles.phoneMenuSubtext}>
                {selectedMedia.length > 0 && activeText
                  ? 'Shares media & auto-copies caption to clipboard'
                  : 'Share selected content to WhatsApp Business'}
              </span>
            </div>
          </button>

          <button
            type="button"
            style={styles.menuItem}
            onClick={() => { void handleTriggerSystem(); }}
          >
            <Share2 size={17} color="var(--color-icon-secondary, #54656F)" />
            <div>
              <span>Other Apps (System Share)</span>
              <span style={menuStyles.phoneMenuSubtext}>Open device share sheet with selected items</span>
            </div>
          </button>
        </div>

        {hasText && (
          <button
            type="button"
            style={styles.menuItem}
            onClick={() => { void handleCopyOnly(); }}
          >
            {copiedLocal ? (
              <Check size={17} color="var(--color-primary-dark, #008069)" />
            ) : (
              <Copy size={17} color="var(--color-icon-secondary, #54656F)" />
            )}
            <span>{copiedLocal ? 'Copied Text!' : 'Copy Message Text'}</span>
          </button>
        )}
      </div>
    </>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(content, document.body);
  }
  return content;
};
