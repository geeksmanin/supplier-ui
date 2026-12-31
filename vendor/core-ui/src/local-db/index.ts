export { BaseRepository } from './BaseRepository';
export type { RepositoryExecutor } from './BaseRepository';
export { LocalDB } from './LocalDB';
export { LocalDBFactory } from './LocalDBFactory';
export {
  initializeLocalDatabases,
  ensureLocalDatabasesBooted,
  registerLocalDatabaseBootTask,
} from './boot';
export type { LocalDatabaseBootOptions } from './boot';
export {
  getDeviceSetting,
  setDeviceSetting,
  deleteDeviceSetting,
} from './DeviceSettingsStore';
export { Migrator } from './Migrator';
export { TauriSqliteDriver } from './drivers/tauriDriver';
export { CapacitorSqliteDriver } from './drivers/capacitorDriver';
export {
  registerLoginCallback,
  registerLogoutCallback,
  emitLoginEvent,
  emitLogoutEvent,
} from './AuthLifecycle';
export type { AuthLifecycleContext, AuthLifecycleCallback } from './AuthLifecycle';
export { emitResourceEvent, subscribeResourceEvent } from './ResourceEvents';
export type { ResourceEvent, ResourceEventType } from './ResourceEvents';
export { WebSqliteDriver } from './drivers/webDriver';
export type { OpfsWorkerBridge } from './drivers/webDriver';
export { HttpSqliteDriver } from './drivers/httpDriver';
export type { HttpSqliteConfig } from './drivers/httpDriver';
export { loadSqlMigrations } from './sqlMigrations';
export {
  resolveCurrentUserDB,
  resolveCurrentTenantDB,
  deleteLegacyIndexedDB,
  readLegacyIndexedDBStores,
} from './legacyIdbHelper';
export type {
  DBScope,
  LocalDBStatement,
  Migration,
  QueryResult,
  RuntimePlatform,
  StorageDriver,
  Transaction,
} from './types';
