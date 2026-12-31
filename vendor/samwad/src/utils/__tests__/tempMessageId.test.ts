import { describe, it, expect } from 'vitest';
import { generateTempMessageId } from '../tempMessageId';

describe('generateTempMessageId', () => {
  it('always starts with temp- prefix and produces unique IDs within the same millisecond', () => {
    const fixedNow = 1700000000000;
    const ids = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const id = generateTempMessageId(fixedNow);
      expect(id.startsWith('temp-')).toBe(true);
      expect(id).toContain(`temp-${fixedNow}-`);
      ids.add(id);
    }
    expect(ids.size).toBe(100);
  });
});
