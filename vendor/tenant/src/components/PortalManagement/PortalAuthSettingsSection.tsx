import React, { useState } from 'react';
import { Select } from '@geeksman/core-ui';
import type { NotificationCapabilities, PortalAuthConfig } from '../../types/portal';

interface PortalAuthSettingsSectionProps {
  settings: Record<string, any>;
  authCapabilities?: NotificationCapabilities | null;
  saving?: boolean;
  onSave?: () => void | Promise<void>;
  onSettingChange: (key: string, value: any) => void;
}

const DEFAULT_AUTH_CONFIG: PortalAuthConfig = {
  allow_password_login: true,
  allow_otp_login: false,
  allow_signup: false,
  require_otp_on_signup: false,
  require_profile_completion: true,
  prompt_password_setup_after_otp: false,
  otp_channels: [],
  otp_primary_channel: '',
  otp_sms_template_id: '',
  otp_whatsapp_template_name: '',
  otp_expiry_seconds: 600,
};

const cardTileStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  padding: '10px',
  borderRadius: '10px',
  border: '1px solid var(--color-border)',
  backgroundColor: 'var(--color-surface)',
};

export const PortalAuthSettingsSection: React.FC<PortalAuthSettingsSectionProps> = ({
  settings,
  authCapabilities,
  saving = false,
  onSave,
  onSettingChange,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const canEditPerCard = Boolean(onSave);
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
            Password and OTP login channels for this portal.
          </p>
        </div>
        {canEditPerCard && (
          <div className="ptl-card-actions">
            {!isEditing ? (
              <button
                type="button"
                className="ptl-btn ptl-btn-secondary ptl-btn-sm"
                data-testid="edit-auth-card-btn"
                onClick={() => setIsEditing(true)}
              >
                Edit
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="ptl-btn ptl-btn-secondary ptl-btn-sm"
                  disabled={saving}
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="ptl-btn ptl-btn-primary ptl-btn-sm"
                  data-testid="save-auth-card-btn"
                  disabled={saving}
                  onClick={async () => {
                    await Promise.resolve(onSave?.());
                    setIsEditing(false);
                  }}
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <fieldset className="ptl-card-fieldset" disabled={canEditPerCard && !isEditing}>
      {/* Login Method Toggle Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '8px',
          marginBottom: (authConfig.allow_otp_login || authConfig.require_otp_on_signup) ? '0.65rem' : 0,
        }}
      >
        <label className="ptl-checkbox-item" style={{ margin: 0 }}>
          <input
            id="portal-auth-allow-password"
            type="checkbox"
            checked={authConfig.allow_password_login}
            onChange={(e) => updateAuthConfig({ allow_password_login: e.target.checked })}
          />
          <span>Allow Password Login</span>
        </label>
        <label className="ptl-checkbox-item" style={{ margin: 0 }}>
          <input
            id="portal-auth-allow-otp"
            type="checkbox"
            checked={authConfig.allow_otp_login}
            onChange={(e) => updateAuthConfig({ allow_otp_login: e.target.checked })}
          />
          <span>Allow Phone OTP Login</span>
        </label>
        <label className="ptl-checkbox-item" style={{ margin: 0 }}>
          <input
            id="portal-auth-allow-signup"
            type="checkbox"
            checked={Boolean(authConfig.allow_signup)}
            onChange={(e) => updateAuthConfig({ allow_signup: e.target.checked })}
          />
          <span>Allow Customer Sign Up</span>
        </label>
        {authConfig.allow_signup && (
          <label className="ptl-checkbox-item" style={{ margin: 0 }}>
            <input
              id="portal-auth-require-otp-signup"
              type="checkbox"
              checked={Boolean(authConfig.require_otp_on_signup)}
              onChange={(e) => updateAuthConfig({ require_otp_on_signup: e.target.checked })}
            />
            <span>Require OTP Verification on Sign Up</span>
          </label>
        )}
        <label className="ptl-checkbox-item" style={{ margin: 0 }}>
          <input
            id="portal-auth-require-profile"
            type="checkbox"
            checked={authConfig.require_profile_completion !== false}
            onChange={(e) => updateAuthConfig({ require_profile_completion: e.target.checked })}
          />
          <span>Require Profile Completion</span>
        </label>
        <label className="ptl-checkbox-item" style={{ margin: 0 }}>
          <input
            id="portal-auth-prompt-password-otp"
            type="checkbox"
            checked={Boolean(authConfig.prompt_password_setup_after_otp)}
            onChange={(e) => updateAuthConfig({ prompt_password_setup_after_otp: e.target.checked })}
          />
          <span>Prompt Password Setup After OTP</span>
        </label>
      </div>

      {(authConfig.allow_otp_login || authConfig.require_otp_on_signup) && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {/* Integration Channel Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: '8px',
            }}
          >
            {/* SMS Gateway Card */}
            <div style={cardTileStyle} data-testid="portal-auth-card-sms">
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '6px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer', color: '#0f172a' }}>
                  <input
                    id="portal-auth-ch-sms"
                    type="checkbox"
                    disabled={!smsAvailable && !enabledChannels.includes('sms')}
                    checked={enabledChannels.includes('sms')}
                    onChange={(e) => toggleChannel('sms', e.target.checked)}
                  />
                  <span>SMS Gateway</span>
                </label>
                <span
                  data-testid="portal-auth-sms-status"
                  className={`ptl-status-pill ${smsAvailable ? 'ptl-status-pill--connected' : 'ptl-status-pill--unconfigured'}`}
                >
                  {smsAvailable ? 'Connected' : 'Not Configured'}
                </span>
              </div>
              {enabledChannels.includes('sms') && (
                <div className="ptl-field" style={{ margin: 0 }}>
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
            </div>

            {/* Meta WhatsApp Card */}
            <div style={cardTileStyle} data-testid="portal-auth-card-whatsapp">
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '6px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer', color: '#0f172a' }}>
                  <input
                    id="portal-auth-ch-whatsapp"
                    type="checkbox"
                    disabled={!waAvailable && !enabledChannels.includes('whatsapp')}
                    checked={enabledChannels.includes('whatsapp')}
                    onChange={(e) => toggleChannel('whatsapp', e.target.checked)}
                  />
                  <span>Meta WhatsApp</span>
                </label>
                <span
                  data-testid="portal-auth-whatsapp-status"
                  className={`ptl-status-pill ${waAvailable ? 'ptl-status-pill--connected' : 'ptl-status-pill--unconfigured'}`}
                >
                  {waAvailable ? 'Connected' : 'Not Configured'}
                </span>
              </div>
              {enabledChannels.includes('whatsapp') && (
                <div className="ptl-field" style={{ margin: 0 }}>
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
            </div>
          </div>

          {/* Primary Channel & Expiry Card */}
          <div
            style={{
              ...cardTileStyle,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '8px',
            }}
          >
            <div className="ptl-field" style={{ margin: 0 }}>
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

            <div className="ptl-field" style={{ margin: 0 }}>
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
        </div>
      )}
      </fieldset>
    </div>
  );
};
