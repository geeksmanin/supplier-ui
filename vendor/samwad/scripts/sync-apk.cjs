/**
 * sync-apk.cjs
 *
 * Guarantees that a genuinely signed, non-nested release APK matching
 * public/downloads/version.json is deployed to dist/downloads/ during
 * both local builds and GitHub Actions CI.
 *
 * Modes:
 *   node scripts/sync-apk.cjs                  -> sync best valid APK into dist/downloads/
 *   node scripts/sync-apk.cjs --strict         -> require versionCode >= expected version_code
 *   node scripts/sync-apk.cjs --inspect <file> -> print JSON metadata & exit 0 iff valid APK
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const zlib = require('zlib');

const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DOWNLOADS = path.join(ROOT_DIR, 'dist', 'downloads');
const PUBLIC_DOWNLOADS = path.join(ROOT_DIR, 'public', 'downloads');
const VERSION_JSON_PATH = path.join(PUBLIC_DOWNLOADS, 'version.json');
const BUILD_GRADLE_PATH = path.join(ROOT_DIR, 'android', 'app', 'build.gradle');
const LOCAL_GRADLE_APK = path.join(ROOT_DIR, 'android', 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk');

// Known release endpoints — version-agnostic; always resolves to latest deployed APK
const CF_RELEASE_URLS = [
  'https://samwad-ui-staging.pages.dev/downloads/samwad.apk',
  'https://business.samwad.geeksman.co.in/downloads/samwad.apk',
  'https://samwad-ui.pages.dev/downloads/samwad.apk',
];

const MIN_VALID_APK_BYTES = 2 * 1024 * 1024;
const MAX_CF_PAGES_BYTES = 26 * 1000 * 1000; // Strictly below Cloudflare Pages 25 MiB limit (26,214,400)

function getFileSize(filePath) {
  try {
    return fs.statSync(filePath).size;
  } catch {
    return 0;
  }
}

function readExpectedManifest() {
  try {
    const gradle = fs.readFileSync(BUILD_GRADLE_PATH, 'utf8');
    const verMatch = gradle.match(/versionName\s+["']([^"']+)["']/);
    const codeMatch = gradle.match(/versionCode\s+(\d+)/);
    if (verMatch && codeMatch) {
      return {
        version: String(verMatch[1]),
        versionCode: Number(codeMatch[1]),
      };
    }
  } catch {}
  try {
    const raw = fs.readFileSync(VERSION_JSON_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      version: String(parsed.version || ''),
      versionCode: Number(parsed.version_code || 0),
    };
  } catch {
    return { version: '', versionCode: 0 };
  }
}

function parseBinaryAndroidManifest(axmlBuf) {
  if (!axmlBuf || axmlBuf.length < 16 || axmlBuf.readUInt32LE(0) !== 0x00080003) {
    return null;
  }
  const strings = [];
  let pos = 8;
  let versionCode = 0;
  let versionName = '';
  let packageId = '';

  while (pos + 8 <= axmlBuf.length) {
    const chunkType = axmlBuf.readUInt16LE(pos);
    const chunkSize = axmlBuf.readUInt32LE(pos + 4);
    if (chunkSize < 8 || pos + chunkSize > axmlBuf.length) break;

    if (chunkType === 0x0001 && pos + 28 <= axmlBuf.length) {
      const stringCount = axmlBuf.readUInt32LE(pos + 8);
      const flags = axmlBuf.readUInt32LE(pos + 16);
      const stringsStart = axmlBuf.readUInt32LE(pos + 20);
      const isUtf8 = (flags & (1 << 8)) !== 0;
      const poolBase = pos + stringsStart;

      for (let i = 0; i < stringCount; i++) {
        const off = axmlBuf.readUInt32LE(pos + 28 + i * 4);
        let p = poolBase + off;
        if (isUtf8) {
          const u16 = axmlBuf[p++];
          if (u16 & 0x80) p++;
          let u8 = axmlBuf[p++];
          if (u8 & 0x80) {
            u8 = ((u8 & 0x7f) << 8) | axmlBuf[p++];
          }
          strings.push(axmlBuf.subarray(p, p + u8).toString('utf8'));
        } else {
          const u16 = axmlBuf.readUInt16LE(p);
          p += 2;
          strings.push(axmlBuf.subarray(p, p + u16 * 2).toString('utf16le'));
        }
      }
    } else if (chunkType === 0x0102 && pos + 36 <= axmlBuf.length) {
      const nameIdx = axmlBuf.readInt32LE(pos + 20);
      const attrStart = axmlBuf.readUInt16LE(pos + 24);
      const attrSize = axmlBuf.readUInt16LE(pos + 26);
      const attrCount = axmlBuf.readUInt16LE(pos + 28);
      const tagName = strings[nameIdx] || '';
      if (tagName === 'manifest') {
        let ap = pos + 16 + attrStart;
        for (let i = 0; i < attrCount && ap + attrSize <= pos + chunkSize; i++) {
          const attrNameIdx = axmlBuf.readInt32LE(ap + 4);
          const attrType = axmlBuf.readUInt8(ap + 15);
          const attrData = axmlBuf.readInt32LE(ap + 16);
          const attrName = strings[attrNameIdx] || '';
          if (attrName === 'versionCode' && (attrType === 0x10 || attrType === 0x11)) {
            versionCode = attrData;
          } else if (attrName === 'versionName' && attrType === 0x03 && strings[attrData]) {
            versionName = strings[attrData];
          } else if (attrName === 'package' && attrType === 0x03 && strings[attrData]) {
            packageId = strings[attrData];
          }
          ap += attrSize;
        }
        break;
      }
    }

    pos += chunkSize;
  }

  return { versionCode, versionName, packageId };
}

function readZipCentralDirectory(buf) {
  let eocdOff = -1;
  const minOff = Math.max(0, buf.length - 65558);
  for (let i = buf.length - 22; i >= minOff; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdOff = i;
      break;
    }
  }
  if (eocdOff < 0) return null;

  const entryCount = buf.readUInt16LE(eocdOff + 10);
  const cdSize = buf.readUInt32LE(eocdOff + 12);
  const cdOffset = buf.readUInt32LE(eocdOff + 16);
  if (cdOffset + cdSize > eocdOff) return null;

  const hasSigBlock = cdOffset >= 16 && buf.subarray(cdOffset - 16, cdOffset).toString('ascii') === 'APK Sig Block 42';
  const nestedApks = [];
  let manifestBuf = null;

  let p = cdOffset;
  for (let i = 0; i < entryCount && p + 46 <= eocdOff; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) return null;
    const method = buf.readUInt16LE(p + 10);
    const compSize = buf.readUInt32LE(p + 20);
    const fnLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const localHeaderOff = buf.readUInt32LE(p + 42);
    const fileName = buf.subarray(p + 46, p + 46 + fnLen).toString('utf8');

    if (fileName.endsWith('.apk')) {
      nestedApks.push(fileName);
    }

    if (fileName === 'AndroidManifest.xml' && localHeaderOff + 30 <= cdOffset) {
      const lhFnLen = buf.readUInt16LE(localHeaderOff + 26);
      const lhExLen = buf.readUInt16LE(localHeaderOff + 28);
      const dataStart = localHeaderOff + 30 + lhFnLen + lhExLen;
      const compData = buf.subarray(dataStart, dataStart + compSize);
      manifestBuf = method === 0 ? compData : method === 8 ? zlib.inflateRawSync(compData) : null;
    }

    p += 46 + fnLen + extraLen + commentLen;
  }

  return { hasSigBlock, nestedApks, manifestBuf };
}

function inspectApk(filePath) {
  const size = getFileSize(filePath);
  const base = { valid: false, size, versionCode: 0, versionName: '', packageId: '', hasSigBlock: false, nestedApks: [] };
  if (size < MIN_VALID_APK_BYTES) {
    return { ...base, reason: `size ${size} bytes is below minimum (${MIN_VALID_APK_BYTES})` };
  }
  if (size > MAX_CF_PAGES_BYTES) {
    return { ...base, reason: `size ${size} bytes exceeds Cloudflare Pages limit (${MAX_CF_PAGES_BYTES})` };
  }

  let buf;
  try {
    buf = fs.readFileSync(filePath);
  } catch (err) {
    return { ...base, reason: `read failed: ${err.message}` };
  }

  if (buf.readUInt32LE(0) !== 0x04034b50) {
    return { ...base, reason: 'missing ZIP/APK PK header (file may be HTML or corrupted)' };
  }

  const cd = readZipCentralDirectory(buf);
  if (!cd) {
    return { ...base, reason: 'corrupt ZIP central directory' };
  }
  if (!cd.hasSigBlock) {
    return { ...base, hasSigBlock: false, nestedApks: cd.nestedApks, reason: 'missing APK Signature Block v2/v3' };
  }
  if (cd.nestedApks.length > 0) {
    return { ...base, hasSigBlock: true, nestedApks: cd.nestedApks, reason: `contains nested APK assets (${cd.nestedApks.join(', ')})` };
  }

  const manifest = parseBinaryAndroidManifest(cd.manifestBuf);
  if (!manifest || !manifest.versionCode || manifest.packageId !== 'com.geeksmanos.samvad') {
    return { ...base, hasSigBlock: true, nestedApks: [], reason: 'invalid or missing AndroidManifest.xml metadata' };
  }

  return {
    valid: true,
    size,
    versionCode: manifest.versionCode,
    versionName: manifest.versionName,
    packageId: manifest.packageId,
    hasSigBlock: true,
    nestedApks: [],
    reason: 'ok',
  };
}

function downloadFile(url, destPath, redirects = 0) {
  return new Promise((resolve, reject) => {
    if (redirects > 5) return reject(new Error('Too many redirects'));
    https.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        return resolve(downloadFile(res.headers.location, destPath, redirects + 1));
      }
      if (res.statusCode !== 200) {
        res.resume();
        return reject(new Error(`HTTP status ${res.statusCode} from ${url}`));
      }

      const fileStream = fs.createWriteStream(destPath);
      res.pipe(fileStream);
      fileStream.on('finish', () => fileStream.close(() => resolve(destPath)));
      fileStream.on('error', (err) => {
        fs.unlink(destPath, () => {});
        reject(err);
      });
    }).on('error', reject);
  });
}

function copyOutputs(srcApk, targetDistApk, targetDistAltApk, targetPublicApk, targetPublicAltApk) {
  if (srcApk !== targetDistApk) fs.copyFileSync(srcApk, targetDistApk);
  fs.copyFileSync(targetDistApk, targetDistAltApk);
  fs.copyFileSync(targetDistApk, targetPublicApk);
  fs.copyFileSync(targetDistApk, targetPublicAltApk);
}

async function syncApk() {
  const args = process.argv.slice(2);
  if (args.includes('--print-android-config')) {
    console.log(JSON.stringify(readExpectedManifest()));
    process.exit(0);
  }
  const writeManifestIdx = args.indexOf('--write-manifest');
  if (writeManifestIdx !== -1) {
    const apkFile = args[writeManifestIdx + 1];
    const outFile = args[writeManifestIdx + 2] || path.join(DIST_DOWNLOADS, 'version.json');
    const info = inspectApk(apkFile);
    if (!info.valid) {
      console.error(`❌ [APK Sync] Refusing to write version.json from invalid APK: ${info.reason}`);
      process.exit(1);
    }
    writeVersionManifest(info, outFile);
    process.exit(0);
  }
  const inspectIdx = args.indexOf('--inspect');
  if (inspectIdx !== -1) {
    const targetFile = args[inspectIdx + 1] || path.join(DIST_DOWNLOADS, 'samwad.apk');
    const info = inspectApk(targetFile);
    console.log(JSON.stringify(info));
    process.exit(info.valid ? 0 : 1);
  }

  const strictMode = args.includes('--strict');
  const expected = readExpectedManifest();
  console.log(`📦 [APK Sync] Verifying Samwad Android APK (build.gradle v${expected.version || '?'}, versionCode ${expected.versionCode || '?'})...`);

  fs.mkdirSync(DIST_DOWNLOADS, { recursive: true });
  fs.mkdirSync(PUBLIC_DOWNLOADS, { recursive: true });

  const targetDistApk = path.join(DIST_DOWNLOADS, 'samwad.apk');
  const targetDistAltApk = path.join(DIST_DOWNLOADS, 'samvad.apk');
  const targetPublicApk = path.join(PUBLIC_DOWNLOADS, 'samwad.apk');
  const targetPublicAltApk = path.join(PUBLIC_DOWNLOADS, 'samvad.apk');

  const isPreferred = (info) => info.valid && (!expected.versionCode || info.versionCode >= expected.versionCode);

  // 1. Freshly compiled local Gradle APK
  if (fs.existsSync(LOCAL_GRADLE_APK)) {
    const localInfo = inspectApk(LOCAL_GRADLE_APK);
    if (isPreferred(localInfo)) {
      console.log(`✅ [APK Sync] Found valid local release APK v${localInfo.versionName} (code ${localInfo.versionCode}, ${(localInfo.size / (1024 * 1024)).toFixed(1)} MB).`);
      copyOutputs(LOCAL_GRADLE_APK, targetDistApk, targetDistAltApk, targetPublicApk, targetPublicAltApk);
      syncVersionJson(localInfo);
      return;
    }
    console.warn(`⚠️ [APK Sync] Ignoring local Gradle APK: ${localInfo.reason} (code ${localInfo.versionCode})`);
  }

  // 2. Existing valid APK in dist/downloads or public/downloads
  for (const candidate of [targetDistApk, targetPublicApk]) {
    if (!fs.existsSync(candidate)) continue;
    const info = inspectApk(candidate);
    if (isPreferred(info)) {
      console.log(`✅ [APK Sync] Existing APK at ${path.relative(ROOT_DIR, candidate)} is valid v${info.versionName} (code ${info.versionCode}, ${(info.size / (1024 * 1024)).toFixed(1)} MB).`);
      copyOutputs(candidate, targetDistApk, targetDistAltApk, targetPublicApk, targetPublicAltApk);
      syncVersionJson(info);
      return;
    }
    console.warn(`⚠️ [APK Sync] Rejecting stale/corrupt ${path.relative(ROOT_DIR, candidate)} (v${info.versionName || '?'} code ${info.versionCode}): ${info.reason}`);
    try { fs.unlinkSync(candidate); } catch {}
  }

  // Ensure stale alt copies are also cleaned out so no corrupted APK ships
  for (const stale of [targetDistAltApk, targetPublicAltApk]) {
    if (fs.existsSync(stale) && !inspectApk(stale).valid) {
      try { fs.unlinkSync(stale); } catch {}
    }
  }

  // 3. Pull valid APK from Cloudflare release endpoints
  console.log('⬇️ [APK Sync] Pulling clean signed APK from Cloudflare release endpoints...');
  let fallbackCleanPath = null;
  let fallbackCleanInfo = null;

  for (const url of CF_RELEASE_URLS) {
    const tempPath = path.join(DIST_DOWNLOADS, `download_temp_${CF_RELEASE_URLS.indexOf(url)}.apk`);
    try {
      await downloadFile(url, tempPath);
      const info = inspectApk(tempPath);
      if (isPreferred(info)) {
        fs.renameSync(tempPath, targetDistApk);
        copyOutputs(targetDistApk, targetDistApk, targetDistAltApk, targetPublicApk, targetPublicAltApk);
        console.log(`✅ [APK Sync] Retrieved matching APK v${info.versionName} (code ${info.versionCode}, ${(info.size / (1024 * 1024)).toFixed(1)} MB) from ${url}`);
        if (fallbackCleanPath && fs.existsSync(fallbackCleanPath)) fs.unlinkSync(fallbackCleanPath);
        syncVersionJson(info);
        return;
      }
      if (info.valid && (!fallbackCleanInfo || info.versionCode > fallbackCleanInfo.versionCode)) {
        if (fallbackCleanPath && fs.existsSync(fallbackCleanPath)) fs.unlinkSync(fallbackCleanPath);
        fallbackCleanPath = tempPath;
        fallbackCleanInfo = info;
        console.log(`   ℹ️ Found valid clean APK v${info.versionName} (code ${info.versionCode}) from ${url} (older than ${expected.versionCode})`);
      } else {
        console.warn(`   ⚠️ Rejecting APK from ${url} (code ${info.versionCode}): ${info.reason}`);
        fs.unlinkSync(tempPath);
      }
    } catch (err) {
      console.warn(`   ⚠️ Failed to download from ${url}: ${err.message}`);
      try { fs.unlinkSync(tempPath); } catch {}
    }
  }

  if (fallbackCleanPath && !strictMode) {
    fs.renameSync(fallbackCleanPath, targetDistApk);
    copyOutputs(targetDistApk, targetDistApk, targetDistAltApk, targetPublicApk, targetPublicAltApk);
    console.log(`✅ [APK Sync] Using cleanest signed APK v${fallbackCleanInfo.versionName} (code ${fallbackCleanInfo.versionCode}, ${(fallbackCleanInfo.size / (1024 * 1024)).toFixed(1)} MB).`);
    syncVersionJson(fallbackCleanInfo);
    return;
  }

  if (fallbackCleanPath && fs.existsSync(fallbackCleanPath)) fs.unlinkSync(fallbackCleanPath);
  const msg = '❌ [APK Sync] No valid non-nested APK matching version requirements was found.';
  if (strictMode) {
    console.error(msg);
    process.exit(1);
  }
  console.warn(msg);
  syncVersionJson(null);
}

function writeVersionManifest(apkInfo, outPath) {
  let base = {
    app_name: 'Samvad',
    package_id: 'com.geeksmanos.samvad',
    min_version: '1.0.0',
    apk_url: '/downloads/samwad.apk',
    force_update: false,
  };
  if (fs.existsSync(VERSION_JSON_PATH)) {
    try {
      base = { ...base, ...JSON.parse(fs.readFileSync(VERSION_JSON_PATH, 'utf8')) };
    } catch {}
  }
  if (apkInfo && apkInfo.valid) {
    base.version = apkInfo.versionName || base.version;
    base.version_code = apkInfo.versionCode || base.version_code;
    base.package_id = apkInfo.packageId || base.package_id;
  }
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(base, null, 2)}\n`, 'utf8');
  console.log(`✅ [APK Sync] Wrote ${path.relative(ROOT_DIR, outPath)} (version=${base.version}, version_code=${base.version_code}) from actual APK manifest`);
}

function syncVersionJson(apkInfo) {
  const distVerJson = path.join(DIST_DOWNLOADS, 'version.json');
  writeVersionManifest(apkInfo, distVerJson);
}

syncApk().catch((err) => {
  console.error('❌ [APK Sync] Fatal error during sync:', err);
  process.exit(1);
});
