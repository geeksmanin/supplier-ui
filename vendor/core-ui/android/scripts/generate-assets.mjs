#!/usr/bin/env node

/**
 * generate-assets.mjs
 * Validates, resizes, and syncs Android legacy and adaptive launcher icons.
 */

import fs from 'fs';
import path from 'path';
import { execFileSync, execSync } from 'child_process';

const LEGACY_SIZES = {
  mdpi: 48,
  hdpi: 72,
  xhdpi: 96,
  xxhdpi: 144,
  xxxhdpi: 192,
};

const ADAPTIVE_FOREGROUND_SIZES = {
  mdpi: 108,
  hdpi: 162,
  xhdpi: 216,
  xxhdpi: 324,
  xxxhdpi: 432,
};

function commandExists(cmd) {
  try {
    execSync(`command -v ${cmd}`, { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

function detectResizer() {
  if (commandExists('magick')) return 'magick';
  if (commandExists('convert')) return 'convert';
  if (process.platform === 'darwin' && commandExists('sips')) return 'sips';
  return null;
}

function resizePng(srcPath, destPath, size, resizer) {
  if (resizer === 'magick') {
    execFileSync('magick', [
      srcPath,
      '-resize',
      `${size}x${size}`,
      '-background',
      'none',
      '-gravity',
      'center',
      '-extent',
      `${size}x${size}`,
      destPath,
    ]);
    return;
  }
  if (resizer === 'convert') {
    execFileSync('convert', [
      srcPath,
      '-resize',
      `${size}x${size}`,
      '-background',
      'none',
      '-gravity',
      'center',
      '-extent',
      `${size}x${size}`,
      destPath,
    ]);
    return;
  }
  if (resizer === 'sips') {
    execFileSync('sips', ['-z', String(size), String(size), srcPath, '--out', destPath], {
      stdio: 'ignore',
    });
    return;
  }
  fs.copyFileSync(srcPath, destPath);
}

export function setupAppAssets(targetResDir, customIconPath, options = {}) {
  const rawBg =
    typeof options === 'string'
      ? options
      : options.iconBackground || options.splashBackground || '#FFFFFF';
  const iconBackground = /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(rawBg) ? rawBg : '#FFFFFF';

  const valuesDir = path.join(targetResDir, 'values');
  if (fs.existsSync(valuesDir)) {
    fs.writeFileSync(
      path.join(valuesDir, 'ic_launcher_background.xml'),
      `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${iconBackground}</color>\n</resources>\n`
    );
  }

  if (!customIconPath || !fs.existsSync(customIconPath)) {
    return false;
  }

  const resizer = detectResizer();
  const densities = Object.keys(LEGACY_SIZES);

  for (const density of densities) {
    const mipmapDir = path.join(targetResDir, `mipmap-${density}`);
    if (!fs.existsSync(mipmapDir)) {
      fs.mkdirSync(mipmapDir, { recursive: true });
    }

    const legacySize = LEGACY_SIZES[density];
    const fgSize = ADAPTIVE_FOREGROUND_SIZES[density];

    resizePng(customIconPath, path.join(mipmapDir, 'ic_launcher.png'), legacySize, resizer);
    resizePng(customIconPath, path.join(mipmapDir, 'ic_launcher_round.png'), legacySize, resizer);
    resizePng(customIconPath, path.join(mipmapDir, 'ic_launcher_foreground.png'), fgSize, resizer);

    const legacyBg = path.join(mipmapDir, 'ic_launcher_background.png');
    if (fs.existsSync(legacyBg)) {
      fs.rmSync(legacyBg, { force: true });
    }
  }

  const anydpiDir = path.join(targetResDir, 'mipmap-anydpi-v26');
  if (!fs.existsSync(anydpiDir)) {
    fs.mkdirSync(anydpiDir, { recursive: true });
  }
  const adaptiveXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground>
        <inset android:drawable="@mipmap/ic_launcher_foreground" android:inset="16.7%" />
    </foreground>
</adaptive-icon>
`;
  fs.writeFileSync(path.join(anydpiDir, 'ic_launcher.xml'), adaptiveXml);
  fs.writeFileSync(path.join(anydpiDir, 'ic_launcher_round.xml'), adaptiveXml);

  // Remove all template splash.png files so Android never falls back to a foreign splash PNG
  if (fs.existsSync(targetResDir)) {
    for (const entry of fs.readdirSync(targetResDir)) {
      if (entry === 'drawable' || entry.startsWith('drawable-')) {
        const splashPng = path.join(targetResDir, entry, 'splash.png');
        if (fs.existsSync(splashPng)) {
          fs.rmSync(splashPng, { force: true });
        }
      }
    }
  }

  // Write clean layer-list splash.xml using the app's icon + background color
  const drawableDir = path.join(targetResDir, 'drawable');
  fs.mkdirSync(drawableDir, { recursive: true });
  fs.writeFileSync(
    path.join(drawableDir, 'splash.xml'),
    `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:drawable="@color/ic_launcher_background" />
    <item android:width="144dp" android:height="144dp" android:gravity="center">
        <bitmap android:src="@mipmap/ic_launcher_foreground" android:gravity="fill" />
    </item>
</layer-list>
`
  );

  console.log(
    `[Assets] Custom icons & splash installed from ${customIconPath} (resizer: ${resizer || 'raw-copy'}, bg: ${iconBackground})`
  );
  return true;
}
