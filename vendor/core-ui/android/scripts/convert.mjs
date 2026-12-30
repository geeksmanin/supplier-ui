#!/usr/bin/env node

/**
 * convert.mjs
 * Universal CLI tool to convert any web app URL or tenant config into a native Android APK / AAB.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
import { setupAppAssets } from './generate-assets.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function showHelp() {
  console.log(`
======================================================================
  GEEKSMAN UNIVERSAL ANDROID APP WRAPPER GENERATOR
======================================================================

Converts any web app, tenant config, or production URL into a native Android APK / AAB.
The resulting app is a remote wrapper that updates instantly on web release
and inherits native push notifications (FCM), camera, downloads, & back button.

USAGE:
  node scripts/convert.mjs [options]
  ./convert.sh [options]

OPTIONS:
  --app <id>               Pre-registered app ID from apps.json (e.g. 'synchx-customer', 'ajit-staff')
  --config <path>          Path to declarative tenant/app JSON config file
  --url <url>              Production URL to load (e.g. 'https://synchx.customer.geeksman.co.in')
  --name <name>            Human-readable App Name (e.g. 'Synchx Customer')
  --package <package>      Android Package ID (e.g. 'com.geeksmanos.synchx.customer')
  --version <version>      Version name string (default: '1.0.0')
  --version-code <code>    Version integer code (default: 1)
  --theme-color <hex>      Primary/status bar hex color (default: '#008069')
  --splash-background <h>  Native splash & loader background hex color
  --icon-background <hex>  Adaptive launcher icon background hex color (default: '#FFFFFF')
  --icon <path>            Path to custom app icon PNG
  --google-services <f>    Path to custom google-services.json for Firebase push
  --keystore <path>        Path to Android release keystore (.keystore/.jks)
  --artifact-name <name>   Base filename prefix for generated APK/AAB artifacts
  --web-dir <dir>          Bundle local web assets directory instead of remote URL
  --release                Build production release APK / AAB
  --aab-only               With --release, only compile bundleRelease (.aab)
  --apk-only               With --release, only compile assembleRelease (.apk)
  --skip-build             Generate and configure the Android project without compiling Gradle
  --output <dir>           Output destination for generated artifacts (default: ./dist/<package>)
  --help                   Show this help manual

EXAMPLES:
  # 1. Build a pre-registered app from apps.json
  ./convert.sh --app synchx-customer --release --aab-only

  # 2. Build from an external tenant white-label config JSON
  node scripts/convert.mjs --config ../../erp-customer-ui/tenants/synchx.json --release --aab-only

  # 3. Convert ANY ad-hoc URL on demand
  ./convert.sh --url https://synchx.customer.geeksman.co.in --name "Synchx Customer" --package com.geeksmanos.synchx.customer
======================================================================
`);
}

function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    appId: null,
    configPath: null,
    url: null,
    name: null,
    package: null,
    version: null,
    versionCode: null,
    icon: null,
    googleServices: null,
    keystore: null,
    artifactName: null,
    themeColor: null,
    splashBackground: null,
    iconBackground: null,
    launchAutoHide: true,
    release: false,
    aabOnly: false,
    apkOnly: false,
    skipBuild: false,
    output: null,
    webDir: null,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--help' || arg === '-h') {
      showHelp();
      process.exit(0);
    } else if (arg === '--app') {
      options.appId = args[++i];
    } else if (arg === '--config') {
      options.configPath = args[++i];
    } else if (arg === '--url') {
      options.url = args[++i];
    } else if (arg === '--name') {
      options.name = args[++i];
    } else if (arg === '--package') {
      options.package = args[++i];
    } else if (arg === '--version') {
      options.version = args[++i];
    } else if (arg === '--version-code') {
      const parsed = parseInt(args[++i], 10);
      if (!Number.isNaN(parsed) && parsed > 0) {
        options.versionCode = parsed;
      }
    } else if (arg === '--theme-color') {
      options.themeColor = args[++i];
    } else if (arg === '--splash-background') {
      options.splashBackground = args[++i];
    } else if (arg === '--icon-background') {
      options.iconBackground = args[++i];
    } else if (arg === '--icon') {
      options.icon = args[++i];
    } else if (arg === '--google-services') {
      options.googleServices = args[++i];
    } else if (arg === '--keystore') {
      options.keystore = args[++i];
    } else if (arg === '--artifact-name') {
      options.artifactName = args[++i];
    } else if (arg === '--release') {
      options.release = true;
    } else if (arg === '--aab-only') {
      options.aabOnly = true;
    } else if (arg === '--apk-only') {
      options.apkOnly = true;
    } else if (arg === '--skip-build') {
      options.skipBuild = true;
    } else if (arg === '--output') {
      options.output = args[++i];
    } else if (arg === '--web-dir') {
      options.webDir = args[++i];
    }
  }

  return options;
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, "&apos;");
}

function copyRecursiveSync(src, dest) {
  const exists = fs.existsSync(src);
  const stats = exists && fs.statSync(src);
  const isDirectory = exists && stats.isDirectory();
  if (isDirectory) {
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }
    fs.readdirSync(src).forEach((childItemName) => {
      copyRecursiveSync(path.join(src, childItemName), path.join(dest, childItemName));
    });
  } else {
    fs.copyFileSync(src, dest);
  }
}

function applyConfigRecord(opts, record, baseDir) {
  if (!record || typeof record !== 'object') return;
  opts.name = opts.name || record.name || record.appName;
  opts.package = opts.package || record.package || record.appId;
  opts.url = opts.url || record.url || record.serverUrl;
  opts.version = opts.version || record.version;
  if (opts.versionCode === null && (record.versionCode || record.version_code)) {
    opts.versionCode = Number(record.versionCode || record.version_code);
  }
  opts.themeColor = opts.themeColor || record.theme_color || record.themeColor;
  opts.splashBackground =
    opts.splashBackground || record.splash_background || record.splashBackground;
  opts.iconBackground =
    opts.iconBackground || record.icon_background || record.iconBackground;
  opts.artifactName = opts.artifactName || record.artifact_name || record.artifactName;

  if (!opts.icon && record.icon) {
    const resolvedIcon = path.resolve(baseDir, record.icon);
    if (fs.existsSync(resolvedIcon)) opts.icon = resolvedIcon;
  }
  const gsRel = record.google_services || record.googleServices;
  if (!opts.googleServices && gsRel) {
    const resolvedGs = path.resolve(baseDir, gsRel);
    if (fs.existsSync(resolvedGs)) opts.googleServices = resolvedGs;
  }
  if (!opts.keystore && record.keystore) {
    const resolvedKs = path.resolve(baseDir, record.keystore);
    if (fs.existsSync(resolvedKs)) opts.keystore = resolvedKs;
  }
}

function googleServicesMatchesPackage(jsonPath, packageName) {
  try {
    const data = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
    const clients = Array.isArray(data.client) ? data.client : [];
    return clients.some(
      (c) => c?.client_info?.android_client_info?.package_name === packageName
    );
  } catch {
    return false;
  }
}

async function main() {
  const opts = parseArgs();

  // 1a. Resolve external config file if --config was passed
  if (opts.configPath) {
    const absConfigPath = path.resolve(opts.configPath);
    if (!fs.existsSync(absConfigPath)) {
      console.error(`[Error] Config file not found at: ${absConfigPath}`);
      process.exit(1);
    }
    const configData = JSON.parse(fs.readFileSync(absConfigPath, 'utf-8'));
    applyConfigRecord(opts, configData, path.dirname(absConfigPath));
    if (typeof configData.launchAutoHide === 'boolean') {
      opts.launchAutoHide = configData.launchAutoHide;
    }
  }

  // 1b. Resolve registered app from apps.json if --app was passed
  if (opts.appId) {
    const appsJsonPath = path.join(ROOT_DIR, 'apps.json');
    if (!fs.existsSync(appsJsonPath)) {
      console.error(`[Error] apps.json not found at: ${appsJsonPath}`);
      process.exit(1);
    }
    const appsData = JSON.parse(fs.readFileSync(appsJsonPath, 'utf-8'));
    const registeredApp = appsData.apps?.[opts.appId];
    if (!registeredApp) {
      console.error(
        `[Error] App ID '${opts.appId}' not found in apps.json. Available: ${Object.keys(appsData.apps || {}).join(', ')}`
      );
      process.exit(1);
    }
    applyConfigRecord(opts, registeredApp, ROOT_DIR);
  }

  // Apply final defaults after config resolution
  opts.version = opts.version || '1.0.0';
  opts.versionCode = opts.versionCode || 1;
  opts.themeColor = opts.themeColor || '#008069';
  opts.splashBackground = opts.splashBackground || opts.themeColor || '#008069';
  opts.iconBackground = opts.iconBackground || '#FFFFFF';

  // 2. Validate mandatory parameters
  if (!opts.url) {
    console.error('[Error] Target production URL is required (--url <url>, --config <path>, or --app <id>).');
    showHelp();
    process.exit(1);
  }

  if (!opts.url.startsWith('http://') && !opts.url.startsWith('https://')) {
    opts.url = `https://${opts.url}`;
  }

  if (!opts.package) {
    try {
      const host = new URL(opts.url).hostname.replace(/[^a-zA-Z0-9]/g, '.');
      opts.package = `in.geeksman.${host}`;
    } catch {
      opts.package = 'in.geeksman.app';
    }
  }

  if (!opts.name) {
    try {
      const host = new URL(opts.url).hostname;
      opts.name = host.split('.')[0].toUpperCase() + ' App';
    } catch {
      opts.name = 'Geeksman App';
    }
  }

  const outputDir = opts.output
    ? path.resolve(opts.output)
    : path.join(ROOT_DIR, 'dist', opts.package);
  const artifactBase = opts.artifactName || opts.package;

  console.log(`
----------------------------------------------------------------------
  CONFIGURING ANDROID NATIVE WRAPPER
----------------------------------------------------------------------
  App Name      : ${opts.name}
  Package ID    : ${opts.package}
  Target URL    : ${opts.url}
  Theme Color   : ${opts.themeColor} (Splash: ${opts.splashBackground})
  Version       : ${opts.version} (Code: ${opts.versionCode})
  Build Mode    : ${opts.release ? (opts.aabOnly ? 'RELEASE (Signed AAB)' : 'RELEASE (Signed APK/AAB)') : 'DEBUG (Test APK)'}
  Output Folder : ${outputDir}
----------------------------------------------------------------------
`);

  const buildDir = path.join(ROOT_DIR, '.build', opts.package);
  if (fs.existsSync(buildDir)) {
    fs.rmSync(buildDir, { recursive: true, force: true });
  }
  fs.mkdirSync(buildDir, { recursive: true });

  // 3. Populate working build directory from template
  console.log('[1/5] Initializing Android workspace template...');
  const templateDir = path.join(ROOT_DIR, 'template');
  copyRecursiveSync(path.join(templateDir, 'android'), path.join(buildDir, 'android'));

  // Remove any leftover sample Java packages from the template skeleton
  const javaRoot = path.join(buildDir, 'android/app/src/main/java');
  if (fs.existsSync(javaRoot)) {
    fs.rmSync(javaRoot, { recursive: true, force: true });
    fs.mkdirSync(javaRoot, { recursive: true });
  }

  // Ensure gradlew has executable permissions
  const gradlewPath = path.join(buildDir, 'android', 'gradlew');
  if (fs.existsSync(gradlewPath)) {
    fs.chmodSync(gradlewPath, '755');
  }

  // Link node_modules so that ../node_modules resolves for Capacitor plugins
  const nodeModulesSource = path.join(ROOT_DIR, 'node_modules');
  const targetNodeModules = path.join(buildDir, 'node_modules');
  if (fs.existsSync(nodeModulesSource) && !fs.existsSync(targetNodeModules)) {
    try {
      fs.symlinkSync(nodeModulesSource, targetNodeModules, 'junction');
    } catch {
      copyRecursiveSync(nodeModulesSource, targetNodeModules);
    }
  }

  const resolvedWebDir = opts.webDir ? path.resolve(process.cwd(), opts.webDir) : null;
  const useLocalBundle = Boolean(resolvedWebDir && fs.existsSync(resolvedWebDir));

  // 4. Configure Capacitor capacitor.config.json & capacitor.config.ts
  console.log(
    useLocalBundle
      ? `[2/5] Bundling local-first offline web assets from ${resolvedWebDir}...`
      : '[2/5] Injecting production URL and native bridge configurations...'
  );
  const capacitorConfig = {
    appId: opts.package,
    appName: opts.name,
    webDir: 'public',
    server: {
      ...(useLocalBundle ? {} : { url: opts.url }),
      cleartext: true,
      androidScheme: 'https',
    },
    plugins: {
      CapacitorHttp: {
        enabled: true,
      },
      PushNotifications: {
        presentationOptions: ['badge', 'sound', 'alert'],
      },
      SplashScreen: {
        launchShowDuration: 1500,
        launchAutoHide: opts.launchAutoHide,
        backgroundColor: opts.splashBackground,
        androidScaleType: 'CENTER_CROP',
        showSpinner: false,
      },
      StatusBar: {
<<<<<<< HEAD
        style: 'DARK',
        backgroundColor: '#00000000',
        overlaysWebView: true,
        animated: true,
      },
      SystemBars: {
        insetsHandling: 'css',
        style: 'DARK',
        initialViewportFitValueHint: 'cover',
=======
        overlaysWebView: false,
        style: 'LIGHT',
        backgroundColor: opts.themeColor,
>>>>>>> origin/dev
      },
    },
  };

  // Write capacitor.config.json inside android assets for direct runtime injection
  const assetsDir = path.join(buildDir, 'android/app/src/main/assets');
  fs.mkdirSync(assetsDir, { recursive: true });
  fs.writeFileSync(
    path.join(assetsDir, 'capacitor.config.json'),
    JSON.stringify(capacitorConfig, null, 2)
  );

  if (useLocalBundle && resolvedWebDir) {
    const publicAssetsDir = path.join(assetsDir, 'public');
    if (fs.existsSync(publicAssetsDir)) {
      fs.rmSync(publicAssetsDir, { recursive: true, force: true });
    }
    copyRecursiveSync(resolvedWebDir, publicAssetsDir);
    // Exclude downloads/ (dist-*.zip, apks) from APK assets to keep APK slim
    const bundledDownloads = path.join(publicAssetsDir, 'downloads');
    if (fs.existsSync(bundledDownloads)) {
      fs.rmSync(bundledDownloads, { recursive: true, force: true });
    }
  }

  // Write capacitor.plugins.json to guarantee native plugins are registered in the bridge
  const plugins = [
    { pkg: '@capacitor/push-notifications', classpath: 'com.capacitorjs.plugins.pushnotifications.PushNotificationsPlugin' },
    { pkg: '@capacitor/app', classpath: 'com.capacitorjs.plugins.app.AppPlugin' },
    { pkg: '@capacitor/splash-screen', classpath: 'com.capacitorjs.plugins.splashscreen.SplashScreenPlugin' },
    { pkg: '@capacitor/status-bar', classpath: 'com.capacitorjs.plugins.statusbar.StatusBarPlugin' },
    { pkg: '@capacitor/filesystem', classpath: 'com.capacitorjs.plugins.filesystem.FilesystemPlugin' },
    { pkg: '@capacitor/share', classpath: 'com.capacitorjs.plugins.share.SharePlugin' },
    { pkg: '@capacitor-community/sqlite', classpath: 'com.getcapacitor.community.database.sqlite.CapacitorSQLitePlugin' },
  ];
  fs.writeFileSync(path.join(assetsDir, 'capacitor.plugins.json'), JSON.stringify(plugins, null, 2));

  // 5. Configure Android Gradle, Resources, & Java Sources
  console.log('[3/5] Configuring Android build.gradle, styles, & package naming...');
  const gradleAppTemplate = fs.readFileSync(path.join(templateDir, 'build.gradle.app.template'), 'utf-8');
  const renderedAppGradle = gradleAppTemplate
    .replace(/\{\{APP_ID\}\}/g, opts.package)
    .replace(/\{\{VERSION_CODE\}\}/g, String(opts.versionCode))
    .replace(/\{\{VERSION_NAME\}\}/g, opts.version);
  fs.writeFileSync(path.join(buildDir, 'android/app/build.gradle'), renderedAppGradle);

  // Copy release keystore into android/app/geeksman-release.keystore for signing
  if (opts.release) {
    const defaultKeystore = path.join(ROOT_DIR, 'keystores/geeksman-release.keystore');
    const keystoreSrc = opts.keystore ? path.resolve(opts.keystore) : defaultKeystore;
    if (fs.existsSync(keystoreSrc)) {
      fs.copyFileSync(keystoreSrc, path.join(buildDir, 'android/app/geeksman-release.keystore'));
      console.log(`[Signing] Applied release keystore from: ${keystoreSrc}`);
    } else {
      console.warn(`[Signing] Warning: Keystore not found at ${keystoreSrc}; release bundle may be unsigned.`);
    }
  }

  // Update strings.xml with app name, package, and custom URL scheme
  const stringsPath = path.join(buildDir, 'android/app/src/main/res/values/strings.xml');
  if (fs.existsSync(stringsPath)) {
    const safeName = escapeXml(opts.name);
    let stringsXml = fs.readFileSync(stringsPath, 'utf-8');
    stringsXml = stringsXml
      .replace(/<string name="app_name">.*?<\/string>/, `<string name="app_name">${safeName}</string>`)
      .replace(/<string name="title_activity_main">.*?<\/string>/, `<string name="title_activity_main">${safeName}</string>`)
      .replace(/<string name="package_name">.*?<\/string>/, `<string name="package_name">${opts.package}</string>`)
      .replace(/<string name="custom_url_scheme">.*?<\/string>/, `<string name="custom_url_scheme">${opts.package}</string>`);
    fs.writeFileSync(stringsPath, stringsXml);
  }

  // Update styles.xml splash/window background colors (preserving AppTheme isolation)
  const stylesPath = path.join(buildDir, 'android/app/src/main/res/values/styles.xml');
  if (fs.existsSync(stylesPath)) {
    let stylesXml = fs.readFileSync(stylesPath, 'utf-8');
    stylesXml = stylesXml
      .replace(/(<item name="windowSplashScreenBackground">)[^<]*(<\/item>)/g, `$1${opts.splashBackground}$2`)
      .replace(/(<item name="android:windowBackground">)[^<]*(<\/item>)/g, `$1${opts.splashBackground}$2`);
    fs.writeFileSync(stylesPath, stylesXml);
  }

  // Create MainActivity.java, DevServerPlugin.java, GalaxyLoaderView.java with correct package path
  const packageDir = path.join(javaRoot, ...opts.package.split('.'));
  fs.mkdirSync(packageDir, { recursive: true });
  const mainActivityTemplate = fs.readFileSync(path.join(templateDir, 'MainActivity.java.template'), 'utf-8');
  const renderedMainActivity = mainActivityTemplate
    .replace(/\{\{PACKAGE_NAME\}\}/g, opts.package)
    .replace(/\{\{SPLASH_BACKGROUND\}\}/g, opts.splashBackground);
  fs.writeFileSync(path.join(packageDir, 'MainActivity.java'), renderedMainActivity);

  const devServerPluginTemplate = fs.readFileSync(path.join(templateDir, 'DevServerPlugin.java.template'), 'utf-8');
  const renderedDevServerPlugin = devServerPluginTemplate.replace(/\{\{PACKAGE_NAME\}\}/g, opts.package);
  fs.writeFileSync(path.join(packageDir, 'DevServerPlugin.java'), renderedDevServerPlugin);

  const galaxyLoaderTemplate = fs.readFileSync(path.join(templateDir, 'GalaxyLoaderView.java.template'), 'utf-8');
  const renderedGalaxyLoader = galaxyLoaderTemplate.replace(/\{\{PACKAGE_NAME\}\}/g, opts.package);
  fs.writeFileSync(path.join(packageDir, 'GalaxyLoaderView.java'), renderedGalaxyLoader);

  // Copy shared native Android plugins from core-ui/android/plugins/ with target package name
  const sharedPluginsDir = path.join(ROOT_DIR, 'plugins');
  for (const pluginFile of ['AppInstallerPlugin.java', 'SamvadSharePlugin.java', 'SamvadClipboardPlugin.java', 'WebBundlePlugin.java']) {
    const srcPlugin = path.join(sharedPluginsDir, pluginFile);
    if (fs.existsSync(srcPlugin)) {
      const renderedPlugin = fs.readFileSync(srcPlugin, 'utf-8')
        .replace(/^package\s+[\w.]+;/m, `package ${opts.package};`);
      fs.writeFileSync(path.join(packageDir, pluginFile), renderedPlugin);
    }
  }

  // Copy galaxy_logo_points.dat into Android assets
  const sourcePoints = path.join(templateDir, 'android/app/src/main/assets/galaxy_logo_points.dat');
  const targetPoints = path.join(buildDir, 'android/app/src/main/assets/galaxy_logo_points.dat');
  fs.mkdirSync(path.dirname(targetPoints), { recursive: true });
  if (fs.existsSync(sourcePoints)) {
    fs.copyFileSync(sourcePoints, targetPoints);
  }

  // 6. Setup Firebase google-services.json (package-aware)
  console.log('[4/5] Checking Firebase Cloud Messaging (google-services.json)...');
  const googleServicesTarget = path.join(buildDir, 'android/app/google-services.json');
  let googleServicesSource = opts.googleServices;

  if (googleServicesSource && fs.existsSync(googleServicesSource)) {
    fs.copyFileSync(googleServicesSource, googleServicesTarget);
    console.log(`[Firebase] Applied custom google-services.json from: ${googleServicesSource}`);
  } else {
    const defaultCoreService = path.join(ROOT_DIR, 'config/google-services.json');
    if (fs.existsSync(defaultCoreService) && googleServicesMatchesPackage(defaultCoreService, opts.package)) {
      fs.copyFileSync(defaultCoreService, googleServicesTarget);
      console.log(`[Firebase] Applied google-services.json for ${opts.package} from: ${defaultCoreService}`);
    } else {
      console.log(
        `[Firebase] No matching client entry for '${opts.package}' in google-services.json. Building cleanly without FCM.`
      );
    }
  }

  // 7. Setup custom launcher icons & adaptive background
  setupAppAssets(path.join(buildDir, 'android/app/src/main/res'), opts.icon, {
    iconBackground: opts.iconBackground,
    splashBackground: opts.splashBackground,
  });

  if (opts.skipBuild) {
    console.log(`[Complete] Android project created at: ${path.join(buildDir, 'android')} (--skip-build specified)`);
    return;
  }

  // 8. Compile via Gradle
  console.log('[5/5] Compiling Android native package with Gradle...');
  fs.mkdirSync(outputDir, { recursive: true });

  const daemonFlag = process.env.CI ? ' --no-daemon' : '';
  let gradleCmd = `./gradlew assembleDebug${daemonFlag}`;
  if (opts.release) {
    if (opts.aabOnly) {
      gradleCmd = `./gradlew bundleRelease${daemonFlag}`;
    } else if (opts.apkOnly) {
      gradleCmd = `./gradlew assembleRelease${daemonFlag}`;
    } else {
      gradleCmd = `./gradlew assembleRelease bundleRelease${daemonFlag}`;
    }
  }

  const androidDir = path.join(buildDir, 'android');
  console.log(`[Gradle] Executing: ${gradleCmd} in ${androidDir}`);

  try {
    execSync(gradleCmd, {
      cwd: androidDir,
      stdio: 'inherit',
      env: {
        ...process.env,
      },
    });
  } catch (err) {
    console.error(`[Error] Gradle build failed: ${err.message}`);
    process.exit(1);
  }

  // 9. Harvest output artifacts
  const apkDebugPath = path.join(androidDir, 'app/build/outputs/apk/debug/app-debug.apk');
  const apkReleasePath = path.join(androidDir, 'app/build/outputs/apk/release/app-release.apk');
  const aabReleasePath = path.join(androidDir, 'app/build/outputs/bundle/release/app-release.aab');

  let exportedCount = 0;
  if (fs.existsSync(apkDebugPath)) {
    const destName = `${artifactBase}-v${opts.version}-debug.apk`;
    fs.copyFileSync(apkDebugPath, path.join(outputDir, destName));
    console.log(`[Artifact] Generated Debug APK: ${path.join(outputDir, destName)}`);
    exportedCount++;
  }

  if (fs.existsSync(apkReleasePath)) {
    const destName = `${artifactBase}-v${opts.version}-release.apk`;
    fs.copyFileSync(apkReleasePath, path.join(outputDir, destName));
    console.log(`[Artifact] Generated Release APK: ${path.join(outputDir, destName)}`);
    exportedCount++;
  }

  if (fs.existsSync(aabReleasePath)) {
    const destName = `${artifactBase}-v${opts.version}-release.aab`;
    fs.copyFileSync(aabReleasePath, path.join(outputDir, destName));
    console.log(`[Artifact] Generated Release AAB: ${path.join(outputDir, destName)}`);
    exportedCount++;
  }

  if (exportedCount === 0) {
    console.error('[Error] Gradle succeeded but no APK/AAB artifact was found to export.');
    process.exit(1);
  }

  console.log(`
======================================================================
  SUCCESS! ANDROID NATIVE WRAPPER CREATED
======================================================================
  Application : ${opts.name} (${opts.package})
  Remote URL  : ${opts.url}
  Artifacts   : ${outputDir} (${exportedCount} file(s) generated)
======================================================================
`);
}

main().catch((err) => {
  console.error('[Fatal Error]', err);
  process.exit(1);
});
