import { LocalDBFactory, loadSqlMigrations } from '@geeksman/core-ui';

const userSql = import.meta.glob('./user/*.up.sql', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

export const samwadMigrations = loadSqlMigrations(userSql);

let registered = false;

export function registerSamwadMigrations(): void {
  if (registered) return;
  registered = true;
  LocalDBFactory.registerMigrations('user', 'samwad', samwadMigrations);
}
