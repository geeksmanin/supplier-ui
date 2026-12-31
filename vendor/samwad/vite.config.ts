import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';

// Read version from sw.js CACHE_NAME and android/app/build.gradle — single source of truth
const swContent = fs.readFileSync(path.resolve(__dirname, './public/sw.js'), 'utf-8');
const swVersionMatch = swContent.match(/CACHE_NAME\s*=\s*['"](samvad-v[\d.]+)['"]/);
const APP_VERSION = swVersionMatch ? swVersionMatch[1] : 'samvad-v1.0.0';

const buildGradle = fs.readFileSync(path.resolve(__dirname, './android/app/build.gradle'), 'utf-8');
const gradleVersionMatch = buildGradle.match(/versionName\s+["']([^"']+)["']/);
const gradleCodeMatch = buildGradle.match(/versionCode\s+(\d+)/);
const ANDROID_VERSION = gradleVersionMatch ? gradleVersionMatch[1] : '1.0.0';
const ANDROID_VERSION_CODE = gradleCodeMatch ? Number(gradleCodeMatch[1]) : 1;

function resolvePkg(_isDev: boolean, vendorRel: string, siblingRel: string): string {
  const vendorAbs = path.resolve(__dirname, vendorRel);
  const siblingAbs = path.resolve(__dirname, siblingRel);
  if (fs.existsSync(vendorAbs)) {
    return vendorAbs;
  }
  return siblingAbs;
}

const keyPath = path.resolve(__dirname, 'key.pem');
const certPath = path.resolve(__dirname, 'cert.pem');
const hasSsl = fs.existsSync(keyPath) && fs.existsSync(certPath) && process.env.VITE_DISABLE_HTTPS !== 'true';

function injectGeeksmanLogoPointsPlugin(coreUiDir: string) {
  let cachedPointsLiteral = '[]';
  try {
    const logoPointsPath = path.join(coreUiDir, 'components', 'logoPoints.ts');
    const content = fs.readFileSync(logoPointsPath, 'utf-8');
    const match = content.match(/export const GEEKSMAN_LOGO_POINTS[^=]*=\s*(\[[\s\S]*?\]);/);
    if (match && match[1]) {
      cachedPointsLiteral = match[1];
    }
  } catch (err) {
    console.warn('[vite] Failed to read GEEKSMAN_LOGO_POINTS from core-ui:', err);
  }
  return {
    name: 'inject-geeksman-logo-points',
    transformIndexHtml(html: string) {
      return html.replace('var pts = [];', `var pts = ${cachedPointsLiteral};`);
    },
  };
}

export default defineConfig(({ mode }) => {
  const isDev = mode === 'development';
  const coreUiDir = resolvePkg(isDev, './vendor/core-ui/src', '../core-ui/src');

  return {
    plugins: [react(), injectGeeksmanLogoPointsPlugin(coreUiDir)],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@geeksman/core-ui': coreUiDir,
        '@geeksman/notification': resolvePkg(isDev, './vendor/notification-ui/packages/notification/src', '../notification-ui/packages/notification/src'),
        '@geeksman/comments': resolvePkg(isDev, './vendor/comments/src', '../comments-ui/packages/comments/src'),
        '@geeksman/ticketing': resolvePkg(isDev, './vendor/ticketing/src', '../ticketing-ui/packages/ticketing/src'),
        '@geeksman/contacts': resolvePkg(isDev, './vendor/contacts/src', '../contacts-ui/src'),
        '@geeksman/inventory': resolvePkg(isDev, './vendor/inventory/src', '../inventory-ui/src'),
        '@geeksman/catalogue': resolvePkg(isDev, './vendor/catalogue/src', '../catalogue-ui/packages/catalogue/src'),
        '@geeksman/sales': resolvePkg(isDev, './vendor/sales/src', '../sales-ui/src'),
        '@geeksman/pricing': resolvePkg(isDev, './vendor/pricing/src', '../pricing-ui/src'),
        '@geeksman/purchase': resolvePkg(isDev, './vendor/purchase/src', '../purchase-ui/src'),
        '@geeksman/tenant': resolvePkg(isDev, './vendor/tenant/src', '../tenant-ui/packages/tenant/src'),
        '@geeksman/tags': resolvePkg(isDev, './vendor/tags/src', '../tags-ui/src'),
        '@geeksman/locations': resolvePkg(isDev, './vendor/locations/src', '../locations-ui/src'),
        '@geeksman/samwad': path.resolve(__dirname, './src'),
      },
    },
    server: {
      host: true,
      port: Number(process.env.VITE_PORT || process.env.PORT || 3004),
      strictPort: Boolean(process.env.VITE_PORT || process.env.PORT),
      https: hasSsl ? {
        key: fs.readFileSync(keyPath),
        cert: fs.readFileSync(certPath),
      } : undefined,
      open: process.env.VITE_NO_OPEN !== 'true',
      fs: {
        allow: [path.resolve(__dirname, '..')],
      },
      watch: {
        ignored: ['**/android/**'],
      },
    },
    optimizeDeps: {
      exclude: [
        '@sqlite.org/sqlite-wasm',
        '@geeksman/core-ui',
        '@geeksman/notification',
        '@geeksman/comments',
        '@geeksman/ticketing',
        '@geeksman/contacts',
        '@geeksman/inventory',
        '@geeksman/catalogue',
        '@geeksman/sales',
        '@geeksman/pricing',
        '@geeksman/tags',
        '@geeksman/purchase',
        '@geeksman/tenant',
      ],
      entries: ['src/main.tsx'],
    },
    base: '/',
    define: {
      __APP_VERSION__: JSON.stringify(APP_VERSION),
      __ANDROID_VERSION__: JSON.stringify(ANDROID_VERSION),
      __ANDROID_VERSION_CODE__: ANDROID_VERSION_CODE,
      'import.meta.env.VITE_APP_ENV': JSON.stringify(mode),
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true,
    },
  };
});
