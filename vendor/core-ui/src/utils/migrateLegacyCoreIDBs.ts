import { migrateFormDefaultsFromIDB } from './defaultsStore';
import { migrateFormDraftsFromIDB } from './draftStore';
import { migrateSettingsFromIDB } from './settingsStore';
import { migrateParkedBillsFromIDB } from '../components/FastVoucher/useVoucherParking';

let bootMigrationStarted = false;

/**
 * Runs one-time background migration + cleanup for all remaining legacy Core IndexedDB
 * databases (`GeeksmanErpFormDefaults`, `GeeksmanErpFormDrafts`, `GeeksmanErpSettings`,
 * `GeeksmanErpParkedBillsDB`) into SQLite on app boot so users don't have to open each
 * individual form module first.
 */
export async function migrateAllLegacyCoreIndexedDBs(): Promise<void> {
  if (bootMigrationStarted) return;
  bootMigrationStarted = true;
  await Promise.allSettled([
    migrateFormDefaultsFromIDB(),
    migrateFormDraftsFromIDB(),
    migrateSettingsFromIDB(),
    migrateParkedBillsFromIDB(),
  ]);
}
