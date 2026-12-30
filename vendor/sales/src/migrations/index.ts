import { LocalDBFactory, loadSqlMigrations } from '@geeksman/core-ui/local-db';

const userSql = import.meta.glob('./user/*.up.sql', {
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

export function registerSalesMigrations(): void {
  if (registered) return;
  registered = true;
  LocalDBFactory.registerMigrations('user', 'customer_cart', loadSqlMigrations(userSql));
  LocalDBFactory.registerMigrations('app', 'customer_cart', loadSqlMigrations(appSql));
}
