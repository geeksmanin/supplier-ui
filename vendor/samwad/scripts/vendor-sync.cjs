const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const geeksmaninDir = path.resolve(rootDir, '..');

const sources = [
  {
    name: 'core-ui',
    src: path.resolve(geeksmaninDir, 'core-ui'),
    dest: path.resolve(rootDir, 'vendor/core-ui')
  },
  {
    name: 'notification',
    src: path.resolve(geeksmaninDir, 'notification-ui/packages/notification'),
    dest: path.resolve(rootDir, 'vendor/notification-ui/packages/notification')
  },
  {
    name: 'comments',
    src: path.resolve(geeksmaninDir, 'comments-ui/packages/comments'),
    dest: path.resolve(rootDir, 'vendor/comments')
  },
  {
    name: 'contacts',
    src: path.resolve(geeksmaninDir, 'contacts-ui'),
    dest: path.resolve(rootDir, 'vendor/contacts')
  },
  {
    name: 'tags',
    src: path.resolve(geeksmaninDir, 'tags-ui'),
    dest: path.resolve(rootDir, 'vendor/tags')
  },
  {
    name: 'inventory',
    src: path.resolve(geeksmaninDir, 'inventory-ui'),
    dest: path.resolve(rootDir, 'vendor/inventory')
  },
  {
    name: 'catalogue',
    src: path.resolve(geeksmaninDir, 'catalogue-ui/packages/catalogue'),
    dest: path.resolve(rootDir, 'vendor/catalogue')
  },
  {
    name: 'ticketing',
    src: path.resolve(geeksmaninDir, 'ticketing-ui/packages/ticketing'),
    dest: path.resolve(rootDir, 'vendor/ticketing')
  },
  {
    name: 'sales',
    src: path.resolve(geeksmaninDir, 'sales-ui'),
    dest: path.resolve(rootDir, 'vendor/sales')
  },
  {
    name: 'pricing',
    src: path.resolve(geeksmaninDir, 'pricing-ui'),
    dest: path.resolve(rootDir, 'vendor/pricing')
  },
  {
    name: 'purchase',
    src: path.resolve(geeksmaninDir, 'purchase-ui'),
    dest: path.resolve(rootDir, 'vendor/purchase')
  },
  {
    name: 'tenant',
    src: path.resolve(geeksmaninDir, 'tenant-ui/packages/tenant'),
    dest: path.resolve(rootDir, 'vendor/tenant')
  },
  {
    name: 'locations',
    src: path.resolve(geeksmaninDir, 'locations-ui'),
    dest: path.resolve(rootDir, 'vendor/locations')
  }
];

const vendorPackageFixes = {
  purchase: {
    file: 'package.json',
    replacements: [
      ['"file:../core-ui"', '"file:../core-ui"'],
      ['"file:../contacts-ui"', '"file:../contacts"'],
    ],
  },
  ticketing: {
    file: 'package.json',
    replacements: [
      ['"file:../../../core-ui"', '"file:../core-ui"'],
      ['"file:../../../comments-ui/packages/comments"', '"file:../comments"'],
      ['"file:../../../notification-ui/packages/notification"', '"file:../notification-ui/packages/notification"'],
    ],
  },
  comments: {
    file: 'package.json',
    replacements: [
      ['"file:../../../core-ui"', '"file:../core-ui"'],
      ['"file:../../../notification-ui/packages/notification"', '"file:../notification-ui/packages/notification"'],
    ],
  },
  'core-ui': {
    file: 'package.json',
    replacements: [
      ['"file:../notification-ui/packages/notification"', '"file:../notification-ui/packages/notification"'],
    ],
  },
  inventory: {
    file: 'package.json',
    replacements: [
      ['"file:../../core-ui"', '"file:../core-ui"'],
      ['"file:../../contacts-ui"', '"file:../contacts"'],
    ],
  },
  contacts: {
    file: 'package.json',
    replacements: [
      ['"file:../core-ui"', '"file:../core-ui"'],
    ],
  },
  sales: {
    file: 'package.json',
    replacements: [
      ['"file:../core-ui"', '"file:../core-ui"'],
      ['"file:../contacts-ui"', '"file:../contacts"'],
    ],
  },
};

function copyRecursiveSync(src, dest, name) {
  if (!fs.existsSync(src)) return;
  try {
    const stats = fs.statSync(src);
    if (stats.isDirectory()) {
      fs.mkdirSync(dest, { recursive: true });
      fs.readdirSync(src).forEach((childItemName) => {
        if (['node_modules', '.git', '.DS_Store', 'dist', 'build-output', 'ios'].includes(childItemName)) return;
        if (childItemName.endsWith('.test.cjs') || childItemName.endsWith('.test.ts') || childItemName.endsWith('.test.js')) return;
        if (childItemName === 'android' && name !== 'core-ui') return;
        copyRecursiveSync(path.join(src, childItemName), path.join(dest, childItemName), name);
      });
    } else {
      fs.copyFileSync(src, dest);
    }
  } catch (e) {}
}

function applyVendorPackageFixes(name, dest) {
  const fix = vendorPackageFixes[name];
  if (!fix) return;

  const pkgPath = path.join(dest, fix.file);
  if (!fs.existsSync(pkgPath)) return;

  let content = fs.readFileSync(pkgPath, 'utf8');
  fix.replacements.forEach(([from, to]) => {
    content = content.replace(from, to);
  });
  fs.writeFileSync(pkgPath, content);
}

function stripStaleCompiledJs(dir) {
  if (!fs.existsSync(dir)) return;
  try {
    fs.readdirSync(dir).forEach((file) => {
      const fullPath = path.join(dir, file);
      try {
        if (fs.statSync(fullPath).isDirectory()) {
          if (file === 'node_modules' || file === 'android' || file === 'ios') return;
          stripStaleCompiledJs(fullPath);
        } else if (file.endsWith('.js')) {
          const tsxCounterpart = fullPath.slice(0, -3) + '.tsx';
          const tsCounterpart = fullPath.slice(0, -3) + '.ts';
          if (fs.existsSync(tsxCounterpart) || fs.existsSync(tsCounterpart)) {
            fs.rmSync(fullPath, { force: true });
          }
        }
      } catch (err) {}
    });
  } catch (err) {}
}

function syncPublicAssets(srcPublic, destPublic) {
  if (!fs.existsSync(srcPublic)) return;
  fs.mkdirSync(destPublic, { recursive: true });
  fs.readdirSync(srcPublic).forEach((file) => {
    if (['.DS_Store'].includes(file)) return;
    const srcFile = path.join(srcPublic, file);
    const destFile = path.join(destPublic, file);
    if (!fs.existsSync(destFile)) {
      copyRecursiveSync(srcFile, destFile);
    }
  });
}

const requested = process.argv.slice(2).filter((arg) => !arg.startsWith('-'));
const toSync = requested.length
  ? sources.filter(({ name }) => requested.includes(name))
  : sources;

console.log(
  requested.length
    ? `Syncing selected vendor modules: ${toSync.map((s) => s.name).join(', ')}`
    : 'Syncing all vendor peer modules...'
);

const _guardCandidates = [
  path.resolve(geeksmaninDir, "core-ui/scripts/vendor-guard.cjs"),
  path.resolve(rootDir, "vendor/core-ui/scripts/vendor-guard.cjs"),
];
const _guardPath = _guardCandidates.find((p) => fs.existsSync(p));
const { assertPeerReposFresh, writeVendorManifest } = _guardPath
  ? require(_guardPath)
  : { assertPeerReposFresh: () => {}, writeVendorManifest: () => {} };

assertPeerReposFresh(toSync, rootDir);

toSync.forEach(({ name, src, dest }) => {
  if (!fs.existsSync(src)) {
    console.warn(`[WARNING] Source repository not found: ${src}`);
    return;
  }
  console.log(`Syncing ${name} from ${src} to ${dest}...`);
  if (fs.existsSync(dest)) {
    fs.rmSync(dest, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
  copyRecursiveSync(src, dest, name);
  applyVendorPackageFixes(name, dest);
  stripStaleCompiledJs(dest);

  // Copy public assets if available
  const srcPublic = path.join(src, 'public');
  const destPublic = path.join(rootDir, 'public');
  syncPublicAssets(srcPublic, destPublic);

  // Sync directly into node_modules/@geeksman/
  const nodeModulesPkgDir = path.resolve(rootDir, `node_modules/@geeksman/${name === 'notification' ? 'notification' : name}`);
  if (fs.existsSync(path.dirname(nodeModulesPkgDir))) {
    if (fs.existsSync(nodeModulesPkgDir)) {
      fs.rmSync(nodeModulesPkgDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    }
    copyRecursiveSync(src, nodeModulesPkgDir, name);
    stripStaleCompiledJs(nodeModulesPkgDir);
  }

  console.log(`Synced ${name} successfully.`);
});

console.log('Vendor sync complete.');
