let tempMessageSeq = 0;

/**
 * Generates a collision-resistant temporary message ID with the `temp-` prefix
 * required by optimistic UI dedup/purge and outbox key tracking.
 */
export function generateTempMessageId(now = Date.now()): string {
  tempMessageSeq = (tempMessageSeq + 1) % 1_000_000;
  const randomSuffix =
    typeof globalThis !== 'undefined' &&
    globalThis.crypto &&
    typeof globalThis.crypto.randomUUID === 'function'
      ? globalThis.crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 10).padEnd(8, '0');
  return `temp-${now}-${tempMessageSeq}-${randomSuffix}`;
}
