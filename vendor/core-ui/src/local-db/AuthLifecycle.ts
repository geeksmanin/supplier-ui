export interface AuthLifecycleContext {
  tenantCode: string;
  userId: string;
}

export type AuthLifecycleCallback = (ctx: AuthLifecycleContext) => void | Promise<void>;

const loginCallbacks = new Set<AuthLifecycleCallback>();
const logoutCallbacks = new Set<AuthLifecycleCallback>();

export function registerLoginCallback(cb: AuthLifecycleCallback): () => void {
  loginCallbacks.add(cb);
  return () => loginCallbacks.delete(cb);
}

export function registerLogoutCallback(cb: AuthLifecycleCallback): () => void {
  logoutCallbacks.add(cb);
  return () => logoutCallbacks.delete(cb);
}

export async function emitLoginEvent(ctx: AuthLifecycleContext): Promise<void> {
  for (const cb of loginCallbacks) {
    await cb(ctx);
  }
}

export async function emitLogoutEvent(ctx: AuthLifecycleContext): Promise<void> {
  for (const cb of logoutCallbacks) {
    await cb(ctx);
  }
}
