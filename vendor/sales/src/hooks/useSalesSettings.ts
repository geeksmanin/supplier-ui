import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient, useToast, useFormKeyboardShortcuts } from '@geeksman/core-ui';
import { fetchLocationsList } from '@geeksman/locations';
import { SalesSettingsFormData, SalesSettingsProps } from '../components/SalesSettings/SalesSettings.types';

const SALES_SETTINGS_PATH = ['/sales', 'settings'].join('/');

export const DEFAULT_SETTINGS: SalesSettingsFormData = {
  default_source_location_id: '',
  auto_post_stock_ledger: true,
  auto_post_financial_ledger: true,
  stock_out_trigger: 'ON_PAYMENT',
  reverse_stock_on_cancel: true,
  voided_serial_restore_status: 'AVAILABLE',
  so_conversion_tracked_status: 'DRAFT',
  default_currency: 'INR',
  default_payment_terms: 'Immediate',
  challan_prefix: 'CH-',
  order_prefix: 'SO-',
  quotation_prefix: 'QT-',
  enquiry_prefix: 'ENQ-',
  container_holding_account: 'CUSTOMER_CONTAINER_HOLDING_ACC',
  terms_and_conditions: '1) Goods once sold will not be taken back or Exchanged.\n2) Global Mobiles is not giving the warranty and does not holdout any warranty of product sold.\n3) Global Mobiles will not be responsible for any defective/deficient or unsatisfactory products.\n4) Any such defective or deficient goods has to be repaired only by the authorised service centre of the equipment manufacturer.',
  voucher_search_products_first: false
};

let cachedSalesTerms: string | null = null;

export async function fetchSalesSettings(companyId: string = '1') {
  return apiClient.get(SALES_SETTINGS_PATH, { params: { company_id: companyId } });
}

export async function saveSalesSettings(payload: Partial<SalesSettingsFormData>, companyId: string = '1') {
  const res = await apiClient.put(SALES_SETTINGS_PATH, payload, { params: { company_id: companyId } });
  cachedSalesTerms = null;
  return res;
}

export async function getSalesSettingsTerms(): Promise<string> {
  if (cachedSalesTerms) return cachedSalesTerms;
  try {
    const res = await fetchSalesSettings('1');
    const terms = res?.data?.data?.terms_and_conditions || DEFAULT_SETTINGS.terms_and_conditions || '';
    cachedSalesTerms = terms;
    if (typeof window !== 'undefined') {
      localStorage.setItem('sales_settings_terms', terms);
    }
    return terms;
  } catch (err) {
    console.warn('Failed to fetch sales terms, using cached/fallback terms', err);
  }

  return (typeof window !== 'undefined' ? localStorage.getItem('sales_settings_terms') : '') || DEFAULT_SETTINGS.terms_and_conditions || '';
}

export function useSalesSettings(): SalesSettingsProps {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [formData, setFormData] = useState<SalesSettingsFormData>(DEFAULT_SETTINGS);
  const [locations, setLocations] = useState<Array<{ label: string; value: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const updateField = <K extends keyof SalesSettingsFormData>(field: K, value: SalesSettingsFormData[K]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [settingsRes, locData] = await Promise.all([
        fetchSalesSettings('1').catch(() => null),
        fetchLocationsList({ limit: 1000 }).catch(() => [])
      ]);

      if (locData && Array.isArray(locData)) {
        setLocations(locData.map((l: any) => ({
          label: `${l.name} (${l.code || l.id})`,
          value: String(l.id)
        })));
      }

      if (settingsRes?.data?.data) {
        const d = settingsRes.data.data;
        setFormData({
          default_source_location_id: d.default_source_location_id || '',
          auto_post_stock_ledger: d.auto_post_stock_ledger ?? true,
          auto_post_financial_ledger: d.auto_post_financial_ledger ?? true,
          stock_out_trigger: (d.stock_out_trigger === 'ON_CREATE' ? 'ON_CREATE' : 'ON_PAYMENT'),
          reverse_stock_on_cancel: d.reverse_stock_on_cancel ?? true,
          voided_serial_restore_status: (d.voided_serial_restore_status === 'INSPECTION' ? 'INSPECTION' : 'AVAILABLE'),
          so_conversion_tracked_status: (d.so_conversion_tracked_status === 'UNPAID' ? 'UNPAID' : 'DRAFT'),
          default_currency: d.default_currency || 'INR',
          default_payment_terms: d.default_payment_terms || 'Immediate',
          challan_prefix: d.challan_prefix || 'CH-',
          order_prefix: d.order_prefix || 'SO-',
          quotation_prefix: d.quotation_prefix || 'QT-',
          enquiry_prefix: d.enquiry_prefix || 'ENQ-',
          container_holding_account: d.container_holding_account || 'CUSTOMER_CONTAINER_HOLDING_ACC',
          terms_and_conditions: d.terms_and_conditions || DEFAULT_SETTINGS.terms_and_conditions || '',
          voucher_search_products_first: Boolean(d.voucher_search_products_first)
        });

        if (typeof window !== 'undefined') {
          localStorage.setItem('sales_settings_terms', d.terms_and_conditions || DEFAULT_SETTINGS.terms_and_conditions || '');
          localStorage.setItem('sales_voucher_search_products_first', String(Boolean(d.voucher_search_products_first)));
        }
      }
    } catch (err) {
      console.error('Failed to load sales settings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        default_source_location_id: formData.default_source_location_id || null,
        auto_post_stock_ledger: formData.auto_post_stock_ledger,
        auto_post_financial_ledger: formData.auto_post_financial_ledger,
        stock_out_trigger: formData.stock_out_trigger,
        reverse_stock_on_cancel: formData.reverse_stock_on_cancel,
        voided_serial_restore_status: formData.voided_serial_restore_status,
        so_conversion_tracked_status: formData.so_conversion_tracked_status,
        default_currency: formData.default_currency,
        default_payment_terms: formData.default_payment_terms,
        challan_prefix: formData.challan_prefix,
        order_prefix: formData.order_prefix,
        quotation_prefix: formData.quotation_prefix,
        enquiry_prefix: formData.enquiry_prefix,
        container_holding_account: formData.container_holding_account,
        terms_and_conditions: formData.terms_and_conditions || '',
        voucher_search_products_first: Boolean(formData.voucher_search_products_first)
      };

      await saveSalesSettings(payload, '1');
      if (typeof window !== 'undefined') {
        localStorage.setItem('sales_voucher_search_products_first', String(payload.voucher_search_products_first));
      }
      showToast('Sales Settings saved successfully', 'success');
    } catch (err: any) {
      console.error('Failed to save sales settings:', err);
      showToast(err?.response?.data?.message || err?.message || 'Failed to save sales settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  useFormKeyboardShortcuts({
    onSave: () => {
      if (!saving && !loading) {
        handleSave();
      }
    }
  });

  const onBack = () => {
    navigate(-1);
  };

  return {
    formData,
    setFormData,
    updateField,
    locations,
    loading,
    saving,
    handleSave,
    onBack
  };
}
