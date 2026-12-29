/**
 * pack-dist.cjs
 *
 * Packages the built `dist/` directory (excluding `downloads/`) into `dist/downloads/dist.zip`,
 * removes `.apk` files from `dist/downloads/` (APKs are distributed via Play Store),
 * and writes bundle metadata (`bundle_url`, `bundle_sha256`, `bundle_size`, `built_at`)
 * into `dist/downloads/version.json`.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const ROOT_DIR = process.cwd();
const distArgIdx = process.argv.indexOf('--dist');
const distArg = distArgIdx !== -1 && process.argv[distArgIdx + 1] ? process.argv[distArgIdx + 1] : 'dist';
const DIST_DIR = path.resolve(ROOT_DIR, distArg);
const DIST_DOWNLOADS = path.join(DIST_DIR, 'downloads');
const TEMP_ZIP_PATH = path.join(DIST_DOWNLOADS, 'dist.tmp.zip');
const PRECACHE_MANIFEST_PATH = path.join(DIST_DOWNLOADS, 'precache-manifest.json');
const DIST_VERSION_JSON = path.join(DIST_DOWNLOADS, 'version.json');
const PUBLIC_VERSION_JSON = path.join(ROOT_DIR, 'public', 'downloads', 'version.json');
const PKG_JSON_PATH = path.join(ROOT_DIR, 'package.json');

function listDistFiles(dir, baseDir = dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = path.relative(baseDir, full).replace(/\\/g, '/');
    if (rel === 'downloads' || rel.startsWith('downloads/')) continue;
    if (entry.isDirectory()) {
      results.push(...listDistFiles(full, baseDir));
    } else if (entry.isFile()) {
      results.push('/' + rel);
    }
  }
  return results;
}

function gitOut(cwd, args) {
  try {
    return execFileSync('git', ['-C', cwd, ...args], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return '';
  }
}

function stampDistServiceWorker(distDir, buildTimestamp) {
  const swDistPath = path.join(distDir, 'sw.js');
  if (!fs.existsSync(swDistPath)) return null;
  try {
    const swText = fs.readFileSync(swDistPath, 'utf8');
    const regex = /(CACHE_NAME\s*=\s*['"][^'"]*?)(v?\d+\.\d+\.\d+(?:-[a-zA-Z0-9._-]+)?)(['"])/;
    const m = swText.match(regex);
    if (!m) return null;
    const prefix = m[2].startsWith('v') ? 'v' : '';
    const nextVer = `${prefix}1.0.${buildTimestamp}`;
    const updated = swText.replace(regex, `$1${nextVer}$3`);
    fs.writeFileSync(swDistPath, updated, 'utf8');
    return nextVer.startsWith('v') ? nextVer : `v${nextVer}`;
  } catch {
    return null;
  }
}

function readPeerManifest(rootDir) {
  const manifestPath = path.join(rootDir, 'vendor', '.vendor-manifest.json');
  if (fs.existsSync(manifestPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      if (parsed && parsed.peers && typeof parsed.peers === 'object') {
        return parsed.peers;
      }
    } catch {}
  }
  return {};
}

function main() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error('[pack-dist] dist/ directory not found. Run vite build first.');
    process.exit(1);
  }

  fs.mkdirSync(DIST_DOWNLOADS, { recursive: true });

  // 0. Sync shared sw-core.js and _headers into dist/ (and public/ if present)
  const swCoreSrc = path.join(__dirname, 'sw-core.js');
  if (fs.existsSync(swCoreSrc)) {
    fs.copyFileSync(swCoreSrc, path.join(DIST_DIR, 'sw-core.js'));
    const publicDir = path.join(ROOT_DIR, 'public');
    if (fs.existsSync(publicDir)) {
      fs.copyFileSync(swCoreSrc, path.join(publicDir, 'sw-core.js'));
    }
  }
  const headersSrc = path.join(__dirname, '_headers');
  if (fs.existsSync(headersSrc)) {
    fs.copyFileSync(headersSrc, path.join(DIST_DIR, '_headers'));
  }

  // 0.5 Stamp dist/sw.js with a monotonic Unix timestamp so git sw.js never needs bump commits
  const buildTimestamp = Math.floor(Date.now() / 1000);
  const stampedSwVersion = stampDistServiceWorker(DIST_DIR, buildTimestamp);

  let webVersion = stampedSwVersion || `v1.0.${buildTimestamp}`;
  if (!stampedSwVersion) {
    for (const swCandidate of [
      path.join(DIST_DIR, 'sw.js'),
      path.join(ROOT_DIR, 'public', 'sw.js'),
      path.join(ROOT_DIR, 'packages', 'app', 'public', 'sw.js'),
    ]) {
      if (fs.existsSync(swCandidate)) {
        try {
          const swText = fs.readFileSync(swCandidate, 'utf8');
          const m = swText.match(/CACHE_NAME\s*=\s*['"][^'"]*?(v?\d+\.\d+\.\d+(?:-[a-zA-Z0-9._-]+)?)['"]/);
          if (m && m[1]) {
            webVersion = m[1].startsWith('v') ? m[1] : `v${m[1]}`;
            break;
          }
        } catch {}
      }
    }
  }

  // 0.6 Stamp dist/index.html with <meta name="app-bundle-version"> so running apps know their exact bundle version
  const indexHtmlPath = path.join(DIST_DIR, 'index.html');
  if (fs.existsSync(indexHtmlPath)) {
    try {
      let htmlSrc = fs.readFileSync(indexHtmlPath, 'utf8');
      const metaTag = `<meta name="app-bundle-version" content="${webVersion}" />`;
      if (htmlSrc.includes('name="app-bundle-version"')) {
        htmlSrc = htmlSrc.replace(/<meta\s+name="app-bundle-version"[^>]*>/i, metaTag);
      } else if (htmlSrc.includes('</head>')) {
        htmlSrc = htmlSrc.replace('</head>', `  ${metaTag}\n  </head>`);
      }
      fs.writeFileSync(indexHtmlPath, htmlSrc, 'utf8');
    } catch {}
  }

  // 1. Remove APK binaries and any old dist*.zip bundles from dist/downloads
  for (const entry of fs.readdirSync(DIST_DOWNLOADS)) {
    const lower = entry.toLowerCase();
    if (lower.endsWith('.apk') || (lower.startsWith('dist') && lower.endsWith('.zip'))) {
      fs.unlinkSync(path.join(DIST_DOWNLOADS, entry));
      if (lower.endsWith('.apk')) {
        console.log(`🗑️  [pack-dist] Excluded ${entry} from dist/downloads/`);
      }
    }
  }

  // 2. Zip everything in dist/ except downloads/
  try {
    execFileSync('zip', ['-r', '-q', TEMP_ZIP_PATH, '.', '-x', 'downloads/*'], {
      cwd: DIST_DIR,
      stdio: 'inherit',
    });
  } catch {
    // Fallback to Python zipfile if `zip` binary is unavailable
    execFileSync(
      'python3',
      [
        '-c',
        `
import os, zipfile
dist_dir = ${JSON.stringify(DIST_DIR)}
out_zip = ${JSON.stringify(TEMP_ZIP_PATH)}
with zipfile.ZipFile(out_zip, 'w', zipfile.ZIP_DEFLATED) as zf:
    for root, dirs, files in os.walk(dist_dir):
        rel_root = os.path.relpath(root, dist_dir)
        if rel_root == 'downloads' or rel_root.startswith('downloads' + os.sep):
            continue
        for f in files:
            full = os.path.join(root, f)
            arc = os.path.relpath(full, dist_dir)
            zf.write(full, arc)
`,
      ],
      { stdio: 'inherit' }
    );
  }

  const zipBuf = fs.readFileSync(TEMP_ZIP_PATH);
  const sha256 = crypto.createHash('sha256').update(zipBuf).digest('hex');
  const shortSha = sha256.slice(0, 12);
  const bundleFilename = `dist-${shortSha}.zip`;
  const finalZipPath = path.join(DIST_DOWNLOADS, bundleFilename);
  fs.renameSync(TEMP_ZIP_PATH, finalZipPath);
  const sizeBytes = zipBuf.length;

  // 3. Merge bundle metadata into dist/downloads/version.json
  let versionMeta = {};
  for (const candidate of [DIST_VERSION_JSON, PUBLIC_VERSION_JSON]) {
    if (fs.existsSync(candidate)) {
      try {
        versionMeta = JSON.parse(fs.readFileSync(candidate, 'utf8'));
        break;
      } catch {}
    }
  }

  let pkgVersion = '1.0.0';
  try {
    pkgVersion = JSON.parse(fs.readFileSync(PKG_JSON_PATH, 'utf8')).version || pkgVersion;
  } catch {}

  const appCommit = gitOut(ROOT_DIR, ['rev-parse', '--short', 'HEAD']);
  const appBranch = gitOut(ROOT_DIR, ['rev-parse', '--abbrev-ref', 'HEAD']);
  const peers = readPeerManifest(ROOT_DIR);

  let desktopMeta = {};
  for (const cfgCandidate of [
    path.join(ROOT_DIR, 'desktop-shell.config.json'),
    path.resolve(ROOT_DIR, '../../desktop-shell.config.json'),
  ]) {
    if (fs.existsSync(cfgCandidate)) {
      try {
        const dCfg = JSON.parse(fs.readFileSync(cfgCandidate, 'utf8'));
        if (dCfg.version) desktopMeta.desktop_version = String(dCfg.version);
        if (dCfg.msix?.storeId) desktopMeta.ms_store_id = String(dCfg.msix.storeId);
        if (dCfg.msix?.storeDeepLink) desktopMeta.ms_store_deep_link = String(dCfg.msix.storeDeepLink);
        if (dCfg.msix?.webStoreUrl) desktopMeta.ms_store_web_url = String(dCfg.msix.webStoreUrl);
        break;
      } catch {}
    }
  }

  const updatedMeta = {
    ...versionMeta,
    ...desktopMeta,
    web_version: webVersion,
    build_number: buildTimestamp,
    commit: appCommit || versionMeta.commit || '',
    branch: appBranch || versionMeta.branch || '',
    peers: Object.keys(peers).length > 0 ? peers : (versionMeta.peers || {}),
    bundle_filename: bundleFilename,
    bundle_url: `/downloads/${bundleFilename}`,
    manifest_url: '/downloads/precache-manifest.json',
    bundle_sha256: sha256,
    bundle_size: sizeBytes,
    built_at: new Date().toISOString(),
  };

  const precacheFiles = ['/', ...listDistFiles(DIST_DIR).filter((p) => p !== '/')];
  fs.writeFileSync(
    PRECACHE_MANIFEST_PATH,
    JSON.stringify({ version: webVersion, sha256, files: precacheFiles }, null, 2) + '\n',
    'utf8'
  );
  fs.writeFileSync(DIST_VERSION_JSON, JSON.stringify(updatedMeta, null, 2) + '\n', 'utf8');
  console.log(
    `📦 [pack-dist] Created dist/downloads/${bundleFilename} (${(sizeBytes / (1024 * 1024)).toFixed(2)} MB, sha256=${shortSha}, ${precacheFiles.length} precache entries)`
  );
}

main();
