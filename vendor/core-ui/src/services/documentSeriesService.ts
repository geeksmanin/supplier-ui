import { apiClient } from '../api/client';

export type SeriesDomain = 'SALES' | 'PURCHASE' | 'ACCOUNTING' | 'INVENTORY';

export type DocumentType =
  | 'SALES_INVOICE'
  | 'SALES_ORDER'
  | 'DELIVERY_CHALLAN'
  | 'QUOTATION'
  | 'ENQUIRY'
  | 'SALES_RETURN'
  | 'PURCHASE_REQUISITION'
  | 'RFQ'
  | 'PURCHASE_ORDER'
  | 'GOODS_RECEIPT'
  | 'PURCHASE_INVOICE'
  | 'PURCHASE_RETURN'
  | 'PAYMENT'
  | 'RECEIPT'
  | 'JOURNAL'
  | 'CONTRA'
  | 'CREDIT_NOTE'
  | 'DEBIT_NOTE'
  | 'INTERNAL_TRANSFER'
  | 'STOCK_ADJUSTMENT'
  | (string & {});

export type ResetPolicy = 'NEVER';

export interface DocumentTypeMeta {
  code: DocumentType;
  label: string;
  domain: SeriesDomain;
  default_prefix: string;
}

export interface DocumentSeries {
  id: number;
  document_type: DocumentType;
  business_code: string;
  series_code: string;
  name: string;
  prefix: string;
  separator: string;
  padding_digits: number;
  start_number: number;
  next_number: number;
  is_default: boolean;
  is_active: boolean;
  allow_manual_override: boolean;
  reset_policy: ResetPolicy;
  next_preview: string;
  created_at?: string;
  updated_at?: string;
}

export interface ListSeriesParams {
  document_type?: DocumentType;
  domain?: SeriesDomain;
  business_code?: string;
  active_only?: boolean;
  include_all?: boolean;
}

export interface ListSeriesResponse {
  items: DocumentSeries[];
  default_series_id?: number;
}

export interface CreateSeriesPayload {
  document_type: DocumentType;
  business_code?: string;
  series_code: string;
  name: string;
  prefix: string;
  separator: string;
  padding_digits: number;
  start_number: number;
  next_number?: number;
  is_default: boolean;
  is_active?: boolean;
  allow_manual_override: boolean;
}

export interface UpdateSeriesPayload {
  name?: string;
  prefix?: string;
  separator?: string;
  padding_digits?: number;
  next_number?: number;
  is_default?: boolean;
  is_active?: boolean;
  allow_manual_override?: boolean;
}

/**
 * Pure client-side preview formatter mirroring core/series FormatNumber
 * (e.g. prefix="C", separator="", padding=6, next=17 -> "C000017").
 */
export function formatSeriesPreview(
  prefix: string,
  separator: string,
  paddingDigits: number,
  nextNumber: number
): string {
  const safePad = Math.min(12, Math.max(1, Number.isFinite(paddingDigits) ? paddingDigits : 5));
  const safeSeq = Math.max(1, Math.floor(Number.isFinite(nextNumber) ? nextNumber : 1));
  return `${(prefix || '').trim()}${separator || ''}${String(safeSeq).padStart(safePad, '0')}`;
}

export async function fetchDocumentSeriesTypes(domain?: SeriesDomain): Promise<DocumentTypeMeta[]> {
  const res = await apiClient.get('/document-series/types', {
    params: domain ? { domain } : undefined,
  });
  return res.data?.data || [];
}

export async function fetchDocumentSeriesList(
  params: ListSeriesParams = {}
): Promise<ListSeriesResponse> {
  const res = await apiClient.get('/document-series', {
    params: {
      ...(params.document_type ? { document_type: params.document_type } : {}),
      ...(params.domain ? { domain: params.domain } : {}),
      ...(params.business_code ? { business_code: params.business_code } : {}),
      ...(params.active_only !== undefined ? { active_only: params.active_only } : {}),
      ...(params.include_all !== undefined ? { include_all: params.include_all } : {}),
    },
  });
  const payload = res.data?.data || {};
  return {
    items: Array.isArray(payload.items) ? payload.items : [],
    default_series_id: payload.default_series_id,
  };
}

export async function createDocumentSeries(payload: CreateSeriesPayload): Promise<DocumentSeries> {
  const res = await apiClient.post('/document-series', payload);
  return res.data?.data;
}

export async function updateDocumentSeries(
  id: number,
  payload: UpdateSeriesPayload
): Promise<DocumentSeries> {
  const res = await apiClient.put(`/document-series/${id}`, payload);
  return res.data?.data;
}

export async function deleteDocumentSeries(id: number): Promise<void> {
  await apiClient.delete(`/document-series/${id}`);
}

export async function setDefaultDocumentSeries(id: number): Promise<DocumentSeries> {
  const res = await apiClient.post(`/document-series/${id}/set-default`);
  return res.data?.data;
}
