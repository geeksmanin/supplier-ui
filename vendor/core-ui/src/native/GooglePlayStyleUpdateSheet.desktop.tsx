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

function resolveDefaultAppIconUrl(): string {
  if (typeof document === 'undefined') return '/favicon.png';
  const linkEl = document.querySelector(
    'link[rel="apple-touch-icon"], link[rel="icon"], link[rel="shortcut icon"]'
  ) as HTMLLinkElement | null;
  const href = linkEl?.getAttribute('href')?.trim();
  return href || '/favicon.png';
}

const GooglePlayTriangleIcon: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M3.6 2.3C3.2 2.7 3 3.3 3 4.1V19.9C3 20.7 3.2 21.3 3.6 21.7L3.7 21.8L12.6 12.9V12.7V12.5L3.7 3.6L3.6 2.3Z" fill="#4285F4" />
    <path d="M15.6 15.9L12.6 12.9V12.7V12.5L15.6 9.5L15.7 9.6L19.2 11.6C20.2 12.2 20.2 13.1 19.2 13.7L15.7 15.7L15.6 15.9Z" fill="#FBBC04" />
    <path d="M15.7 15.7L12.6 12.7L3.6 21.7C3.9 22 4.5 22.1 5.2 21.7L15.7 15.7Z" fill="#EA4335" />
    <path d="M15.7 9.6L5.2 3.6C4.5 3.2 3.9 3.3 3.6 3.6L12.6 12.7L15.7 9.6Z" fill="#34A853" />
  </svg>
);

export const GooglePlayStyleUpdateSheetDesktop: React.FC<GooglePlayStyleUpdateSheetProps> = ({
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
    const syncTheme = () => setIsDark(detectDarkMode());
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    window.addEventListener('storage', syncTheme);
    return () => {
      observer.disconnect();
      window.removeEventListener('storage', syncTheme);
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
      ? 'A new version has been downloaded for offline use. Update now to apply the latest improvements.'
      : 'To use this app, download the latest version. You can keep using this app while downloading the update.';
  const metaParts = [
    version ? (version.startsWith('v') ? version : `v${version}`) : null,
    sizeLabel || (source === 'ota' ? 'Offline Ready' : null),
    source === 'playstore' ? 'Google Play' : source === 'msstore' ? 'MS Store' : 'OTA Bundle',
  ].filter(Boolean);

  return (
    <div
      data-testid={testId || 'update-available-card-desktop'}
      data-theme-mode={isDark ? 'dark' : 'light'}
      role="dialog"
      aria-label={title || defaultTitle}
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        width: '380px',
        maxWidth: 'calc(100vw - 32px)',
        zIndex: 100020,
        backgroundColor: palette.surface,
        color: palette.textPrimary,
        borderRadius: '20px',
        padding: '16px 18px',
        boxShadow: '0 16px 42px rgba(15, 23, 42, 0.22)',
        border: `1px solid ${palette.border}`,
        boxSizing: 'border-box',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {source === 'playstore' ? (
            <GooglePlayTriangleIcon size={18} />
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
          <span style={{ fontSize: '14px', fontWeight: 600, color: palette.textSecondary }}>{sourceLabel}</span>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close update dialog"
          style={{
            width: 28,
            height: 28,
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
          <X size={18} />
        </button>
      </div>

      <div style={{ fontSize: '18px', fontWeight: 600, color: palette.textPrimary, marginBottom: '6px' }}>
        {title || defaultTitle}
      </div>
      <div style={{ fontSize: '13px', lineHeight: 1.45, color: palette.textSecondary, marginBottom: '14px' }}>
        {description || defaultDescription}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: '11px',
            backgroundColor: palette.iconBg,
            border: `1px solid ${palette.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            flexShrink: 0,
            fontSize: '18px',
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
          <div style={{ fontSize: '14px', fontWeight: 600, color: palette.textPrimary, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {resolvedAppName}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '5px', marginTop: '3px', fontSize: '12px', color: palette.textMuted }}>
            {metaParts.map((part, idx) => (
              <React.Fragment key={`${part}-${idx}`}>
                {idx > 0 && <span>·</span>}
                <span>{part}</span>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      <div style={{ borderTop: `1px solid ${palette.border}`, paddingTop: '10px', marginBottom: '14px' }}>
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
            <div style={{ fontSize: '13.5px', fontWeight: 600, color: palette.textPrimary }}>What&apos;s new</div>
            <div style={{ fontSize: '11.5px', color: palette.textMuted, marginTop: '1px' }}>Last updated {resolvedDate}</div>
          </div>
          {expanded ? <ChevronUp size={16} color={palette.textSecondary} /> : <ChevronDown size={16} color={palette.textSecondary} />}
        </button>

        {expanded && (
          <div
            style={{
              marginTop: '8px',
              padding: '8px 10px',
              borderRadius: '8px',
              backgroundColor: palette.notesBg,
              border: `1px solid ${palette.border}`,
              fontSize: '12px',
              lineHeight: 1.45,
              color: palette.textSecondary,
            }}
          >
            {notes.map((line, i) => (
              <div key={i} style={{ marginBottom: i < notes.length - 1 ? '3px' : 0 }}>
                • {line}
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <button
          type="button"
          onClick={onDismiss}
          style={{
            flex: 1,
            height: '38px',
            borderRadius: '999px',
            border: `1px solid ${palette.secondaryBorder}`,
            backgroundColor: 'transparent',
            color: palette.secondaryText,
            fontSize: '13.5px',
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
            height: '38px',
            borderRadius: '999px',
            border: 'none',
            backgroundColor: palette.primaryBg,
            color: palette.primaryText,
            fontSize: '13.5px',
            fontWeight: 600,
            cursor: updating ? 'wait' : 'pointer',
            opacity: updating ? 0.85 : 1,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
          }}
        >
          {updating && <Loader2 size={14} className="animate-spin" />}
          <span>{primaryLabel}</span>
        </button>
      </div>
    </div>
  );
};
