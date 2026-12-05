import { Notification } from './types';

export interface TabRegistry {
  [tabId: string]: number;
}

const NOTIFICATION_STREAM_TEMPORARILY_PAUSED = false;

export const isNotificationStreamPaused = (): boolean => {
  if (typeof window === 'undefined') {
    return NOTIFICATION_STREAM_TEMPORARILY_PAUSED;
  }

  const override = localStorage.getItem('notification_stream_paused');
  if (override === 'false') return false;
  if (override === 'true') return true;

  const pausedUntil = localStorage.getItem('notification_stream_paused_until');
  if (pausedUntil && Date.now() < Number(pausedUntil)) return true;

  return NOTIFICATION_STREAM_TEMPORARILY_PAUSED;
};

export const defaultShouldAlert = (item: Notification | any): boolean => {
  if (!item) return false;
  return item.type !== 'silent_sync' && item.type !== 'read_state_changed' && item.type !== 'read_all_state_changed';
};

export const parseMetadataSafe = (raw: any): any => {
  if (!raw || typeof raw !== 'string') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
};

export const matchesEntityOrThread = (n: Notification | any, targetId: string): boolean => {
  if (!n || !targetId) return false;
  const rawTarget = String(targetId).trim().toLowerCase();
  const cleanTarget = rawTarget.replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
  const meta = parseMetadataSafe(n.metadata);

  const notifLink = String(n.link || '').toLowerCase();
  const candidates = [
    n.entity_id,
    meta?.entity_id,
    meta?.thread_id,
    meta?.conversation_id,
    meta?.ticket_id,
    meta?.reference_id,
  ]
    .map((val) => String(val || '').toLowerCase())
    .filter(Boolean);

  for (const c of candidates) {
    const cleanCandidate = c.replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
    if (c === rawTarget || c === cleanTarget || cleanCandidate === cleanTarget || cleanCandidate === rawTarget) {
      return true;
    }
  }

  if (notifLink) {
    if ((cleanTarget && notifLink.includes(cleanTarget)) || (rawTarget && notifLink.includes(rawTarget))) {
      return true;
    }
  }

  return false;
};

export const runTabHeartbeatCheck = (tabId: string): boolean => {
  const now = Date.now();
  let registry: TabRegistry = {};
  try {
    const stored = localStorage.getItem('notification_active_tabs');
    if (stored) registry = JSON.parse(stored);
  } catch {
    registry = {};
  }

  const cleanedRegistry: TabRegistry = {};
  Object.keys(registry).forEach((id) => {
    if (now - registry[id] < 8000) {
      cleanedRegistry[id] = registry[id];
    }
  });

  cleanedRegistry[tabId] = now;
  localStorage.setItem('notification_active_tabs', JSON.stringify(cleanedRegistry));
  const sortedTabIds = Object.keys(cleanedRegistry).sort();
  return sortedTabIds.indexOf(tabId) < 5;
};

export const unregisterTabFromRegistry = (tabId: string): void => {
  try {
    const stored = localStorage.getItem('notification_active_tabs');
    if (!stored) return;
    const registry: TabRegistry = JSON.parse(stored);
    delete registry[tabId];
    localStorage.setItem('notification_active_tabs', JSON.stringify(registry));
  } catch {
    // Ignore storage cleanup error
  }
};

export const playNotificationTone = (): void => {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  } catch {
    // Ignore audio context restriction
  }
};
