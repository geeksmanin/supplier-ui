export interface PortalLoginTarget {
  id: string;
  name: string;
  email: string;
  phone: string;
  primaryIdentifier: string;
  hasIdentifier: boolean;
  hasCredentials: boolean;
}

export interface ContactLoginIdentifiers {
  email: string;
  phone: string;
  primaryIdentifier: string;
  hasIdentifier: boolean;
}

const pickFirstNonEmpty = (...values: Array<string | null | undefined>): string => {
  for (const val of values) {
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (trimmed.length > 0) return trimmed;
    }
  }
  return '';
};

export function resolveContactLoginIdentifiers(entity: any): ContactLoginIdentifiers {
  if (!entity || typeof entity !== 'object') {
    return { email: '', phone: '', primaryIdentifier: '', hasIdentifier: false };
  }

  const email = pickFirstNonEmpty(
    entity.email,
    entity.primary_email,
    Array.isArray(entity.emails) ? entity.emails.find((e: any) => e?.is_primary)?.email : undefined,
    Array.isArray(entity.emails) ? entity.emails[0]?.email : undefined
  );

  const phone = pickFirstNonEmpty(
    entity.phone,
    entity.mobile,
    entity.primary_phone,
    entity.phone_number,
    entity.alternate_phone_number,
    Array.isArray(entity.phones) ? entity.phones.find((p: any) => p?.is_primary)?.phone : undefined,
    Array.isArray(entity.phones) ? entity.phones[0]?.phone : undefined
  );

  const primaryIdentifier = email || phone;
  return {
    email,
    phone,
    primaryIdentifier,
    hasIdentifier: Boolean(email || phone),
  };
}

export function buildPortalPersonTarget(entity: any, fallbackName?: string): PortalLoginTarget {
  const identifiers = resolveContactLoginIdentifiers(entity);
  const fullName = pickFirstNonEmpty(
    entity?.name,
    [entity?.first_name, entity?.last_name].filter(Boolean).join(' ').trim(),
    fallbackName,
    identifiers.primaryIdentifier,
    'Customer'
  );

  return {
    id: String(entity?.id || ''),
    name: fullName,
    email: identifiers.email,
    phone: identifiers.phone,
    primaryIdentifier: identifiers.primaryIdentifier,
    hasIdentifier: identifiers.hasIdentifier,
    hasCredentials: Boolean(entity?.has_credentials),
  };
}

export function extractCredentialErrorMessage(
  err: any,
  fallback = 'Failed to update login credentials'
): string {
  const apiError = err?.response?.data?.error;
  if (typeof apiError === 'string' && apiError.trim()) {
    return apiError.trim();
  }
  if (apiError && typeof apiError === 'object' && typeof apiError.message === 'string' && apiError.message.trim()) {
    return apiError.message.trim();
  }
  const topMsg = err?.response?.data?.message;
  if (typeof topMsg === 'string' && topMsg.trim() && topMsg.trim() !== 'Error') {
    return topMsg.trim();
  }
  if (typeof err?.message === 'string' && err.message.trim()) {
    return err.message.trim();
  }
  return fallback;
}
