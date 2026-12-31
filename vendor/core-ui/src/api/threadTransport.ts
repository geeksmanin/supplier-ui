export interface ThreadTransport {
  requestThreads: (params?: Record<string, any>) => Promise<any>;
  requestThreadMessages: (threadId: string, params?: Record<string, any>) => Promise<any>;
  postThreadMessage: (threadId: string, payload: any) => Promise<any>;
}

let activeThreadTransport: ThreadTransport | null = null;

export function registerThreadTransport(transport: ThreadTransport): void {
  activeThreadTransport = transport;
}

export function getThreadTransport(): ThreadTransport {
  if (!activeThreadTransport) {
    throw new Error('[ThreadTransport] No thread transport registered');
  }
  return activeThreadTransport;
}
