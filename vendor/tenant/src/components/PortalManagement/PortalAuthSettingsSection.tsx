import React from 'react';
import { Select } from '@geeksman/core-ui';
import type { NotificationCapabilities, PortalAuthConfig } from '../../types/portal';

interface PortalAuthSettingsSectionProps {
  settings: Record<string, any>;
  authCapabilities?: NotificationCapabilities | null;
  onSettingChange: (key: string, value: any) => void;
}

const DEFAULT_AUTH_CONFIG: PortalAuthConfig = {
  allow_password_login: true,
  allow_otp_login: false,
  otp_channels: [],
  otp_primary_channel: '',
  otp_sms_template_id: '',
  otp_whatsapp_template_name: '',
  otp_expiry_seconds: 600,
};

export const PortalAuthSettingsSection: React.FC<PortalAuthSettingsSectionProps> = ({
  settings,
  authCapabilities,
  onSettingChange,
}) => {
  const authConfig: PortalAuthConfig = {
    ...DEFAULT_AUTH_CONFIG,
    ...(settings?.auth_config || {}),
  };

  const updateAuthConfig = (patch: Partial<PortalAuthConfig>) => {
    onSettingChange('auth_config', { ...authConfig, ...patch });
  };

  const toggleChannel = (ch: 'whatsapp' | 'sms', checked: boolean) => {
    const current = Array.isArray(authConfig.otp_channels) ? authConfig.otp_channels : [];
    const next = checked
      ? Array.from(new Set([...current, ch]))
      : current.filter((c) => c !== ch);
    let nextPrimary = authConfig.otp_primary_channel;
    if (nextPrimary && !next.includes(nextPrimary)) {
      nextPrimary = (next[0] as 'whatsapp' | 'sms') || '';
    } else if (!nextPrimary && next.length > 0) {
      nextPrimary = next[0] as 'whatsapp' | 'sms';
    }
    updateAuthConfig({ otp_channels: next, otp_primary_channel: nextPrimary });
  };

  const waAvailable = Boolean(authCapabilities?.whatsapp_enabled);
  const smsAvailable = Boolean(authCapabilities?.sms_enabled);
  const enabledChannels = Array.isArray(authConfig.otp_channels) ? authConfig.otp_channels : [];

  return (
    <div className="ptl-card" data-testid="portal-auth-otp-settings">
      <div className="ptl-card-head">
        <div>
          <h3 className="ptl-card-title">Authentication &amp; OTP</h3>
          <p className="ptl-card-sub">
            Configure Password and OTP login methods for this portal using your detected WhatsApp &amp; SMS integrations.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <span className="ptl-agent-route-pill">
            WhatsApp: {waAvailable ? 'Connected' : 'Not Configured'}
          </span>
          <span className="ptl-agent-route-pill">
            SMS: {smsAvailable ? 'Connected' : 'Not Configured'}
          </span>
        </div>
      </div>

      <div className="ptl-checkbox-grid" style={{ marginBottom: '1rem' }}>
        <label className="ptl-checkbox-item">
          <input
            id="portal-auth-allow-password"
            type="checkbox"
            checked={authConfig.allow_password_login}
            onChange={(e) => updateAuthConfig({ allow_password_login: e.target.checked })}
          />
          <span>Allow Password Login</span>
        </label>
        <label className="ptl-checkbox-item">
          <input
            id="portal-auth-allow-otp"
            type="checkbox"
            checked={authConfig.allow_otp_login}
            onChange={(e) => updateAuthConfig({ allow_otp_login: e.target.checked })}
          />
          <span>Allow Phone OTP Login</span>
        </label>
      </div>

      {authConfig.allow_otp_login && (
        <div className="ptl-form-grid">
          <div className="ptl-field">
            <label className="ptl-label">Enabled OTP Channels</label>
            <div style={{ display: 'flex', gap: '14px', paddingTop: '6px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
                <input
                  id="portal-auth-ch-whatsapp"
                  type="checkbox"
                  disabled={!waAvailable && !enabledChannels.includes('whatsapp')}
                  checked={enabledChannels.includes('whatsapp')}
                  onChange={(e) => toggleChannel('whatsapp', e.target.checked)}
                />
                Meta WhatsApp
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
                <input
                  id="portal-auth-ch-sms"
                  type="checkbox"
                  disabled={!smsAvailable && !enabledChannels.includes('sms')}
                  checked={enabledChannels.includes('sms')}
                  onChange={(e) => toggleChannel('sms', e.target.checked)}
                />
                SMS Gateway
              </label>
            </div>
          </div>

          <div className="ptl-field">
            <label className="ptl-label">Default Primary Channel</label>
            <Select
              value={authConfig.otp_primary_channel || ''}
              onChange={(val) => updateAuthConfig({ otp_primary_channel: String(val) as 'whatsapp' | 'sms' })}
              options={enabledChannels.map((c) => ({
                value: c,
                label: c === 'whatsapp' ? 'Meta WhatsApp' : 'SMS Gateway',
              }))}
              placeholder="Select Primary Channel"
            />
          </div>

          {enabledChannels.includes('sms') && (
            <div className="ptl-field">
              <label className="ptl-label">SMS DLT Template</label>
              <Select
                value={authConfig.otp_sms_template_id || ''}
                onChange={(val) => updateAuthConfig({ otp_sms_template_id: String(val) })}
                options={(authCapabilities?.sms_templates || []).map((t) => ({
                  value: t.id,
                  label: `${t.name} (${t.dlt_template_id})`,
                }))}
                placeholder="Select SMS Template"
              />
            </div>
          )}

          {enabledChannels.includes('whatsapp') && (
            <div className="ptl-field">
              <label className="ptl-label">Meta WhatsApp OTP Template</label>
              <Select
                value={authConfig.otp_whatsapp_template_name || ''}
                onChange={(val) => updateAuthConfig({ otp_whatsapp_template_name: String(val) })}
                options={(authCapabilities?.whatsapp_templates || []).map((t) => ({
                  value: t.name,
                  label: `${t.name} (${t.language})`,
                }))}
                placeholder="Select WhatsApp Template"
              />
            </div>
          )}

          <div className="ptl-field">
            <label className="ptl-label">OTP Expiry (Seconds)</label>
            <input
              id="portal-auth-otp-expiry"
              className="ptl-input"
              type="number"
              min={60}
              max={1800}
              value={authConfig.otp_expiry_seconds || 600}
              onChange={(e) => updateAuthConfig({ otp_expiry_seconds: Number(e.target.value) || 600 })}
            />
          </div>
        </div>
      )}
    </div>
  );
};
