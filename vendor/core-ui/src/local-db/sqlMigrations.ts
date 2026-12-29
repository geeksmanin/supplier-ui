import type { Migration } from './types';

/**
 * Parses Vite raw-imported `.up.sql` migration files into sorted, version-validated
 * `Migration[]` objects matching the backend `migrations/{app,tenant,user}/NNN_*.up.sql` layout.
 */
export function loadSqlMigrations(modules: Record<string, string>): Migration[] {
  const seen = new Set<number>();
  const list: Migration[] = [];

  for (const [filePath, sql] of Object.entries(modules)) {
    const fileName = filePath.split('/').pop() || filePath;
    const match = fileName.match(/^(\d+)_.*\.up\.sql$/);
    if (!match) {
      throw new Error(
        `Invalid migration filename "${filePath}". Expected sequential pattern "NNN_<name>.up.sql" (e.g. 001_init.up.sql).`
      );
    }
    const version = Number.parseInt(match[1], 10);
    if (!Number.isFinite(version) || version <= 0) {
      throw new Error(`Invalid migration version in "${filePath}"`);
    }
    if (seen.has(version)) {
      throw new Error(`Duplicate migration version ${version} detected at "${filePath}"`);
    }
    seen.add(version);
    list.push({ version, up: sql });
  }

  return list.sort((a, b) => a.version - b.version);
}
