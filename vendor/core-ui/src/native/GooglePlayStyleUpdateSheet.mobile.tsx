import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Loader2, Sparkles, X } from 'lucide-react';
import type { GooglePlayStyleUpdateSheetProps } from './GooglePlayStyleUpdateSheet';

function detectDarkMode(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  const html = document.documentElement;
  const dataTheme = html.getAttribute('data-theme');
  if (dataTheme === 'light') return false;
  if (dataTheme === 'dark' || html.classList.contains('dark')) return true;
  try {
    const stored = localStorage.getItem('theme') || localStorage.getItem('app_theme');
    if (stored === 'light') return false;
    if (stored === 'dark') return true;
    if (stored === 'system' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return true;
    }
  } catch {
    // ignore storage access errors
  }
  return false;
}

const GooglePlayTriangleIcon: React.FC<{ size?: number }> = ({ size = 19 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M3.6 2.3C3.2 2.7 3 3.3 3 4.1V19.9C3 20.7 3.2 21.3 3.6 21.7L3.7 21.8L12.6 12.9V12.7V12.5L3.7 3.6L3.6 2.3Z" fill="#4285F4" />
    <path d="M15.6 15.9L12.6 12.9V12.7V12.5L15.6 9.5L15.7 9.6L19.2 11.6C20.2 12.2 20.2 13.1 19.2 13.7L15.7 15.7L15.6 15.9Z" fill="#FBBC04" />
    <path d="M15.7 15.7L12.6 12.7L3.6 21.7C3.9 22 4.5 22.1 5.2 21.7L15.7 15.7Z" fill="#EA4335" />
    <path d="M15.7 9.6L5.2 3.6C4.5 3.2 3.9 3.3 3.6 3.6L12.6 12.7L15.7 9.6Z" fill="#34A853" />
  </svg>
);

function resolveDefaultAppIconUrl(): string {
  if (typeof document === 'undefined') return '/favicon.png';
  const linkEl = document.querySelector(
    'link[rel="apple-touch-icon"], link[rel="icon"], link[rel="shortcut icon"]'
  ) as HTMLLinkElement | null;
  const href = linkEl?.getAttribute('href')?.trim();
  return href || '/favicon.png';
}

export const GooglePlayStyleUpdateSheetMobile: React.FC<GooglePlayStyleUpdateSheetProps> = ({
  isOpen,
  source,
  appName,
  appIconUrl,
  version,
  sizeLabel,
  lastUpdated,
  title,
  description,
  releaseNotes,
  primaryLabel = 'Update',
  secondaryLabel = 'Later',
  updating = false,
  onPrimaryAction,
  onDismiss,
  testId,
}) => {
  const [isDark, setIsDark] = useState<boolean>(() => detectDarkMode());
  const [expanded, setExpanded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    window.dispatchEvent(new CustomEvent('geeksman:hide-bottom-nav', { detail: { hide: true } }));
    const syncTheme = () => setIsDark(detectDarkMode());
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    window.addEventListener('storage', syncTheme);
    return () => {
      observer.disconnect();
      window.removeEventListener('storage', syncTheme);
      window.dispatchEvent(new CustomEvent('geeksman:hide-bottom-nav', { detail: { hide: false } }));
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const rawDocTitle =
    typeof document !== 'undefined' && document.title
      ? document.title.replace(/^\(\d+\)\s*/, '').split('—')[0].split('|')[0].trim()
      : '';
  const resolvedAppName = appName || rawDocTitle || 'Geeksman App';
  const resolvedInitial = resolvedAppName.charAt(0).toUpperCase() || 'G';
  const resolvedIconUrl = appIconUrl || resolveDefaultAppIconUrl();
  const resolvedDate =
    lastUpdated ||
    new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const notes =
    releaseNotes && releaseNotes.length > 0
      ? releaseNotes
      : [
          'Performance improvements and faster load times.',
          'Latest UI polish, stability fixes, and offline sync enhancements.',
        ];

  const palette = isDark
    ? {
        backdrop: 'rgba(0, 0, 0, 0.6)',
        surface: '#1f1f1f',
        border: '#3c4043',
        textPrimary: '#e3e3e3',
        textSecondary: '#c4c7c5',
        textMuted: '#9aa0a6',
        primaryBg: '#a8c7fa',
        primaryText: '#062e6f',
        secondaryBorder: '#8e918f',
        secondaryText: '#a8c7fa',
        iconBg: '#2b2d30',
        notesBg: '#28292c',
      }
    : {
        backdrop: 'rgba(15, 23, 42, 0.45)',
        surface: '#ffffff',
        border: '#e2e8f0',
        textPrimary: '#1f1f1f',
        textSecondary: '#444746',
        textMuted: '#5f6368',
        primaryBg: '#0b57d0',
        primaryText: '#ffffff',
        secondaryBorder: '#747775',
        secondaryText: '#0b57d0',
        iconBg: '#eff6ff',
        notesBg: '#f8fafc',
      };

  const sourceLabel =
    source === 'playstore' ? 'Google Play' : source === 'msstore' ? 'Microsoft Store' : 'App Update';
  const defaultTitle = 'Update available';
  const defaultDescription =
    source === 'ota'
      ? 'A new version has been downloaded for offline use. Restart now to apply the latest improvements.'
      : 'To use this app, download the latest version. You can keep using this app while downloading the update.';
  const metaParts = [
    version ? (version.startsWith('v') ? version : `v${version}`) : null,
    sizeLabel || (source === 'ota' ? 'Offline Ready' : null),
    source === 'playstore' ? 'Google Play' : source === 'msstore' ? 'MS Store' : 'OTA Bundle',
  ].filter(Boolean);

  return (
    <div
      data-testid={testId || 'update-available-sheet'}
      data-theme-mode={isDark ? 'dark' : 'light'}
      role="dialog"
      aria-modal="true"
      aria-label={title || defaultTitle}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100020,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        backgroundColor: palette.backdrop,
        backdropFilter: 'blur(3px)',
        WebkitBackdropFilter: 'blur(3px)',
      }}
      onClick={onDismiss}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '520px',
          margin: '0 auto',
          backgroundColor: palette.surface,
          color: palette.textPrimary,
          borderTopLeftRadius: '20px',
          borderTopRightRadius: '20px',
          padding: '18px 20px calc(20px + env(safe-area-inset-bottom, 0px)) 20px',
          boxShadow: '0 -10px 36px rgba(0, 0, 0, 0.28)',
          borderTop: `1px solid ${palette.border}`,
          boxSizing: 'border-box',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {source === 'playstore' ? (
              <GooglePlayTriangleIcon size={19} />
            ) : (
              <span
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: '6px',
                  backgroundColor: palette.iconBg,
                  color: palette.secondaryText,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Sparkles size={13} />
              </span>
            )}
            <span style={{ fontSize: '15px', fontWeight: 600, color: palette.textSecondary, letterSpacing: '-0.01em' }}>
              {sourceLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close update dialog"
            style={{
              width: 32,
              height: 32,
              borderRadius: '999px',
              border: 'none',
              background: 'transparent',
              color: palette.textSecondary,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              padding: 0,
            }}
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ fontSize: '21px', fontWeight: 600, lineHeight: 1.25, color: palette.textPrimary, marginBottom: '8px' }}>
          {title || defaultTitle}
        </div>
        <div style={{ fontSize: '13.5px', lineHeight: 1.45, color: palette.textSecondary, marginBottom: '18px' }}>
          {description || defaultDescription}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: '12px',
              backgroundColor: palette.iconBg,
              border: `1px solid ${palette.border}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              flexShrink: 0,
              fontSize: '20px',
              fontWeight: 700,
              color: palette.secondaryText,
            }}
          >
            {resolvedIconUrl && !imgFailed ? (
              <img
                src={resolvedIconUrl}
                alt={resolvedAppName}
                onError={() => setImgFailed(true)}
                style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '4px' }}
              />
            ) : (
              resolvedInitial
            )}
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: '15px', fontWeight: 600, color: palette.textPrimary, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {resolvedAppName}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginTop: '4px', fontSize: '12.5px', color: palette.textMuted }}>
              {metaParts.map((part, idx) => (
                <React.Fragment key={`${part}-${idx}`}>
                  {idx > 0 && <span>·</span>}
                  <span>{part}</span>
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>

        <div style={{ borderTop: `1px solid ${palette.border}`, paddingTop: '12px', marginBottom: '18px' }}>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'transparent',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              textAlign: 'left',
              color: palette.textPrimary,
            }}
          >
            <div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: palette.textPrimary }}>What&apos;s new</div>
              <div style={{ fontSize: '12px', color: palette.textMuted, marginTop: '2px' }}>Last updated {resolvedDate}</div>
            </div>
            {expanded ? <ChevronUp size={18} color={palette.textSecondary} /> : <ChevronDown size={18} color={palette.textSecondary} />}
          </button>

          {expanded && (
            <div
              style={{
                marginTop: '10px',
                padding: '10px 12px',
                borderRadius: '10px',
                backgroundColor: palette.notesBg,
                border: `1px solid ${palette.border}`,
                fontSize: '12.5px',
                lineHeight: 1.5,
                color: palette.textSecondary,
              }}
            >
              {notes.map((line, i) => (
                <div key={i} style={{ marginBottom: i < notes.length - 1 ? '4px' : 0 }}>
                  • {line}
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            type="button"
            onClick={onDismiss}
            style={{
              flex: 1,
              height: '42px',
              borderRadius: '999px',
              border: `1px solid ${palette.secondaryBorder}`,
              backgroundColor: 'transparent',
              color: palette.secondaryText,
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {secondaryLabel}
          </button>
          <button
            type="button"
            disabled={updating}
            onClick={onPrimaryAction}
            style={{
              flex: 1,
              height: '42px',
              borderRadius: '999px',
              border: 'none',
              backgroundColor: palette.primaryBg,
              color: palette.primaryText,
              fontSize: '14px',
              fontWeight: 600,
              cursor: updating ? 'wait' : 'pointer',
              opacity: updating ? 0.85 : 1,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
            }}
          >
            {updating && <Loader2 size={15} className="animate-spin" />}
            <span>{primaryLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
