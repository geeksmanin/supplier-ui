const GENERIC_PLACEHOLDERS = new Set([
  'standard plan',
  'default',
  'software subscription',
]);

function trimSegment(segment: string): string {
  return segment.replace(/^[\s\-–—|:·]+|[\s\-–—|:·]+$/g, '').trim();
}

/**
 * Splits a subscription product/plan string on common separators (" - ", " | ", " · ")
 * and returns unique non-empty segments in original order (case-insensitive deduplication).
 */
export function dedupeSubscriptionSegments(value?: string): string[] {
  const raw = String(value || '').trim();
  if (!raw) return [];

  const parts = raw
    .split(/\s+(?:[-–—|·])\s+/)
    .map(trimSegment)
    .filter(Boolean);

  const unique: string[] = [];
  const seen = new Set<string>();
  for (const part of parts) {
    const key = part.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(part);
    }
  }
  return unique;
}

/**
 * Deduplicates segments within a single subscription display string.
 * Example: "Gold Edition - Gold Edition" -> "Gold Edition".
 */
export function normalizeSubscriptionLabel(value?: string): string {
  return dedupeSubscriptionSegments(value).join(' - ');
}

/**
 * Combines product/subscription name and edition/plan name cleanly:
 * - Identical (e.g. "Gold Edition" & "Gold Edition") -> "Gold Edition"
 * - Distinct (e.g. "Marg ERP Software" & "Gold Edition") -> "Marg ERP Software - Gold Edition"
 */
export function resolveSubscriptionDisplayName(
  name?: string,
  planOrEdition?: string
): string {
  const nameSegments = dedupeSubscriptionSegments(name);
  const seen = new Set(nameSegments.map((seg) => seg.toLowerCase()));
  const combined = [...nameSegments];

  const editionSegments = dedupeSubscriptionSegments(planOrEdition);
  for (const seg of editionSegments) {
    const key = seg.toLowerCase();
    if (combined.length > 0 && GENERIC_PLACEHOLDERS.has(key)) {
      continue;
    }
    if (!seen.has(key)) {
      seen.add(key);
      combined.push(seg);
    }
  }

  return combined.join(' - ');
}

/**
 * Builds a clean reference label for ticket payloads and headers without duplicating plan names.
 */
export function formatSubscriptionReferenceName(sub?: {
  name?: string;
  plan_name?: string;
}): string {
  return resolveSubscriptionDisplayName(sub?.name, sub?.plan_name) || 'Subscription';
}

/**
 * Builds the dropdown option label retaining license number, remarks, and status indicator:
 * e.g. "Gold Edition • LIC-1001 • Main Office (ACTIVE)".
 */
export function formatSubscriptionDropdownLabel(sub?: {
  name?: string;
  plan_name?: string;
  status?: string;
  license_key?: string;
  remarks?: string;
}): string {
  const displayName = formatSubscriptionReferenceName(sub);
  const licenseKey = String(sub?.license_key || '').trim();
  const remarks = String(sub?.remarks || '').trim();
  const status = String(sub?.status || '').trim();

  const parts = [displayName];
  if (licenseKey) parts.push(licenseKey);
  if (remarks) parts.push(remarks);
  const baseLabel = parts.join(' • ');
  return status ? `${baseLabel} (${status})` : baseLabel;
}
