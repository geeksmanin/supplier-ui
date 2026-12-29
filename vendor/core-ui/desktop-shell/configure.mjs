import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const configArg = process.argv[2] || 'desktop-shell.config.json';
const cwdConfigPath = path.resolve(process.cwd(), configArg);
const localConfigPath = path.resolve(__dirname, configArg);
const configPath = fs.existsSync(cwdConfigPath) ? cwdConfigPath : localConfigPath;

if (!fs.existsSync(configPath)) {
  console.error(`Config file not found: ${cwdConfigPath} (or ${localConfigPath})`);
  process.exit(1);
}

const cfg = JSON.parse(fs.readFileSync(configPath, 'utf8'));

const tauriConf = {
  $schema: 'https://schema.tauri.app/config/2',
  productName: cfg.productName,
  version: cfg.version,
  identifier: cfg.identifier,
  build: {
    beforeDevCommand: '',
    devUrl: cfg.devUrl || 'http://localhost:5173',
    beforeBuildCommand: '',
    frontendDist: cfg.frontendDist || '../../dist',
  },
  app: {
    windows: [
      {
        label: 'main',
        create: false,
        title: cfg.window?.title || cfg.productName,
        ...(cfg.liveUrl ? { url: cfg.liveUrl } : {}),
        width: cfg.window?.width || 1280,
        height: cfg.window?.height || 800,
        minWidth: cfg.window?.minWidth || 900,
        minHeight: cfg.window?.minHeight || 600,
        resizable: true,
      },
    ],
    security: {
      csp: null,
    },
  },
  bundle: {
    active: true,
    targets: ['nsis'],
    icon: [
      'icons/32x32.png',
      'icons/128x128.png',
      'icons/128x128@2x.png',
      'icons/icon.icns',
      'icons/icon.ico',
    ],
  },
};

const tauriConfPath = path.join(__dirname, 'src-tauri', 'tauri.conf.json');
fs.mkdirSync(path.dirname(tauriConfPath), { recursive: true });
fs.writeFileSync(tauriConfPath, JSON.stringify(tauriConf, null, 2) + '\n');

const forcedTenant = String(cfg.tenant || cfg.forceTenant || cfg.defaultTenant || '')
  .trim()
  .toLowerCase();
const runtimeConfig = {
  productName: cfg.productName || '',
  version: cfg.version || '1.0.0',
  identifier: cfg.identifier || '',
  tenant: forcedTenant,
  lockTenant: Boolean(cfg.lockTenant ?? forcedTenant),
  apiBaseUrl: cfg.apiBaseUrl || '',
};
const runtimeConfPath = path.join(__dirname, 'src-tauri', 'desktop-runtime-config.json');
fs.writeFileSync(runtimeConfPath, JSON.stringify(runtimeConfig, null, 2) + '\n');

const escapeXml = (s) =>
  String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const msix = cfg.msix || {};
const appExecutable = 'geeksman-desktop-shell.exe';

const appxManifest = `<?xml version="1.0" encoding="utf-8"?>
<Package
  xmlns="http://schemas.microsoft.com/appx/manifest/foundation/windows10"
  xmlns:uap="http://schemas.microsoft.com/appx/manifest/uap/windows10"
  xmlns:rescap="http://schemas.microsoft.com/appx/manifest/foundation/windows10/restrictedcapabilities"
  IgnorableNamespaces="uap rescap">
  <Identity
    Name="${escapeXml(msix.identityName || cfg.identifier)}"
    Publisher="${escapeXml(msix.publisher || 'CN=REPLACE_WITH_PARTNER_CENTER_PUBLISHER_ID')}"
    Version="${escapeXml(cfg.version)}.0" />
  <Properties>
    <DisplayName>${escapeXml(cfg.productName)}</DisplayName>
    <PublisherDisplayName>${escapeXml(msix.publisherDisplayName || 'Geeksman Softwares (OPC) Private Limited')}</PublisherDisplayName>
    <Logo>Assets\\StoreLogo.png</Logo>
  </Properties>
  <Dependencies>
    <TargetDeviceFamily Name="Windows.Desktop" MinVersion="10.0.17763.0" MaxVersionTested="10.0.22621.0" />
  </Dependencies>
  <Resources>
    <Resource Language="en-us" />
  </Resources>
  <Applications>
    <Application Id="App" Executable="${escapeXml(appExecutable)}" EntryPoint="Windows.FullTrustApplication">
      <uap:VisualElements
        DisplayName="${escapeXml(cfg.productName)}"
        Description="${escapeXml(msix.description || cfg.productName)}"
        BackgroundColor="transparent"
        Square150x150Logo="Assets\\Square150x150Logo.png"
        Square44x44Logo="Assets\\Square44x44Logo.png">
        <uap:DefaultTile Wide310x150Logo="Assets\\Wide310x150Logo.png" />
      </uap:VisualElements>
    </Application>
  </Applications>
  <Capabilities>
    <rescap:Capability Name="runFullTrust" />
    <Capability Name="internetClient" />
  </Capabilities>
</Package>
`;

const msixDir = path.join(__dirname, 'src-tauri', 'msix');
fs.mkdirSync(msixDir, { recursive: true });
fs.writeFileSync(path.join(msixDir, 'AppxManifest.xml'), appxManifest);

const appbundleOrigins = [
  'appbundle://*',
  'http://appbundle.localhost/*',
  'https://appbundle.localhost/*',
];
const remoteUrls = Array.from(new Set([...appbundleOrigins, ...(cfg.allowedDomains || [])]));

const capabilities = {
  $schema: '../gen/schemas/desktop-schema.json',
  identifier: 'default',
  description: 'Default capabilities for Geeksman Desktop Shell',
  windows: ['main'],
  remote: { urls: remoteUrls },
  permissions: [
    'core:default',
    'dialog:default',
    'fs:default',
    'notification:default',
    'shell:default',
    'sql:default',
    'sql:allow-load',
    'sql:allow-execute',
    'sql:allow-select',
    'sql:allow-close',
  ],
};

const capPath = path.join(__dirname, 'src-tauri', 'capabilities', 'default.json');
fs.mkdirSync(path.dirname(capPath), { recursive: true });
fs.writeFileSync(capPath, JSON.stringify(capabilities, null, 2) + '\n');

console.log(`Configured Tauri shell for "${cfg.productName}" (${cfg.identifier})`);
