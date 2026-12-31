import { apiClient } from '@geeksman/core-ui';

export interface OfficialGstCaptchaResponse {
  captchaBase64: string;
}

export interface OfficialGstTaxpayerDetails {
  gstin: string;
  legalName?: string;
  tradeName?: string;
  status?: string;
  taxpayerType?: string;
  constitutionOfBusiness?: string;
  registrationDate?: string;
  stateJurisdiction?: string;
  centerJurisdiction?: string;
  principalAddress?: string;
  aadhaarVerifiedFlag?: string;
  aadhaarVerificationDate?: string;
  natureOfBusinessActivities?: string[];
  additionalTradeNames?: string[];
  einvoiceStatus?: string;
  isFieldVisitConducted?: string;
  raw?: any;
}

export interface SharedStatutoryMatch {
  organisation_id: string;
  code: string;
  name: string;
  trade_name: string;
  gst: string;
  pan: string;
  is_primary: boolean;
}

export function deduplicateTradeNames(primary?: string, additional?: unknown): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const push = (val: unknown) => {
    if (typeof val !== 'string') return;
    const trimmed = val.trim();
    if (!trimmed) return;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(trimmed);
    }
  };
  push(primary);
  if (Array.isArray(additional)) {
    for (const item of additional) {
      push(item);
    }
  }
  return out;
}

/**
 * Helper to map official Government GST Portal API response fields to OfficialGstTaxpayerDetails interface
 */
export function mapOfficialGstResponse(json: any, fallbackGstin: string): OfficialGstTaxpayerDetails {
  const pradr = json.pradr || json.principal_address || {};
  const principalAddressStr = typeof pradr === 'string' ? pradr : (pradr.adr || pradr.address || '');

  return {
    gstin: json.gstin || fallbackGstin,
    legalName: json.lgnm || json.legalName || json.legal_name || json.tradeNam || json.tradeName,
    tradeName: json.tradeNam || json.tradeName || json.trade_name || json.lgnm || json.legalName,
    status: json.sts || json.status || json.gst_status,
    taxpayerType: json.dty || json.taxpayerType || json.tax_payer_type,
    constitutionOfBusiness: json.ctb || json.constitutionOfBusiness || json.constitution_of_business,
    registrationDate: json.rgdt || json.registrationDate || json.registration_date,
    stateJurisdiction: json.stj || json.stateJurisdiction || json.state_jurisdiction,
    centerJurisdiction: json.ctj || json.centerJurisdiction || json.center_jurisdiction,
    principalAddress: principalAddressStr,
    aadhaarVerifiedFlag: json.adhrVFlag || json.aadhaarVerifiedFlag,
    aadhaarVerificationDate: json.adhrVdt || json.aadhaarVerificationDate,
    natureOfBusinessActivities: Array.isArray(json.nba) ? json.nba : (json.natureOfBusinessActivities || []),
    additionalTradeNames: deduplicateTradeNames(undefined, json.additionalTradeNames),
    einvoiceStatus: json.einvoiceStatus || json.e_invoice_status,
    isFieldVisitConducted: json.isFieldVisitConducted || json.is_field_visit_conducted,
    raw: json
  };
}

export async function checkSharedStatutory(
  gst?: string,
  pan?: string,
  excludeId?: string
): Promise<{ exists: boolean; matches: SharedStatutoryMatch[] }> {
  const cleanGst = (gst || '').trim().toUpperCase();
  const cleanPan = (pan || '').trim().toUpperCase();
  if (!cleanGst && !cleanPan) {
    return { exists: false, matches: [] };
  }
  const res = await apiClient.get('/contacts/organisations/statutory/check', {
    params: {
      gst: cleanGst || undefined,
      pan: cleanPan || undefined,
      exclude_id: excludeId || undefined,
    },
  });
  const data = res.data?.data || res.data || {};
  const matches: SharedStatutoryMatch[] = Array.isArray(data.matches) ? data.matches : [];
  return {
    exists: Boolean(data.exists) || matches.length > 0,
    matches,
  };
}

/**
 * Step 1 & 2: Fetch Captcha image from backend proxy endpoint or direct GST portal.
 * Converts raw image blob to base64 string.
 */
export async function fetchOfficialGstCaptcha(): Promise<{ captchaBase64: string; cookies?: string }> {
  try {
    const proxyRes = await apiClient.get('/contacts/gst/captcha');
    const data = proxyRes.data?.data || proxyRes.data;
    const captchaBase64 = data?.captchaBase64;
    const cookies = data?.cookies;
    if (captchaBase64) {
      try {
        const decodedHead = window.atob(captchaBase64.substring(0, 100));
        if (decodedHead.toLowerCase().includes('html') || decodedHead.toLowerCase().includes('rejected')) {
          throw new Error('Official GST Portal Firewall (WAF) rejected automated session. Please try again in 1 minute.');
        }
      } catch (decodeErr: any) {
        if (decodeErr.message?.includes('Firewall')) throw decodeErr;
      }
      return { captchaBase64, cookies };
    }
    throw new Error('No captcha returned from GST portal');
  } catch (proxyErr: any) {
    const msg =
      proxyErr.response?.data?.message ||
      proxyErr.response?.data?.error?.message ||
      proxyErr.message ||
      'Official GST Portal is busy or rate-limiting requests. Please try again shortly.';
    throw new Error(msg);
  }
}

/**
 * Step 3: Submit GSTIN and Captcha to backend proxy or official taxpayerDetails API
 */
export async function fetchOfficialGstTaxpayerDetails(
  gstin: string,
  captchaText: string,
  cookies?: string
): Promise<OfficialGstTaxpayerDetails> {
  try {
    const proxyRes = await apiClient.post('/contacts/gst/taxpayer-details', {
      gstin: gstin.toUpperCase(),
      captcha: captchaText.trim(),
      cookies
    });
    const json = proxyRes.data?.data || proxyRes.data;
    if (!json) {
      throw new Error('No taxpayer details returned from GST portal');
    }
    if (json.errorCode || json.error) {
      throw new Error(json.message || json.error || 'Invalid Captcha or GSTIN not found');
    }
    return mapOfficialGstResponse(json, gstin);
  } catch (proxyErr: any) {
    console.warn('Backend GST taxpayer proxy error:', proxyErr);
    const msg =
      proxyErr.response?.data?.message ||
      proxyErr.response?.data?.error?.message ||
      proxyErr.response?.data?.error ||
      proxyErr.message ||
      'Failed to verify GST Captcha with official portal.';
    throw new Error(msg);
  }
}

/**
 * Quick Basic GST Lookup (BulkPe API fallback - no Captcha required)
 */
export async function fetchQuickGstDetails(gstin: string): Promise<any> {
  const response = await fetch('https://api.bulkpe.in/api/checkGST', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'accept': '*/*'
    },
    body: JSON.stringify({ gstIn: gstin.toUpperCase() })
  });

  if (!response.ok) {
    throw new Error(`Quick GST lookup failed with status ${response.status}`);
  }

  return await response.json();
}

function bufferToBase64(buffer: ArrayBuffer): string {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}
