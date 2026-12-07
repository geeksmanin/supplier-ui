import { apiClient } from '@geeksman/core-ui';
import type { BrandOption } from '../types/ticket';

export interface OrganisationOption {
  id: string;
  name: string;
  code?: string;
  phone?: string;
  email?: string;
}

export interface ContactOption {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  designation?: string;
  department?: string;
  is_primary?: boolean;
}

export interface BrandResolverFunction {
  getBrands: () => Promise<BrandOption[]>;
  resolveBrands: (refType: string, refId: string) => Promise<string[]>;
}

// Default Brand Provider implementation powered by Catalogue & Orders/Subscriptions
export const defaultBrandResolver: BrandResolverFunction = {
  getBrands: async (): Promise<BrandOption[]> => {
    try {
      const res = await apiClient.get('/catalogue/brands');
      const items = res.data?.data || [];
      return items.map((b: any) => ({
        id: b.id ? String(b.id) : b.code,
        name: b.name || b.code,
        code: b.code,
        logo_url: b.logo_url,
      }));
    } catch (err) {
      console.warn('Failed to fetch brands from catalogue', err);
      return [];
    }
  },

  resolveBrands: async (refType: string, refId: string): Promise<string[]> => {
    if (!refId) return [];
    try {
      if (refType === 'sales_order' || refType === 'order') {
        const res = await apiClient.get(`/sales/salesorders/${refId}`).catch(() => apiClient.get(`/sales/orders/${refId}`));
        const order = res.data?.data;
        const brandIds = new Set<string>();
        if (order?.items) {
          for (const item of order.items) {
            if (item.brand_id) brandIds.add(String(item.brand_id));
            if (item.product?.brand_id) brandIds.add(String(item.product.brand_id));
          }
        }
        return Array.from(brandIds);
      } else if (refType === 'subscription') {
        const res = await apiClient.get(`/sales/subscriptions/${refId}`).catch(() => null);
        const sub = res?.data?.data;
        const brandIds = new Set<string>();
        if (sub?.brand_id) brandIds.add(String(sub.brand_id));
        if (sub?.items) {
          for (const item of sub.items) {
            if (item.brand_id) brandIds.add(String(item.brand_id));
          }
        }
        return Array.from(brandIds);
      }
    } catch (err) {
      console.warn(`Failed to resolve brands for ${refType}:${refId}`, err);
    }
    return [];
  },
};

export interface ReferenceOption {
  value: string;
  label: string;
  brand_id?: string;
}

export async function fetchSalesOrders(orgId?: string): Promise<ReferenceOption[]> {
  try {
    const res = await apiClient.get('/sales/salesorders', { params: { limit: 100, ...(orgId ? { customer_id: orgId } : {}) } }).catch(() => apiClient.get('/sales/orders', { params: { limit: 100 } }));
    const items = res.data?.data || [];
    return items.map((o: any) => ({
      value: o.id || o.code,
      label: `${o.order_number || o.code || o.id}${o.total_amount ? ` (₹${o.total_amount})` : ''} - ${o.status || 'Active'}`,
    }));
  } catch (err) {
    console.warn('Failed to fetch sales orders', err);
    return [];
  }
}

export async function fetchSubscriptionsList(orgId?: string): Promise<ReferenceOption[]> {
  try {
    const res = await apiClient.get('/sales/subscriptions', { params: { limit: 100, ...(orgId ? { customer_id: orgId } : {}) } });
    const items = res.data?.data || [];
    return items.map((s: any) => {
      const name = s.subscription_name || s.product_name || s.name || s.plan_name || s.product?.name || 'Subscription';
      const lic = s.license_number ? ` (License: ${s.license_number})` : '';
      const status = s.status ? ` [${s.status}]` : '';
      return {
        value: s.id,
        label: `${name}${lic}${status}`.trim(),
        brand_id: s.brand_id || s.product?.brand_id,
      };
    });
  } catch (err) {
    console.warn('Failed to fetch subscriptions', err);
    return [];
  }
}

export async function fetchQuotations(orgId?: string): Promise<ReferenceOption[]> {
  try {
    const res = await apiClient.get('/sales/quotations', { params: { limit: 100, ...(orgId ? { customer_id: orgId } : {}) } });
    const items = res.data?.data || [];
    return items.map((q: any) => ({
      value: q.id || q.code,
      label: `${q.quotation_number || q.code || q.id} - ${q.status || 'Draft'}`,
    }));
  } catch (err) {
    console.warn('Failed to fetch quotations', err);
    return [];
  }
}

export interface ReferenceItemOption {
  value: string;
  label: string;
  product_id?: string;
  variant_id?: string;
  brand_id?: string;
  license_number?: string;
}

export async function fetchReferenceItems(refType: string, refId: string): Promise<ReferenceItemOption[]> {
  if (!refId) return [];
  try {
    if (refType === 'sales_order' || refType === 'order') {
      const res = await apiClient.get(`/sales/salesorders/${refId}`).catch(() => apiClient.get(`/sales/orders/${refId}`));
      const order = res.data?.data;
      const lines = order?.items || order?.lines || [];
      return lines.map((l: any) => ({
        value: String(l.variant_id || l.product_id || l.id),
        label: `${l.product_name_snapshot || l.name || 'Product'} ${l.license_number ? `(License: ${l.license_number})` : ''} ${l.sku ? `[${l.sku}]` : ''}`.trim(),
        product_id: l.product_id ? String(l.product_id) : undefined,
        variant_id: l.variant_id ? String(l.variant_id) : undefined,
        brand_id: l.brand_id ? String(l.brand_id) : (l.product?.brand_id ? String(l.product.brand_id) : undefined),
        license_number: l.license_number,
      }));
    } else if (refType === 'subscription') {
      const res = await apiClient.get(`/sales/subscriptions/${refId}`).catch(() => null);
      const sub = res?.data?.data;
      if (sub) {
        return [{
          value: String(sub.id),
          label: `${sub.subscription_name || sub.name || 'Subscription'} ${sub.license_number ? `(License: ${sub.license_number})` : ''}`.trim(),
          product_id: sub.product_id ? String(sub.product_id) : undefined,
          variant_id: sub.product_variant_id ? String(sub.product_variant_id) : undefined,
          brand_id: sub.brand_id ? String(sub.brand_id) : undefined,
          license_number: sub.license_number,
        }];
      }
    } else if (refType === 'quotation') {
      const res = await apiClient.get(`/sales/quotations/${refId}`).catch(() => null);
      const quote = res?.data?.data;
      const lines = quote?.items || quote?.lines || [];
      return lines.map((l: any) => ({
        value: String(l.variant_id || l.product_id || l.id),
        label: `${l.product_name_snapshot || l.name || 'Item'} ${l.sku ? `[${l.sku}]` : ''}`.trim(),
        product_id: l.product_id ? String(l.product_id) : undefined,
        variant_id: l.variant_id ? String(l.variant_id) : undefined,
        brand_id: l.brand_id ? String(l.brand_id) : (l.product?.brand_id ? String(l.product.brand_id) : undefined),
      }));
    }
  } catch (err) {
    console.warn(`Failed to fetch reference items for ${refType}:${refId}`, err);
  }
  return [];
}

export async function fetchOrganisations(search = ''): Promise<OrganisationOption[]> {
  try {
    const res = await apiClient.get('/contacts/organisations', { params: { search, limit: 100 } });
    const items = res.data?.data || [];
    return items.map((org: any) => ({
      id: org.id,
      name: org.name,
      code: org.code,
      phone: org.phone,
      email: org.email,
    }));
  } catch (err) {
    console.error('Failed to fetch organisations', err);
    return [];
  }
}

export async function fetchOrganisationContacts(orgId: string): Promise<ContactOption[]> {
  if (!orgId) return [];
  try {
    // 1. Primary: fetch mapped contacts for the specific organisation
    const res = await apiClient.get(`/contacts/organisations/${orgId}/contacts`);
    let items = res.data?.data;

    // 2. Fallback: fetch organisation detail directly if contacts list was empty
    if (!Array.isArray(items) || items.length === 0) {
      const orgRes = await apiClient.get(`/contacts/organisations/${orgId}`).catch(() => null);
      const orgData = orgRes?.data?.data;
      if (orgData) {
        items = orgData.contacts || orgData.linked_contacts || [];
      }
    }

    if (!Array.isArray(items)) {
      return [];
    }

    return items
      .filter((c: any) => c && c.id)
      .map((c: any) => {
        const fullName =
          c.display_name ||
          [c.first_name, c.last_name].filter(Boolean).join(' ') ||
          c.name ||
          c.contact_person_name ||
          '';

        return {
          id: c.id,
          name: fullName || 'Contact Person',
          phone: c.phone || c.mobile || c.phone_number || '',
          email: c.email || '',
          designation: c.designation || c.designation_str || c.contact_person_designation || c.role || '',
          department: c.department || '',
          is_primary: Boolean(c.is_primary || c.is_poc),
        };
      });
  } catch (err) {
    console.error(`Failed to fetch mapped contacts for organisation ${orgId}`, err);
    return [];
  }
}

export async function createQuickContact(orgId: string, payload: {
  name: string;
  phone?: string;
  email?: string;
  designation?: string;
  department?: string;
}): Promise<ContactOption> {
  const cleanPhone = payload.phone?.trim() || `+9190000${Math.floor(10000 + Math.random() * 90000)}`;

  // Create contact with linked organisation mapping via real backend endpoint
  const res = await apiClient.post(`/contacts/organisations/${orgId}/contacts`, {
    phone: cleanPhone,
    designation: payload.designation || '',
    department: payload.department || '',
    is_poc: true,
    is_primary: true,
    create_contact: {
      display_name: payload.name.trim(),
      phone: cleanPhone,
      email: payload.email || '',
      designation: payload.designation || '',
    },
  });

  const created = res.data?.data;
  const contactId = created?.contact_id || created?.id || `c-${Date.now()}`;

  return {
    id: contactId,
    name: payload.name.trim(),
    phone: payload.phone || '',
    email: payload.email || '',
    designation: payload.designation || '',
    department: payload.department || '',
    is_primary: true,
  };
}
