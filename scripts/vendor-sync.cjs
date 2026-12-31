const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const geeksmaninDir = path.resolve(rootDir, '..');

const sources = [
  { name: 'core-ui', src: path.resolve(geeksmaninDir, 'core-ui'), dest: path.resolve(rootDir, 'vendor/core-ui') },
  { name: 'notification-ui', src: path.resolve(geeksmaninDir, 'notification-ui'), dest: path.resolve(rootDir, 'vendor/notification-ui') },
  { name: 'comments', src: path.resolve(geeksmaninDir, 'comments-ui/packages/comments'), dest: path.resolve(rootDir, 'vendor/comments') },
  { name: 'catalogue', src: path.resolve(geeksmaninDir, 'catalogue-ui/packages/catalogue'), dest: path.resolve(rootDir, 'vendor/catalogue') },
  { name: 'sales', src: path.resolve(geeksmaninDir, 'sales-ui'), dest: path.resolve(rootDir, 'vendor/sales') },
  { name: 'ticketing', src: path.resolve(geeksmaninDir, 'ticketing-ui/packages/ticketing'), dest: path.resolve(rootDir, 'vendor/ticketing') },
  { name: 'contacts', src: path.resolve(geeksmaninDir, 'contacts-ui'), dest: path.resolve(rootDir, 'vendor/contacts') },
  { name: 'inventory', src: path.resolve(geeksmaninDir, 'inventory-ui'), dest: path.resolve(rootDir, 'vendor/inventory') },
  { name: 'tenant', src: path.resolve(geeksmaninDir, 'tenant-ui/packages/tenant'), dest: path.resolve(rootDir, 'vendor/tenant') },
  { name: 'pricing', src: path.resolve(geeksmaninDir, 'pricing-ui'), dest: path.resolve(rootDir, 'vendor/pricing') },
  { name: 'purchase', src: path.resolve(geeksmaninDir, 'purchase-ui'), dest: path.resolve(rootDir, 'vendor/purchase') },
  { name: 'rfq', src: path.resolve(geeksmaninDir, 'rfq-ui'), dest: path.resolve(rootDir, 'vendor/rfq') },
  { name: 'locations', src: path.resolve(geeksmaninDir, 'locations-ui'), dest: path.resolve(rootDir, 'vendor/locations') },
  { name: 'samwad', src: path.resolve(geeksmaninDir, 'samwad-ui'), dest: path.resolve(rootDir, 'vendor/samwad') },
  { name: 'tags', src: path.resolve(geeksmaninDir, 'tags-ui'), dest: path.resolve(rootDir, 'vendor/tags') },
];

function copyRecursiveSync(src, dest) {
  const exists = fs.existsSync(src);
  const stats = exists && fs.statSync(src);
  if (exists && stats.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    fs.readdirSync(src).forEach((childItemName) => {
      if (['node_modules', '.git', '.DS_Store', 'dist', 'vendor'].includes(childItemName)) return;
      copyRecursiveSync(path.join(src, childItemName), path.join(dest, childItemName));
    });
  } else if (exists) {
    fs.copyFileSync(src, dest);
  }
}

function stripStaleCompiledJs(dir) {
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir).forEach((file) => {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      stripStaleCompiledJs(fullPath);
    } else if (file.endsWith('.js')) {
      if (fs.existsSync(fullPath.slice(0, -3) + '.tsx') || fs.existsSync(fullPath.slice(0, -3) + '.ts')) {
        fs.rmSync(fullPath);
      }
    }
  });
}

const requested = process.argv.slice(2).filter((arg) => !arg.startsWith('-'));
const toSync = requested.length ? sources.filter(({ name }) => requested.includes(name)) : sources;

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
    console.warn(`[WARNING] Source not found: ${src}`);
    return;
  }
  if (fs.existsSync(dest)) fs.rmSync(dest, { recursive: true, force: true });
  copyRecursiveSync(src, dest);
  stripStaleCompiledJs(dest);
  console.log(`Synced ${name} successfully.`);
});
