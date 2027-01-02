import React from 'react';

interface NativeWebBundleRecoveryPlugin {
  getStatus(): Promise<{ activeSha?: string }>;
  downloadAndStageBundle(opts: { url: string; sha256: string }): Promise<unknown>;
  applyAndReload(): Promise<void>;
}

/**
 * Attempts to pull a newer OTA web bundle from Cloudflare before reloading,
 * so a broken JS bundle in a native shell can self-heal without a new APK.
 */
async function tryOtaRecoveryAndReload(otaBaseUrl?: string): Promise<void> {
  try {
    const capBundle = (window as any)?.Capacitor?.Plugins?.WebBundle as
      | NativeWebBundleRecoveryPlugin
      | undefined;

    if (capBundle && otaBaseUrl) {
      const base = otaBaseUrl.replace(/\/$/, '');
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4000);
      try {
        const res = await fetch(`${base}/downloads/version.json?t=${Date.now()}`, {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (res.ok) {
          const manifest = await res.json();
          const bundleUrlPath = manifest?.bundle_url || manifest?.dist?.url;
          const bundleSha = manifest?.bundle_sha256 || manifest?.dist?.sha256;
          if (bundleUrlPath && bundleSha) {
            const status = await capBundle.getStatus().catch(() => ({ activeSha: '' }));
            if (status?.activeSha !== bundleSha) {
              const bundleUrl = String(bundleUrlPath).startsWith('http')
                ? String(bundleUrlPath)
                : `${base}${String(bundleUrlPath).startsWith('/') ? '' : '/'}${bundleUrlPath}`;
              await capBundle.downloadAndStageBundle({ url: bundleUrl, sha256: String(bundleSha) });
              await capBundle.applyAndReload();
              return;
            }
          }
        }
      } finally {
        clearTimeout(timer);
      }
    }
  } catch {
    // Fall through to standard reload on any network or plugin error
  }

  window.location.reload();
}

export interface AppErrorBoundaryProps {
  children: React.ReactNode;
  appName?: string;
  otaBaseUrl?: string;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

/**
 * Shared React ErrorBoundary with OTA recovery & diagnostics for Geeksman apps.
 */
export class AppErrorBoundary extends React.Component<AppErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: AppErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidMount() {
    if (typeof window !== 'undefined') {
      window.addEventListener('hashchange', this.handleRouteChange);
    }
  }

  componentWillUnmount() {
    if (typeof window !== 'undefined') {
      window.removeEventListener('hashchange', this.handleRouteChange);
    }
  }

  handleRouteChange = () => {
    if (this.state.hasError) {
      this.setState({ hasError: false, error: undefined });
    }
  };

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    const label = this.props.appName || 'App';
    console.error(`[${label} ErrorBoundary caught]:`, error, errorInfo);
  }

  handleGoHome = () => {
    this.setState({ hasError: false, error: undefined });
    if (typeof window !== 'undefined') {
      window.location.hash = '#/';
    }
    void tryOtaRecoveryAndReload(this.props.otaBaseUrl);
  };

  handleReset = () => {
    this.setState({ hasError: false });
    if (this.props.onReset) {
      this.props.onReset();
      return;
    }
    window.location.hash = '#/login';
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      const appName = this.props.appName || 'App';
      return (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100vh',
            backgroundColor: '#F0F2F5',
            padding: '24px',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              padding: '32px 24px',
              maxWidth: '420px',
              width: '100%',
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              border: '1px solid #E2E8F0',
            }}
          >
            <div style={{ fontSize: '44px', marginBottom: '12px' }}>⚠️</div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0F172A', margin: '0 0 8px 0' }}>
              Something went wrong
            </h2>
            <p style={{ fontSize: '0.875rem', color: '#475569', margin: '0 0 12px 0', lineHeight: 1.5 }}>
              {appName} encountered an unexpected error on this screen. Return to Home to continue.
            </p>
            {this.state.error?.message && (
              <div
                style={{
                  fontSize: '0.72rem',
                  fontFamily: 'monospace',
                  color: '#B91C1C',
                  backgroundColor: '#FEF2F2',
                  border: '1px solid #FECACA',
                  borderRadius: '8px',
                  padding: '8px 10px',
                  margin: '0 0 18px 0',
                  wordBreak: 'break-word',
                  textAlign: 'left',
                }}
              >
                {this.state.error.message}
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                type="button"
                data-testid="error-boundary-home-btn"
                onClick={this.handleGoHome}
                style={{
                  backgroundColor: '#0F172A',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '12px 20px',
                  fontSize: '0.92rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  width: '100%',
                }}
              >
                Go to Home
              </button>
              <button
                type="button"
                onClick={this.handleReset}
                style={{
                  backgroundColor: 'transparent',
                  color: '#475569',
                  border: '1px solid #CBD5E1',
                  borderRadius: '10px',
                  padding: '10px 20px',
                  fontSize: '0.88rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                  width: '100%',
                }}
              >
                Sign In Again
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
