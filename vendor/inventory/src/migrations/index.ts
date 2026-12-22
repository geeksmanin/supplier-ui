import { LocalDBFactory, loadSqlMigrations } from '@geeksman/core-ui/local-db';

const tenantSql = import.meta.glob('./tenant/*.up.sql', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

const appSql = import.meta.glob('./app/*.up.sql', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

let registered = false;

export function registerInventoryMigrations(): void {
  if (registered) return;
  registered = true;
  LocalDBFactory.registerMigrations('tenant', 'inventory_live_stocks', loadSqlMigrations(tenantSql));
  LocalDBFactory.registerMigrations('app', 'inventory_live_stocks', loadSqlMigrations(appSql));
}
