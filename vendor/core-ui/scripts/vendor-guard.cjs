/**
 * vendor-guard.cjs
 *
 * Shared pre-flight freshness guard and manifest writer for shell app vendor-sync scripts.
 * Prevents overwriting vendor/<pkg> from a sibling repository that is behind origin/dev.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

function gitOut(cwd, args) {
  return execFileSync('git', ['-C', cwd, ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  }).trim();
}

function getRepoRoot(srcDir) {
  if (!fs.existsSync(srcDir)) return null;
  try {
    return gitOut(srcDir, ['rev-parse', '--show-toplevel']);
  } catch {
    return null;
  }
}

function assertPeerReposFresh(sources, _rootDir) {
  if (process.env.ALLOW_STALE_VENDOR === '1') {
    return;
  }
  const checkedRoots = new Set();
  const stale = [];

  for (const { name, src } of sources) {
    const repoRoot = getRepoRoot(src);
    if (!repoRoot || checkedRoots.has(repoRoot)) continue;
    checkedRoots.add(repoRoot);

    try {
      gitOut(repoRoot, ['rev-parse', '--verify', 'origin/dev']);
    } catch {
      continue;
    }

    let isUpToDate = true;
    try {
      execFileSync('git', ['-C', repoRoot, 'merge-base', '--is-ancestor', 'origin/dev', 'HEAD'], {
        stdio: 'ignore',
      });
    } catch {
      isUpToDate = false;
    }

    if (!isUpToDate) {
      let behind = '?';
      try {
        behind = gitOut(repoRoot, ['rev-list', '--count', 'HEAD..origin/dev']);
      } catch {}
      stale.push({ name, repoRoot, behind });
    }
  }

  if (stale.length > 0) {
    console.error('\n❌ [vendor-guard] Aborting vendor sync — stale peer repository detected:');
    for (const s of stale) {
      console.error(`   • ${s.name} (${s.repoRoot}) is ${s.behind} commit(s) behind origin/dev`);
    }
    console.error('   Fix: pull/merge origin/dev in those repos (or run `go run scripts/sync.go pull`) first.');
    console.error('   Emergency override: ALLOW_STALE_VENDOR=1 npm run vendor\n');
    process.exit(1);
  }
}

function writeVendorManifest(sources, rootDir) {
  const peers = {};
  for (const { name, src } of sources) {
    const repoRoot = getRepoRoot(src);
    if (!repoRoot) continue;
    try {
      const commit = gitOut(repoRoot, ['rev-parse', '--short', 'HEAD']);
      const branch = gitOut(repoRoot, ['rev-parse', '--abbrev-ref', 'HEAD']);
      peers[name] = { commit, branch };
    } catch {}
  }

  const vendorDir = path.join(rootDir, 'vendor');
  fs.mkdirSync(vendorDir, { recursive: true });
  fs.writeFileSync(
    path.join(vendorDir, '.vendor-manifest.json'),
    JSON.stringify({ generated_at: new Date().toISOString(), peers }, null, 2) + '\n',
    'utf8'
  );
}

module.exports = {
  assertPeerReposFresh,
  writeVendorManifest,
};

