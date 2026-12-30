import React, { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { getDefaultPortalStoreSettings, getDefaultPortalWebUrl, type PortalDistributionSettings } from '../../utils/portalDistribution';

const WebBrowserBrandLogo: React.FC = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.6" />
    <ellipse cx="12" cy="12" rx="4.5" ry="10" stroke="#2563EB" strokeWidth="1.4" />
    <path d="M2.5 9h19M2.5 15h19" stroke="#2563EB" strokeWidth="1.4" />
    <circle cx="12" cy="12" r="2.2" fill="#3B82F6" />
  </svg>
);

const GooglePlayBrandLogo: React.FC = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M3.6 2.3a1.2 1.2 0 0 0-.6 1.05v17.3c0 .44.23.84.6 1.05l.1.06 9.7-9.7v-.22L3.7 2.24l-.1.06z" fill="#00D2FF" />
    <path d="M16.63 15.23 13.4 12v-.22l3.23-3.23.08.05 3.83 2.18c1.09.62 1.09 1.63 0 2.25l-3.83 2.18-.08.02z" fill="#FFD500" />
    <path d="M16.71 15.21 13.4 11.9 3.6 21.7c.36.38.96.43 1.63.05l11.48-6.54z" fill="#FF3A44" />
    <path d="M16.71 8.59 5.23 2.05C4.56 1.67 3.96 1.72 3.6 2.1l9.8 9.8 3.31-3.31z" fill="#00E676" />
  </svg>
);

const MicrosoftStoreBrandLogo: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="2" y="2" width="9.2" height="9.2" rx="1" fill="#F25022" />
    <rect x="12.8" y="2" width="9.2" height="9.2" rx="1" fill="#7FBA00" />
    <rect x="2" y="12.8" width="9.2" height="9.2" rx="1" fill="#00A4EF" />
    <rect x="12.8" y="12.8" width="9.2" height="9.2" rx="1" fill="#FFB900" />
  </svg>
);

const AppStoreBrandLogo: React.FC = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" fill="#0D96F6" />
    <path d="M12 6.2 7.2 15.2M12 6.2l4.8 9M7 13.6h10" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

const MacLinuxBrandLogo: React.FC = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M16.36 12.65c-.02-2.07 1.69-3.07 1.77-3.12-.97-1.41-2.47-1.6-3-1.63-1.26-.13-2.48.75-3.12.75-.65 0-1.63-.73-2.69-.71-1.37.02-2.65.8-3.35 2.02-1.44 2.5-.37 6.19 1.02 8.21.69.99 1.5 2.1 2.57 2.06 1.04-.04 1.43-.67 2.68-.67 1.24 0 1.6.67 2.68.64 1.12-.02 1.82-1 2.49-2 .8-1.15 1.12-2.27 1.14-2.33-.03-.01-2.17-.83-2.19-3.22z"
      fill="#1E293B"
    />
    <path
      d="M14.3 6.53c.56-.69.95-1.63.84-2.58-.81.03-1.82.54-2.4 1.22-.52.6-.98 1.57-.86 2.49.91.07 1.85-.46 2.42-1.13z"
      fill="#1E293B"
    />
  </svg>
);

export interface PortalDistributionSettingsSectionProps {
  portalCode: string;
  tenantCode?: string;
  settings: Record<string, any>;
  saving?: boolean;
  onSave?: () => void | Promise<void>;
  onSettingChange: (key: string, value: any) => void;
}

export const PortalDistributionSettingsSection: React.FC<PortalDistributionSettingsSectionProps> = ({
  portalCode,
  tenantCode,
  settings,
  saving = false,
  onSave,
  onSettingChange,
}) => {
  const [editing, setEditing] = useState(false);
  const canEditPerCard = Boolean(onSave);
  const dist = ((settings || {}).distribution || {}) as PortalDistributionSettings;
  const defaultWebUrl = getDefaultPortalWebUrl(portalCode, tenantCode);
  const commonWebUrl = getDefaultPortalWebUrl(portalCode);
  const commonStoreDefaults = getDefaultPortalStoreSettings(portalCode);
  const effectiveWebUrl = String(dist.web_url || '').trim() || defaultWebUrl;

  const updateField = (field: keyof PortalDistributionSettings, val: string) => {
    onSettingChange('distribution', {
      ...dist,
      [field]: val,
    });
  };

  return (
    <div className="ptl-card ptl-card-full" data-testid="portal-distribution-settings">
      <div className="ptl-card-head">
        <div>
          <h3 className="ptl-card-title">App Distribution, Web URL &amp; Store Links</h3>
          <p className="ptl-card-sub">
            Configure tenant-specific Web URL (defaults to {defaultWebUrl}; common URL: {commonWebUrl}) and native app store links per platform.
          </p>
        </div>
        <div className="ptl-card-actions">
          <a
            href={effectiveWebUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ptl-btn ptl-btn-secondary ptl-btn-sm"
            style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
          >
            <ExternalLink size={13} />
            Open Web URL
          </a>
          {canEditPerCard && (!editing ? (
            <button
              type="button"
              className="ptl-btn ptl-btn-secondary ptl-btn-sm"
              data-testid="edit-distribution-card-btn"
              onClick={() => setEditing(true)}
            >
              Edit
            </button>
          ) : (
            <>
              <button
                type="button"
                className="ptl-btn ptl-btn-secondary ptl-btn-sm"
                disabled={saving}
                onClick={() => setEditing(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="ptl-btn ptl-btn-primary ptl-btn-sm"
                data-testid="save-distribution-card-btn"
                disabled={saving}
                onClick={async () => {
                  await Promise.resolve(onSave?.());
                  setEditing(false);
                }}
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </>
          ))}
        </div>
      </div>

      <fieldset className="ptl-card-fieldset" disabled={canEditPerCard && !editing}>
        <div
          className="ptl-agent-list"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: '12px',
          }}
        >
          {/* Web App Card */}
          <div className="ptl-agent-card" style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '12px 14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <WebBrowserBrandLogo />
              </div>
              <div>
                <div className="ptl-agent-name">Web App (Browser)</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>Common: {commonWebUrl.replace(/^https?:\/\//, '')}</div>
              </div>
            </div>
            <div className="ptl-field" style={{ width: '100%' }}>
              <label className="ptl-label">Web App URL</label>
              <input
                className="ptl-input"
                data-testid="dist-web-url"
                value={dist.web_url || ''}
                onChange={(e) => updateField('web_url', e.target.value)}
                placeholder={defaultWebUrl}
              />
            </div>
          </div>

          {/* Android Card */}
          <div className="ptl-agent-card" style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '12px 14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <GooglePlayBrandLogo />
              </div>
              <div>
                <div className="ptl-agent-name">Android (Google Play)</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>Play Store package &amp; link</div>
              </div>
            </div>
            <div className="ptl-field" style={{ width: '100%' }}>
              <label className="ptl-label">Package ID</label>
              <input
                className="ptl-input"
                data-testid="dist-android-package-id"
                value={dist.android_package_id || ''}
                onChange={(e) => updateField('android_package_id', e.target.value)}
                placeholder={commonStoreDefaults.android_package_id || 'com.geeksman.customer'}
              />
            </div>
            <div className="ptl-field" style={{ width: '100%' }}>
              <label className="ptl-label">Play Store / APK URL</label>
              <input
                className="ptl-input"
                data-testid="dist-android-store-url"
                value={dist.android_store_url || ''}
                onChange={(e) => updateField('android_store_url', e.target.value)}
                placeholder={commonStoreDefaults.android_store_url || 'https://play.google.com/store/apps/details?id=...'}
              />
            </div>
          </div>

          {/* Windows Card */}
          <div className="ptl-agent-card" style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '12px 14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: '#f0f9ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <MicrosoftStoreBrandLogo />
              </div>
              <div>
                <div className="ptl-agent-name">Windows (Microsoft Store)</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>MSIX Store ID &amp; listing URL</div>
              </div>
            </div>
            <div className="ptl-field" style={{ width: '100%' }}>
              <label className="ptl-label">Microsoft Store App ID</label>
              <input
                className="ptl-input"
                data-testid="dist-ms-store-app-id"
                value={dist.ms_store_app_id || ''}
                onChange={(e) => updateField('ms_store_app_id', e.target.value)}
                placeholder={commonStoreDefaults.ms_store_app_id || '9NBLGGH4NNS1'}
              />
            </div>
            <div className="ptl-field" style={{ width: '100%' }}>
              <label className="ptl-label">Microsoft Store URL</label>
              <input
                className="ptl-input"
                data-testid="dist-ms-store-url"
                value={dist.ms_store_url || ''}
                onChange={(e) => updateField('ms_store_url', e.target.value)}
                placeholder={commonStoreDefaults.ms_store_url || 'https://apps.microsoft.com/detail/...'}
              />
            </div>
          </div>

          {/* iOS Card */}
          <div className="ptl-agent-card" style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '12px 14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <AppStoreBrandLogo />
              </div>
              <div>
                <div className="ptl-agent-name">iOS (App Store)</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>Apple App Store ID &amp; URL</div>
              </div>
            </div>
            <div className="ptl-field" style={{ width: '100%' }}>
              <label className="ptl-label">iOS App Store ID</label>
              <input
                className="ptl-input"
                data-testid="dist-ios-app-id"
                value={dist.ios_app_id || ''}
                onChange={(e) => updateField('ios_app_id', e.target.value)}
                placeholder="1234567890"
              />
            </div>
            <div className="ptl-field" style={{ width: '100%' }}>
              <label className="ptl-label">iOS App Store URL</label>
              <input
                className="ptl-input"
                data-testid="dist-ios-store-url"
                value={dist.ios_store_url || ''}
                onChange={(e) => updateField('ios_store_url', e.target.value)}
                placeholder="https://apps.apple.com/app/id..."
              />
            </div>
          </div>

          {/* macOS & Linux Card */}
          <div className="ptl-agent-card" style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '12px 14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <MacLinuxBrandLogo />
              </div>
              <div>
                <div className="ptl-agent-name">macOS &amp; Linux</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>Desktop installer URLs</div>
              </div>
            </div>
            <div className="ptl-field" style={{ width: '100%' }}>
              <label className="ptl-label">macOS Download / App Store URL</label>
              <input
                className="ptl-input"
                data-testid="dist-macos-download-url"
                value={dist.macos_download_url || ''}
                onChange={(e) => updateField('macos_download_url', e.target.value)}
                placeholder="https://apps.apple.com/... or https://.../app.dmg"
              />
            </div>
            <div className="ptl-field" style={{ width: '100%' }}>
              <label className="ptl-label">Linux Download URL</label>
              <input
                className="ptl-input"
                data-testid="dist-linux-download-url"
                value={dist.linux_download_url || ''}
                onChange={(e) => updateField('linux_download_url', e.target.value)}
                placeholder="https://.../app.AppImage"
              />
            </div>
          </div>
        </div>
      </fieldset>
    </div>
  );
};
