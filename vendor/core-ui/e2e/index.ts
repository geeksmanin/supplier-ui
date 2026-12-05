export {
  UI_APP_PROFILES,
  resolveBackendURL,
  ensureBackendAndLicenseReady,
  ensurePlatformAdminToken,
  resolveAdminActor,
  provisionStaffActor,
  provisionCustomerActor,
  provisionSupplierActor,
  seedAuthContext,
  createStorageState,
  type UIAppTarget,
  type ActorRole,
  type UIAppProfile,
  type TestActor,
  type ResolveAdminOptions,
  type ProvisionStaffOptions,
  type ProvisionPortalOptions,
  type SeedAuthOptions,
} from './auth.e2e';

export {
  createStudioController,
  persistStudioSteps,
  studioTest,
  type StudioController,
  type StudioStepRecord,
} from './studio.e2e';

export {
  qaTest,
  expect,
  createQAHelper,
  attachRuntimeTraps,
  resolvePortalBaseURL,
  type QAActorKey,
  type QAEnvManifest,
  type RuntimeTrapOptions,
  type RuntimeTrapHandle,
  type OpenPortalOptions,
  type PortalSession,
  type QACredentialsInput,
  type QAHelper,
} from './qa.fixture';
