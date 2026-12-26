#!/usr/bin/env node
/**
 * Centralized Shell Injector for Geeksman Apps (Android / Capacitor & Desktop).
 * Reads `<appDir>/shell.config.json` and `<appDir>/assets/` and injects
 * appId, appName, serverUrl, themeColor, versionName, versionCode, and icons
 * into the target app's native shell.
 *
 * Usage: node scripts/inject-shell.cjs <appDir>
 */
const fs = require('fs');
const path = require('path');

const appDir = path.resolve(process.argv[2] || process.cwd());
const configPath = path.join(appDir, 'shell.config.json');

if (!fs.existsSync(configPath)) {
  console.error(`❌ Missing shell.config.json at ${configPath}`);
  process.exit(1);
}

const cfg = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
const {
  appId,
  appName,
  serverUrl,
  themeColor = '#008069',
  versionName,
  versionCode,
  launchAutoHide = false,
} = cfg;

if (!appId || !appName || !serverUrl) {
  console.error('❌ shell.config.json must define appId, appName, and serverUrl');
  process.exit(1);
}

console.log(`🔧 [inject-shell] Configuring ${appName} (${appId}) -> ${serverUrl}`);

// 1. Update capacitor.config.ts if present
const capTsPath = path.join(appDir, 'capacitor.config.ts');
if (fs.existsSync(capTsPath)) {
  let capTs = fs.readFileSync(capTsPath, 'utf-8');
  capTs = capTs
    .replace(/appId:\s*['"][^'"]*['"]/, `appId: '${appId}'`)
    .replace(/appName:\s*['"][^'"]*['"]/, `appName: '${appName}'`)
    .replace(/url:\s*['"][^'"]*['"]/, `url: '${serverUrl}'`)
    .replace(/launchAutoHide:\s*(true|false)/, `launchAutoHide: ${launchAutoHide}`)
    .replace(/(SplashScreen:\s*\{[\s\S]*?backgroundColor:\s*)['"][^'"]*['"]/, `$1'${themeColor}'`);
  fs.writeFileSync(capTsPath, capTs, 'utf-8');
  console.log('  ✅ Updated capacitor.config.ts');
}

// Resolve target Android shell directory: prefer vendor/core-ui/android, fallback to ./android
const vendorAndroidDir = path.join(appDir, 'vendor/core-ui/android');
const localAndroidDir = path.join(appDir, 'android');
const androidDir = fs.existsSync(vendorAndroidDir) ? vendorAndroidDir : localAndroidDir;

// 2. Update android/app/build.gradle (applicationId, versionName, versionCode)
const gradlePath = path.join(androidDir, 'app/build.gradle');
if (fs.existsSync(gradlePath)) {
  let gradle = fs.readFileSync(gradlePath, 'utf-8');
  gradle = gradle.replace(/applicationId\s+["'][^"']*["']/, `applicationId "${appId}"`);
  if (versionName) {
    gradle = gradle.replace(/versionName\s+["'][^"']*["']/, `versionName "${versionName}"`);
  }
  if (versionCode !== undefined) {
    gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${Number(versionCode)}`);
  }
  fs.writeFileSync(gradlePath, gradle, 'utf-8');
  console.log(`  ✅ Updated ${path.relative(appDir, gradlePath)}`);
}

// 3. Update android/app/src/main/res/values/strings.xml (app_name, title_activity_main)
const stringsPath = path.join(androidDir, 'app/src/main/res/values/strings.xml');
if (fs.existsSync(stringsPath)) {
  let stringsXml = fs.readFileSync(stringsPath, 'utf-8');
  stringsXml = stringsXml.replace(
    /(<string name="app_name">)[^<]*(<\/string>)/,
    `$1${appName}$2`
  );
  stringsXml = stringsXml.replace(
    /(<string name="title_activity_main">)[^<]*(<\/string>)/,
    `$1${appName}$2`
  );
  fs.writeFileSync(stringsPath, stringsXml, 'utf-8');
  console.log(`  ✅ Updated ${path.relative(appDir, stringsPath)}`);
}

// 4. Update android/app/src/main/res/values/styles.xml (splash & windowBackground)
const stylesPath = path.join(androidDir, 'app/src/main/res/values/styles.xml');
if (fs.existsSync(stylesPath)) {
  let stylesXml = fs.readFileSync(stylesPath, 'utf-8');
  stylesXml = stylesXml
    .replace(/(<item name="windowSplashScreenBackground">)[^<]*(<\/item>)/g, `$1${themeColor}$2`)
    .replace(/(<item name="android:windowBackground">)[^<]*(<\/item>)/g, `$1${themeColor}$2`);
  fs.writeFileSync(stylesPath, stylesXml, 'utf-8');
  console.log(`  ✅ Updated ${path.relative(appDir, stylesPath)}`);
}

// 5. Copy google-services.json if present in appDir
const googleServicesSrc = path.join(appDir, 'google-services.json');
const googleServicesDst = path.join(androidDir, 'app/google-services.json');
if (fs.existsSync(googleServicesSrc) && fs.existsSync(path.dirname(googleServicesDst))) {
  fs.copyFileSync(googleServicesSrc, googleServicesDst);
  console.log(`  ✅ Copied google-services.json -> ${path.relative(appDir, googleServicesDst)}`);
}

// 6. Copy optional assets/android/* into android/app/src/main/res/
const androidAssetsDir = path.join(appDir, 'assets/android');
const androidResDir = path.join(androidDir, 'app/src/main/res');
if (fs.existsSync(androidAssetsDir) && fs.existsSync(androidResDir)) {
  fs.cpSync(androidAssetsDir, androidResDir, { recursive: true, force: true });
  console.log(`  ✅ Synced assets/android/ -> ${path.relative(appDir, androidResDir)}/`);
}

console.log('🎉 [inject-shell] Done.');
