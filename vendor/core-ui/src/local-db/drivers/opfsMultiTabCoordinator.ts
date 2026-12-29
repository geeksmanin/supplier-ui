export type OpfsRpcMethod = 'open' | 'execute' | 'query' | 'deleteDatabase';

export interface OpfsRpcRequest {
  id: string;
  dbName: string;
  method: OpfsRpcMethod;
  sql?: string;
  params?: unknown[];
}

export interface OpfsRpcResponse {
  id: string;
  result?: unknown;
  error?: string;
}

type LocalHandler = (req: OpfsRpcRequest) => Promise<unknown>;

const LOCK_NAME = 'geeksman-opfs-sqlite-leader';
const CHANNEL_NAME = 'geeksman-opfs-sqlite-rpc';

let isLeader = false;
let electionStarted = false;
let activeHandler: LocalHandler | null = null;
let rpcChannel: BroadcastChannel | null = null;
let leaderReadyResolve: (() => void) | null = null;
const pendingRpcs = new Map<string, { resolve: (v: unknown) => void; reject: (e: Error) => void; timer: ReturnType<typeof setTimeout> }>();

function formatRpcError(err: unknown): string {
  if (typeof err === 'string') return err;
  if (err && typeof err === 'object') {
    const obj = err as { message?: unknown; result?: { message?: unknown } };
    if (typeof obj.result?.message === 'string' && obj.result.message) return obj.result.message;
    if (typeof obj.message === 'string' && obj.message) return obj.message;
    try {
      return JSON.stringify(err);
    } catch {
      return 'OPFS RPC failed';
    }
  }
  return 'OPFS RPC failed';
}

function getChannel(): BroadcastChannel | null {
  if (typeof BroadcastChannel === 'undefined') return null;
  if (!rpcChannel) {
    rpcChannel = new BroadcastChannel(CHANNEL_NAME);
    rpcChannel.onmessage = (event: MessageEvent) => {
      const data = event.data as { kind?: string; payload?: OpfsRpcRequest | OpfsRpcResponse };
      if (!data?.kind || !data.payload) return;

      if (data.kind === 'req' && isLeader && activeHandler) {
        const req = data.payload as OpfsRpcRequest;
        activeHandler(req)
          .then((result) => {
            rpcChannel?.postMessage({ kind: 'res', payload: { id: req.id, result } satisfies OpfsRpcResponse });
          })
          .catch((err) => {
            rpcChannel?.postMessage({
              kind: 'res',
              payload: { id: req.id, error: formatRpcError(err) } satisfies OpfsRpcResponse,
            });
          });
      } else if (data.kind === 'res') {
        const res = data.payload as OpfsRpcResponse;
        const entry = pendingRpcs.get(res.id);
        if (entry) {
          pendingRpcs.delete(res.id);
          clearTimeout(entry.timer);
          if (res.error) entry.reject(new Error(res.error));
          else entry.resolve(res.result);
        }
      }
    };
  }
  return rpcChannel;
}

export function startOpfsLeaderElection(handler: LocalHandler): void {
  activeHandler = handler;
  if (electionStarted) return;
  electionStarted = true;
  getChannel();

  if (typeof navigator === 'undefined' || !navigator.locks?.request) {
    isLeader = true;
    return;
  }

  void navigator.locks.request(LOCK_NAME, { mode: 'exclusive' }, () => {
    isLeader = true;
    leaderReadyResolve?.();
    leaderReadyResolve = null;
    // Hold the exclusive Web Lock until this tab closes or navigates away.
    return new Promise<void>(() => { });
  });
}

export async function dispatchOpfsRpc<T = unknown>(req: Omit<OpfsRpcRequest, 'id'>): Promise<T> {
  if (!activeHandler) {
    throw new Error('OPFS local handler not registered');
  }
  if (isLeader) {
    return (await activeHandler({ ...req, id: 'local' })) as T;
  }

  const ch = getChannel();
  if (!ch || typeof navigator === 'undefined' || !navigator.locks?.request) {
    return (await activeHandler({ ...req, id: 'local' })) as T;
  }

  // Probe whether a leader actually holds the lock right now; if free, wait briefly for election.
  const lockProbe = await navigator.locks.request(LOCK_NAME, { ifAvailable: true }, (lock) => Boolean(lock));
  if (lockProbe || isLeader) {
    await new Promise<void>((resolve) => {
      if (isLeader) return resolve();
      leaderReadyResolve = resolve;
      setTimeout(resolve, 250);
    });
    if (isLeader) {
      return (await activeHandler({ ...req, id: 'local' })) as T;
    }
  }

  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      pendingRpcs.delete(id);
      if (isLeader && activeHandler) {
        activeHandler({ ...req, id: 'local' }).then((r) => resolve(r as T)).catch(reject);
      } else {
        reject(new Error(`OPFS RPC timeout for ${req.method} (${req.dbName})`));
      }
    }, 8000);

    pendingRpcs.set(id, {
      resolve: (v) => resolve(v as T),
      reject,
      timer,
    });
    ch.postMessage({ kind: 'req', payload: { ...req, id } satisfies OpfsRpcRequest });
  });
}
