/**
 * Extracts a normalized identity fingerprint from a media URL or file path.
 * Strips query parameters, hashes, origin protocols, and resolves to the core file UUID / filename.
 * E.g.
 * - 'http://localhost:8089/api/v1/media/file/550e8400-e29b-41d4-a716-446655440000.png?thumb=true'
 * - '/api/v1/media/file/550e8400-e29b-41d4-a716-446655440000.png'
 * - '550e8400-e29b-41d4-a716-446655440000.png'
 * All produce the fingerprint: '550e8400-e29b-41d4-a716-446655440000.png'.
 */
export function getPhotoFingerprint(url: string): string {
  if (!url) return '';
  const clean = String(url).trim().split('?')[0].split('#')[0];
  const fileMatch = clean.match(/(?:media\/file\/|\/media\/|\/)([a-zA-Z0-9_\-\.]+\.[a-zA-Z0-9]+)$/i);
  if (fileMatch) return fileMatch[1].toLowerCase();

  const uuidMatch = clean.match(/([a-zA-Z0-9_\-]{16,})/);
  if (uuidMatch) return uuidMatch[1].toLowerCase();

  return clean.toLowerCase();
}

/**
 * Deduplicates photo URLs across heterogeneous formats (relative paths, absolute URLs,
 * JSON array strings, and SQL NullString wrappers), eliminating duplicate renderings.
 */
export function deduplicatePhotoUrls(...inputs: (string | string[] | undefined | null | any)[]): string[] {
  const result: string[] = [];
  const seenFingerprints = new Set<string>();

  const processUrl = (u: any) => {
    if (!u) return;
    if (typeof u === 'object') {
      if (typeof u.String === 'string') u = u.String;
      else if (typeof u.url === 'string') u = u.url;
    }
    if (typeof u !== 'string') return;
    const trimmed = u.trim();
    if (!trimmed) return;

    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          parsed.forEach(processUrl);
          return;
        }
      } catch {}
    }

    const fp = getPhotoFingerprint(trimmed);
    if (!seenFingerprints.has(fp)) {
      seenFingerprints.add(fp);
      result.push(trimmed);
    }
  };

  for (const inp of inputs) {
    if (Array.isArray(inp)) {
      inp.forEach(processUrl);
    } else {
      processUrl(inp);
    }
  }

  return result;
}

