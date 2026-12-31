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

const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const DIST_DOWNLOADS = path.join(DIST_DIR, 'downloads');
const TEMP_ZIP_PATH = path.join(DIST_DOWNLOADS, 'dist.tmp.zip');
const PRECACHE_MANIFEST_PATH = path.join(DIST_DOWNLOADS, 'precache-manifest.json');
const DIST_VERSION_JSON = path.join(DIST_DOWNLOADS, 'version.json');
const PUBLIC_VERSION_JSON = path.join(ROOT_DIR, 'public', 'downloads', 'version.json');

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

function main() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error('[pack-dist] dist/ directory not found. Run vite build first.');
    process.exit(1);
  }

  fs.mkdirSync(DIST_DOWNLOADS, { recursive: true });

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

  // 1b. Stamp dist/sw.js CACHE_NAME and dist/index.html meta tag with a deterministic build hash
  // so every deploy triggers background Service Worker precaching and UpdateBanner automatically.
  const distIndexPath = path.join(DIST_DIR, 'index.html');
  const distSwPath = path.join(DIST_DIR, 'sw.js');
  const hashInput = [
    fs.existsSync(distIndexPath) ? fs.readFileSync(distIndexPath, 'utf8') : '',
    ...listDistFiles(DIST_DIR).sort(),
  ].join('|');
  const buildHash = crypto.createHash('sha256').update(hashInput).digest('hex').slice(0, 8);
  let stampedVersion = `v1.0.0-${buildHash}`;

  if (fs.existsSync(distSwPath)) {
    let swSrc = fs.readFileSync(distSwPath, 'utf8');
    const baseMatch = swSrc.match(/CACHE_NAME\s*=\s*['"]([^'"]+)['"]/);
    const baseName = baseMatch ? baseMatch[1].replace(/-[a-f0-9]{8}$/, '') : 'samvad-v1.0.927';
    const nextCacheName = `${baseName}-${buildHash}`;
    stampedVersion = nextCacheName.replace(/^samvad-/, '');
    swSrc = swSrc.replace(/CACHE_NAME\s*=\s*['"][^'"]+['"]/, `CACHE_NAME = '${nextCacheName}'`);
    fs.writeFileSync(distSwPath, swSrc, 'utf8');
  }

  if (fs.existsSync(distIndexPath)) {
    let htmlSrc = fs.readFileSync(distIndexPath, 'utf8');
    const metaTag = `<meta name="app-bundle-version" content="${stampedVersion}" />`;
    if (htmlSrc.includes('name="app-bundle-version"')) {
      htmlSrc = htmlSrc.replace(/<meta\s+name="app-bundle-version"[^>]*>/i, metaTag);
    } else {
      htmlSrc = htmlSrc.replace('</head>', `  ${metaTag}\n  </head>`);
    }
    fs.writeFileSync(distIndexPath, htmlSrc, 'utf8');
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

  const updatedMeta = {
    ...versionMeta,
    web_version: stampedVersion,
    bundle_filename: bundleFilename,
    bundle_url: `/downloads/${bundleFilename}`,
    manifest_url: '/downloads/precache-manifest.json',
    bundle_sha256: sha256,
    bundle_size: sizeBytes,
    built_at: new Date().toISOString(),
  };

  // Exclude /index.html because Cloudflare Pages returns a 308 redirect (/index.html -> /),
  // which causes Chrome ServiceWorker navigation to fail with ERR_FAILED if cached as redirected.
  const precacheFiles = ['/', ...listDistFiles(DIST_DIR).filter((p) => p !== '/' && p !== '/index.html')];
  fs.writeFileSync(
    PRECACHE_MANIFEST_PATH,
    JSON.stringify({ version: stampedVersion, sha256, files: precacheFiles }, null, 2) + '\n',
    'utf8'
  );
  fs.writeFileSync(DIST_VERSION_JSON, JSON.stringify(updatedMeta, null, 2) + '\n', 'utf8');
  console.log(
    `📦 [pack-dist] Created dist/downloads/${bundleFilename} (${(sizeBytes / (1024 * 1024)).toFixed(2)} MB, sha256=${shortSha}, ${precacheFiles.length} precache entries)`
  );
}

main();
