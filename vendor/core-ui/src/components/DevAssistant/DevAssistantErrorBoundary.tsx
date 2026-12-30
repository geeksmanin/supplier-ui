import React from 'react';
import { recordCrashEntry } from '../../utils/crashLogger';
import { DevAssistantLogo } from './DevAssistantLogo';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class DevAssistantErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected application crash',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    recordCrashEntry({
      kind: 'crash',
      message: `${error?.name || 'Error'}: ${error?.message || 'React render crash'}`,
      stack: error?.stack,
      componentStack: info?.componentStack || undefined,
      source: 'ReactErrorBoundary',
    });
  }

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0F172A',
          color: '#F8FAFC',
          padding: '24px',
        }}
      >
        <div
          style={{
            maxWidth: '480px',
            width: '100%',
            background: '#1E293B',
            border: '1px solid #334155',
            borderRadius: '16px',
            padding: '24px',
            boxShadow: '0 20px 50px rgba(0,0,0,0.4)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <DevAssistantLogo size={44} />
            <div>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>Application Crash Captured</h2>
              <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#94A3B8' }}>
                Logged to Dev Assistant (Ctrl+Shift+G)
              </p>
            </div>
          </div>
          <div
            style={{
              padding: '10px 12px',
              borderRadius: '8px',
              background: 'rgba(239,68,68,0.14)',
              border: '1px solid rgba(239,68,68,0.35)',
              color: '#FCA5A5',
              fontSize: '12px',
              fontFamily: 'monospace',
              marginBottom: '16px',
              wordBreak: 'break-word',
            }}
          >
            {this.state.errorMessage}
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={() => {
                window.dispatchEvent(new CustomEvent('open-dev-assistant', { detail: { tab: 'crashes' } }));
              }}
              style={{
                flex: 1,
                padding: '9px 14px',
                borderRadius: '8px',
                border: '1px solid #475569',
                background: '#334155',
                color: '#F8FAFC',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Inspect in Dev Assistant
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                flex: 1,
                padding: '9px 14px',
                borderRadius: '8px',
                border: 'none',
                background: '#008069',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Reload App
            </button>
          </div>
        </div>
      </div>
    );
  }
}
