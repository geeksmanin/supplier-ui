export type ResourceEventType =
  | 'ResourceCreated'
  | 'ResourceUpdated'
  | 'ResourceDeleted'
  | 'ResourcePermissionChanged';

export interface ResourceEvent<T = unknown> {
  resource: string;
  type: ResourceEventType;
  id?: string;
  data?: T;
  reason?: string;
}

const EVENT_NAME = 'geeksman:resource_event';

export function emitResourceEvent<T = unknown>(event: ResourceEvent<T>): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<ResourceEvent<T>>(EVENT_NAME, { detail: event }));
}

export function subscribeResourceEvent<T = unknown>(
  resource: string,
  handler: (event: ResourceEvent<T>) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const listener = (e: Event) => {
    const custom = e as CustomEvent<ResourceEvent<T>>;
    if (custom.detail?.resource === resource) {
      handler(custom.detail);
    }
  };
  window.addEventListener(EVENT_NAME, listener);
  return () => window.removeEventListener(EVENT_NAME, listener);
}
