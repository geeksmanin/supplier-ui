import { useEffect, useMemo, useState } from 'react';
import { apiClient } from '@geeksman/core-ui';
import { useCatalogue } from '@geeksman/catalogue';
import { CustomerCartItem } from '../../../customer/cart/cartDB';

export interface CartTaxLine extends CustomerCartItem {
  hsnCode: string;
  taxRate: number;
  cgstRate: number;
  sgstRate: number;
  lineSubtotal: number;
  cgstAmount: number;
  sgstAmount: number;
  taxAmount: number;
  lineTotalWithTax: number;
}

export interface CartTaxSummary {
  lines: CartTaxLine[];
  subtotal: number;
  cgstTotal: number;
  sgstTotal: number;
  taxTotal: number;
  grandTotal: number;
  loadingTax: boolean;
}

function parseHsnTaxRates(taxRulesRaw: unknown): { cgstRate: number; sgstRate: number; totalRate: number } {
  let rules: any[] = [];
  if (Array.isArray(taxRulesRaw)) {
    rules = taxRulesRaw;
  } else if (typeof taxRulesRaw === 'string' && taxRulesRaw.trim()) {
    try {
      const parsed = JSON.parse(taxRulesRaw);
      if (Array.isArray(parsed)) rules = parsed;
    } catch {
      rules = [];
    }
  }

  let cgst = 0;
  let sgst = 0;
  let other = 0;

  for (const r of rules) {
    const type = String(r?.tax_type || '').trim().toUpperCase();
    const rate = Number(r?.rate || 0);
    if (!Number.isFinite(rate) || rate <= 0) continue;
    if (type === 'CGST') cgst += rate;
    else if (type === 'SGST' || type === 'UTGST') sgst += rate;
    else other += rate;
  }

  if (cgst > 0 || sgst > 0) {
    return { cgstRate: cgst, sgstRate: sgst, totalRate: cgst + sgst };
  }
  if (other > 0) {
    const half = +(other / 2).toFixed(2);
    return { cgstRate: half, sgstRate: half, totalRate: other };
  }
  return { cgstRate: 0, sgstRate: 0, totalRate: 0 };
}

export function useCartTaxSummary(items: CustomerCartItem[]): CartTaxSummary {
  const { fetchCustomerProducts } = useCatalogue();
  const [products, setProducts] = useState<any[]>([]);
  const [hsnMasters, setHsnMasters] = useState<any[]>([]);
  const [loadingTax, setLoadingTax] = useState(false);

  const itemsKey = useMemo(
    () => items.map((i) => `${i.id}:${i.product_id}`).sort().join(','),
    [items]
  );

  useEffect(() => {
    if (items.length === 0) return;
    let mounted = true;
    setLoadingTax(true);

    Promise.all([
      fetchCustomerProducts({ limit: 200 }).catch(() => []),
      apiClient
        .get('/catalogue/hsn-masters', { params: { limit: 500 } })
        .then((res) => {
          const d = res.data?.data;
          return Array.isArray(d) ? d : d?.items || [];
        })
        .catch(() => []),
    ])
      .then(([prods, hsns]) => {
        if (!mounted) return;
        setProducts(Array.isArray(prods) ? prods : []);
        setHsnMasters(Array.isArray(hsns) ? hsns : []);
      })
      .finally(() => {
        if (mounted) setLoadingTax(false);
      });

    return () => {
      mounted = false;
    };
  }, [itemsKey, fetchCustomerProducts]);

  return useMemo(() => {
    const hsnMap = new Map<string, { cgstRate: number; sgstRate: number; totalRate: number }>();
    for (const h of hsnMasters) {
      const code = String(h?.code || h?.hsn_code || '').trim().toUpperCase();
      if (!code) continue;
      hsnMap.set(code, parseHsnTaxRates(h?.tax_rules));
    }

    let subtotal = 0;
    let cgstTotal = 0;
    let sgstTotal = 0;
    let taxTotal = 0;
    let grandTotal = 0;

    const lines: CartTaxLine[] = items.map((item) => {
      const prod = products.find((p: any) => String(p.id) === String(item.product_id || item.id));
      const variant = Array.isArray(prod?.variants)
        ? prod.variants.find((v: any) => String(v.id) === String(item.variant_id || item.id)) || prod.variants[0]
        : undefined;

      const hsnCode = String(
        item.hsn_code || variant?.hsn || variant?.hsn_code || prod?.hsn_code || prod?.hsn || ''
      )
        .trim()
        .toUpperCase();

      const fromHsn = hsnCode ? hsnMap.get(hsnCode) : undefined;
      let cgstRate = fromHsn?.cgstRate || 0;
      let sgstRate = fromHsn?.sgstRate || 0;
      let taxRate = fromHsn?.totalRate || 0;

      if (taxRate === 0) {
        const fallbackRate = Number(item.tax_rate || variant?.tax_rate || prod?.tax_rate || 0);
        if (fallbackRate > 0) {
          taxRate = fallbackRate;
          cgstRate = +(fallbackRate / 2).toFixed(2);
          sgstRate = +(fallbackRate / 2).toFixed(2);
        }
      }

      const rawLineTotal = Number(item.price || 0) * item.quantity;
      const isTaxInclusive = Boolean(prod?.is_price_tax_inclusive);

      let lineSubtotal = rawLineTotal;
      let cgstAmount = 0;
      let sgstAmount = 0;
      let taxAmount = 0;
      let lineTotalWithTax = rawLineTotal;

      if (taxRate > 0) {
        if (isTaxInclusive) {
          lineSubtotal = +(rawLineTotal / (1 + taxRate / 100)).toFixed(2);
          taxAmount = +(rawLineTotal - lineSubtotal).toFixed(2);
          cgstAmount = +(taxAmount / 2).toFixed(2);
          sgstAmount = +(taxAmount - cgstAmount).toFixed(2);
          lineTotalWithTax = rawLineTotal;
        } else {
          cgstAmount = +(lineSubtotal * (cgstRate / 100)).toFixed(2);
          sgstAmount = +(lineSubtotal * (sgstRate / 100)).toFixed(2);
          taxAmount = +(cgstAmount + sgstAmount).toFixed(2);
          lineTotalWithTax = +(lineSubtotal + taxAmount).toFixed(2);
        }
      }

      subtotal = +(subtotal + lineSubtotal).toFixed(2);
      cgstTotal = +(cgstTotal + cgstAmount).toFixed(2);
      sgstTotal = +(sgstTotal + sgstAmount).toFixed(2);
      taxTotal = +(taxTotal + taxAmount).toFixed(2);
      grandTotal = +(grandTotal + lineTotalWithTax).toFixed(2);

      return {
        ...item,
        hsnCode,
        taxRate,
        cgstRate,
        sgstRate,
        lineSubtotal,
        cgstAmount,
        sgstAmount,
        taxAmount,
        lineTotalWithTax,
      };
    });

    return {
      lines,
      subtotal,
      cgstTotal,
      sgstTotal,
      taxTotal,
      grandTotal,
      loadingTax,
    };
  }, [items, products, hsnMasters]);
}

