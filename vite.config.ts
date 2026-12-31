import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';

function resolvePkg(isDev: boolean, vendorRel: string, siblingRel: string): string {
  const vendorAbs = path.resolve(__dirname, vendorRel);
  const siblingAbs = path.resolve(__dirname, siblingRel);
  if (isDev && fs.existsSync(siblingAbs)) {
    return siblingAbs;
  }
  return fs.existsSync(vendorAbs) ? vendorAbs : siblingAbs;
}

export default defineConfig(({ mode }) => {
  const isDev = mode === 'development';

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@geeksman/core-ui': resolvePkg(isDev, './vendor/core-ui/src', '../core-ui/src'),
        '@geeksman/notification': resolvePkg(isDev, './vendor/notification-ui/packages/notification/src', '../notification-ui/packages/notification/src'),
        '@geeksman/comments': resolvePkg(isDev, './vendor/comments/src', '../comments-ui/packages/comments/src'),
        '@geeksman/catalogue': resolvePkg(isDev, './vendor/catalogue/src', '../catalogue-ui/packages/catalogue/src'),
        '@geeksman/sales': resolvePkg(isDev, './vendor/sales/src', '../sales-ui/src'),
        '@geeksman/ticketing': resolvePkg(isDev, './vendor/ticketing/src', '../ticketing-ui/packages/ticketing/src'),
        '@geeksman/contacts': resolvePkg(isDev, './vendor/contacts/src', '../contacts-ui/src'),
        '@geeksman/inventory': resolvePkg(isDev, './vendor/inventory/src', '../inventory-ui/src'),
        '@geeksman/tenant': resolvePkg(isDev, './vendor/tenant/src', '../tenant-ui/packages/tenant/src/index.ts'),
        '@geeksman/pricing': resolvePkg(isDev, './vendor/pricing/src', '../pricing-ui/src'),
        '@geeksman/purchase': resolvePkg(isDev, './vendor/purchase/src', '../purchase-ui/src'),
        '@geeksman/rfq': resolvePkg(isDev, './vendor/rfq/src', '../rfq-ui/src'),
        '@geeksman/locations': resolvePkg(isDev, './vendor/locations/src', '../locations-ui/src'),
        '@geeksman/samwad': resolvePkg(isDev, './vendor/samwad/src', '../samwad-ui/src'),
        '@geeksman/tags': resolvePkg(isDev, './vendor/tags/src', '../tags-ui/src'),
      },
    },
    server: {
      port: 3002,
    },
  };
});
