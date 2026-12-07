import { Organisation } from './types';

/** Sentinel ID representing the "+ Create Organisation" option in dropdowns */
export const CREATE_NEW_ORG_ID = '__CREATE_NEW_ORGANISATION__';

/** Formats city, district, state into a clean compact string */
export const formatOrganisationLocation = (org: Organisation): string => {
  if (!org) return '';
  const addr = org.addresses && org.addresses.length > 0
    ? (org.addresses.find((a) => a.is_default) || org.addresses[0])
    : null;

  if (!addr) {
    if (org.billing_address) {
      const b = org.billing_address;
      const parts = [b.city, b.state].filter(Boolean);
      return parts.join(', ');
    }
    return '';
  }

  const parts = [addr.city, addr.district, addr.state].filter(Boolean);
  const uniqueParts: string[] = [];
  parts.forEach((p) => {
    if (p && !uniqueParts.some((u) => u.toLowerCase() === p.toLowerCase())) {
      uniqueParts.push(p);
    }
  });

  const locationStr = uniqueParts.join(', ');
  if (addr.postal_code) {
    return locationStr ? `${locationStr} - ${addr.postal_code}` : addr.postal_code;
  }
  return locationStr;
};

/** Extracts primary contact name and phone */
export const getOrganisationPrimaryContact = (
  org: Organisation
): { name: string; phone?: string; designation?: string } | null => {
  if (!org) return null;

  if (org.primary_contact_name && org.primary_contact_name.trim()) {
    return {
      name: org.primary_contact_name.trim(),
      phone: org.primary_contact_phone,
      designation: org.primary_contact_designation,
    };
  }

  if (org.contacts && org.contacts.length > 0) {
    const contact = org.contacts.find((c) => c.is_primary) || org.contacts[0];
    if (contact && (contact.full_name || contact.mobile_no)) {
      return {
        name: contact.full_name || 'Primary Contact',
        phone: contact.mobile_no,
        designation: contact.designation,
      };
    }
  }

  if (org.contact_person && org.contact_person.trim()) {
    return {
      name: org.contact_person.trim(),
      designation: org.contact_person_designation,
    };
  }

  return null;
};
