import type { Migration, Transaction } from './types';

const MIGRATIONS_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS _migrations (
  module TEXT NOT NULL,
  version INTEGER NOT NULL,
  applied_at TEXT NOT NULL,
  PRIMARY KEY (module, version)
);
`;

/**
 * Runs modular, versioned SQL migrations once per database connection open.
 * Mirrors the Go core library's idempotent migration pattern.
 */
export class Migrator {
  static async run(
    tx: Transaction,
    registry: Map<string, Migration[]>
  ): Promise<void> {
    await tx.execute(MIGRATIONS_TABLE_SQL);

    const appliedRows = await tx.query<{ module: string; version: number }>(
      'SELECT module, version FROM _migrations'
    );
    const applied = new Set(
      appliedRows.map((r) => `${r.module}:${r.version}`)
    );

    for (const [moduleName, migrations] of registry.entries()) {
      const sorted = [...migrations].sort((a, b) => a.version - b.version);
      for (const m of sorted) {
        const key = `${moduleName}:${m.version}`;
        if (applied.has(key)) continue;

        const statements = m.up
          .split(';')
          .map((s) => s.trim())
          .filter(Boolean);

        for (const stmt of statements) {
          await tx.execute(stmt);
        }

        await tx.execute(
          'INSERT INTO _migrations (module, version, applied_at) VALUES (?, ?, ?)',
          [moduleName, m.version, new Date().toISOString()]
        );
        applied.add(key);
      }
    }
  }
}
