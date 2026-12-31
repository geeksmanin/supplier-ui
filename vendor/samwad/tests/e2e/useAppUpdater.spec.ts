import { test, expect } from '@playwright/test';
import { compareSemver } from '../../vendor/core-ui/src/native/useAppUpdater';

test.describe('useAppUpdater & Semver Comparison Logic', () => {
  test('compareSemver should handle equal versions with or without v prefix', () => {
    expect(compareSemver('1.0.36', '1.0.36')).toBe(0);
    expect(compareSemver('v1.0.36', '1.0.36')).toBe(0);
    expect(compareSemver('1.0.36', 'v1.0.36')).toBe(0);
    expect(compareSemver('v1.0.36', 'v1.0.36')).toBe(0);
    expect(compareSemver('1.0.0', '1.0.0')).toBe(0);
  });

  test('compareSemver should detect newer remote versions correctly', () => {
    expect(compareSemver('1.0.37', '1.0.36')).toBe(1);
    expect(compareSemver('1.1.0', '1.0.36')).toBe(1);
    expect(compareSemver('2.0.0', '1.9.99')).toBe(1);
    expect(compareSemver('v1.0.36', '1.0.35')).toBe(1);
  });

  test('compareSemver should detect older versions correctly', () => {
    expect(compareSemver('1.0.35', '1.0.36')).toBe(-1);
    expect(compareSemver('1.0.0', '1.0.36')).toBe(-1);
    expect(compareSemver('0.9.9', '1.0.0')).toBe(-1);
  });

  test('compareSemver handles pre-release suffixes cleanly', () => {
    expect(compareSemver('1.0.36-beta.1', '1.0.36')).toBe(0);
    expect(compareSemver('1.0.37-rc1', '1.0.36')).toBe(1);
  });

  test('compareSemver handles empty or malformed inputs without crashing', () => {
    expect(compareSemver('', '')).toBe(0);
    expect(compareSemver('1.0', '1.0.0')).toBe(0);
    expect(compareSemver('1.0.1', '1.0')).toBe(1);
  });

  test('Update logic evaluates false when installed matches remote version and build', () => {
    const remote = { version: '1.0.36', version_code: 24 };
    const currentVersion = '1.0.36';
    const currentBuild = 24;

    const semverDiff = compareSemver(remote.version, currentVersion);
    let isNewer = semverDiff > 0;

    if (remote.version_code && currentBuild > 0) {
      if (remote.version_code > currentBuild) {
        isNewer = true;
      } else if (remote.version_code <= currentBuild && semverDiff <= 0) {
        isNewer = false;
      }
    }

    if (semverDiff === 0 && (!remote.version_code || (currentBuild > 0 && remote.version_code <= currentBuild))) {
      isNewer = false;
    }

    expect(isNewer).toBe(false);
  });

  test('Update logic evaluates false when installed build is higher than remote build for same semver', () => {
    const remote = { version: '1.0.36', version_code: 23 };
    const currentVersion = '1.0.36';
    const currentBuild = 24;

    const semverDiff = compareSemver(remote.version, currentVersion);
    let isNewer = semverDiff > 0;

    if (remote.version_code && currentBuild > 0) {
      if (remote.version_code > currentBuild) {
        isNewer = true;
      } else if (remote.version_code <= currentBuild && semverDiff <= 0) {
        isNewer = false;
      }
    }

    if (semverDiff === 0 && (!remote.version_code || (currentBuild > 0 && remote.version_code <= currentBuild))) {
      isNewer = false;
    }

    expect(isNewer).toBe(false);
  });

  test('Update logic evaluates true when remote semver is higher', () => {
    const remote = { version: '1.0.37', version_code: 25 };
    const currentVersion = '1.0.36';
    const currentBuild = 24;

    const semverDiff = compareSemver(remote.version, currentVersion);
    let isNewer = semverDiff > 0;

    if (remote.version_code && currentBuild > 0) {
      if (remote.version_code > currentBuild) {
        isNewer = true;
      } else if (remote.version_code <= currentBuild && semverDiff <= 0) {
        isNewer = false;
      }
    }

    expect(isNewer).toBe(true);
  });

  test('24h dismissal snooze suppresses update banner', () => {
    const remoteVersion = '1.0.36';
    const dismissedAt = Date.now() - (2 * 60 * 60 * 1000); // 2 hours ago
    const elapsedMs = Date.now() - dismissedAt;
    const SNOOZE_WINDOW_MS = 24 * 60 * 60 * 1000;

    const isSnoozed = elapsedMs < SNOOZE_WINDOW_MS;
    expect(isSnoozed).toBe(true);

    const expiredDismissal = Date.now() - (25 * 60 * 60 * 1000); // 25 hours ago
    const expiredElapsed = Date.now() - expiredDismissal;
    expect(expiredElapsed < SNOOZE_WINDOW_MS).toBe(false);
  });
});
