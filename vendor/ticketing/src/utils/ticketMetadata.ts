export function extractStringField(val: unknown): string {
  if (val === null || val === undefined) return '';
  if (typeof val === 'object' && 'String' in (val as Record<string, unknown>)) {
    const obj = val as { String?: unknown; Valid?: boolean };
    if ('Valid' in obj && obj.Valid === false) return '';
    return String(obj.String ?? '').trim();
  }
  return String(val).trim();
}

/**
 * Formats a raw phone string into clean WhatsApp `wa.me/<digits>` format:
 * strips non-digits, removes leading trunk zeros (e.g. 09350609309 -> 9350609309),
 * and defaults 10-digit local numbers to country code 91 (919350609309).
 */
export function formatWhatsAppDigits(rawPhone?: string): string {
  const digitsOnly = String(rawPhone || '').replace(/[^0-9]/g, '');
  if (!digitsOnly) return '';
  const withoutLeadingZeros = digitsOnly.replace(/^0+/, '');
  if (!withoutLeadingZeros) return '';
  if (withoutLeadingZeros.length === 10) {
    return `91${withoutLeadingZeros}`;
  }
  return withoutLeadingZeros;
}

export function resolveTicketPriority(raw: any, fallback = 'medium'): string {
  const meta = raw?.metadata && typeof raw.metadata === 'object' ? raw.metadata : {};
  const val = extractStringField(raw?.priority) || extractStringField(meta.priority) || extractStringField(meta.urgency);
  return val ? val.toLowerCase() : fallback;
}

export function resolveTicketCallerPhone(raw: any): string {
  const meta = raw?.metadata && typeof raw.metadata === 'object' ? raw.metadata : {};
  return (
    extractStringField(raw?.caller_phone) ||
    extractStringField(meta.caller_phone) ||
    extractStringField(meta.callback_contact) ||
    extractStringField(raw?.callback_contact)
  );
}

export function resolveTicketSubscriptionName(raw: any): string {
  const meta = raw?.metadata && typeof raw.metadata === 'object' ? raw.metadata : {};
  return (
    extractStringField(raw?.subscription_name) ||
    extractStringField(meta.subscription_name) ||
    extractStringField(raw?.reference_name) ||
    extractStringField(meta.reference_name)
  );
}

export function resolveTicketOrgName(raw: any): string {
  const meta = raw?.metadata && typeof raw.metadata === 'object' ? raw.metadata : {};
  return (
    extractStringField(raw?.owner_name) ||
    extractStringField(raw?.organisation_name) ||
    extractStringField(meta.organisation_name)
  );
}
