import { LocalDBFactory } from '../local-db/LocalDBFactory';
import { loadSqlMigrations } from '../local-db/sqlMigrations';

const deviceSettingsSql = import.meta.glob('./device/*.up.sql', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

const appKvSql = import.meta.glob('./app/*.up.sql', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

const tenantKvSql = import.meta.glob('./tenant/*.up.sql', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

const userOutboxSql = import.meta.glob('./user/00[12]_core_outbox*.up.sql', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

const userKvSql = import.meta.glob('./user/003_core_kv.up.sql', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

export const coreOutboxMigrations = loadSqlMigrations(userOutboxSql);

let registered = false;

export function registerCoreMigrations(): void {
  if (registered) return;
  registered = true;
  LocalDBFactory.registerMigrations('device', 'core_device_settings', loadSqlMigrations(deviceSettingsSql));
  LocalDBFactory.registerMigrations('app', 'core_kv', loadSqlMigrations(appKvSql));
  LocalDBFactory.registerMigrations('tenant', 'core_kv', loadSqlMigrations(tenantKvSql));
  LocalDBFactory.registerMigrations('user', 'core_outbox', coreOutboxMigrations);
  LocalDBFactory.registerMigrations('user', 'core_kv', loadSqlMigrations(userKvSql));
}
