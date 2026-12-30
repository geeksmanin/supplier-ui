import React, { useState } from 'react';
import { ExternalLink, Globe, Smartphone, Monitor } from 'lucide-react';
import { getDefaultPortalWebUrl, type PortalDistributionSettings } from '../../utils/portalDistribution';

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
            Configure tenant-specific Web URL (defaults to .business. URL) and native app store links for Android, Windows, iOS, macOS, and Linux.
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
        <div className="ptl-field-grid">
          <div className="ptl-field">
            <label className="ptl-label" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Globe size={13} /> Web App URL (defaults to .business. URL)
            </label>
            <input
              className="ptl-input"
              data-testid="dist-web-url"
              value={dist.web_url || ''}
              onChange={(e) => updateField('web_url', e.target.value)}
              placeholder={defaultWebUrl}
            />
          </div>

          <div className="ptl-field">
            <label className="ptl-label" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Smartphone size={13} /> Android Package ID (Google Play)
            </label>
            <input
              className="ptl-input"
              data-testid="dist-android-package-id"
              value={dist.android_package_id || ''}
              onChange={(e) => updateField('android_package_id', e.target.value)}
              placeholder="com.geeksman.customer"
            />
          </div>

          <div className="ptl-field">
            <label className="ptl-label">Android Play Store / APK URL</label>
            <input
              className="ptl-input"
              data-testid="dist-android-store-url"
              value={dist.android_store_url || ''}
              onChange={(e) => updateField('android_store_url', e.target.value)}
              placeholder="https://play.google.com/store/apps/details?id=..."
            />
          </div>

          <div className="ptl-field">
            <label className="ptl-label" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Monitor size={13} /> Microsoft Store App ID (Windows)
            </label>
            <input
              className="ptl-input"
              data-testid="dist-ms-store-app-id"
              value={dist.ms_store_app_id || ''}
              onChange={(e) => updateField('ms_store_app_id', e.target.value)}
              placeholder="9NBLGGH4NNS1"
            />
          </div>

          <div className="ptl-field">
            <label className="ptl-label">Microsoft Store URL (Windows)</label>
            <input
              className="ptl-input"
              data-testid="dist-ms-store-url"
              value={dist.ms_store_url || ''}
              onChange={(e) => updateField('ms_store_url', e.target.value)}
              placeholder="https://apps.microsoft.com/detail/..."
            />
          </div>

          <div className="ptl-field">
            <label className="ptl-label">iOS App Store ID</label>
            <input
              className="ptl-input"
              data-testid="dist-ios-app-id"
              value={dist.ios_app_id || ''}
              onChange={(e) => updateField('ios_app_id', e.target.value)}
              placeholder="1234567890"
            />
          </div>

          <div className="ptl-field">
            <label className="ptl-label">iOS App Store URL</label>
            <input
              className="ptl-input"
              data-testid="dist-ios-store-url"
              value={dist.ios_store_url || ''}
              onChange={(e) => updateField('ios_store_url', e.target.value)}
              placeholder="https://apps.apple.com/app/id..."
            />
          </div>

          <div className="ptl-field">
            <label className="ptl-label">macOS Download / App Store URL</label>
            <input
              className="ptl-input"
              data-testid="dist-macos-download-url"
              value={dist.macos_download_url || ''}
              onChange={(e) => updateField('macos_download_url', e.target.value)}
              placeholder="https://apps.apple.com/... or https://.../app.dmg"
            />
          </div>

          <div className="ptl-field">
            <label className="ptl-label">Linux Download URL (AppImage / Snap)</label>
            <input
              className="ptl-input"
              data-testid="dist-linux-download-url"
              value={dist.linux_download_url || ''}
              onChange={(e) => updateField('linux_download_url', e.target.value)}
              placeholder="https://.../app.AppImage"
            />
          </div>
        </div>
      </fieldset>
    </div>
  );
};
