import { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  SelectOption,
  useToast,
  useMediaQuery,
  useRefreshOnVisible,
} from '@geeksman/core-ui';
import { fetchLocationsList } from '@geeksman/locations';
import { useOrganisations } from '@geeksman/contacts';
import { fetchCatalogueVariants } from '@geeksman/catalogue';
import { fetchStockSummary, fetchLiveStockLedgers } from './useInventoryStock';
import {
  StockDimensionType,
  StockLedgerSubView,
  LedgerSummaryRow,
  LedgerJournalEntry,
  StockSummaryKPIs,
} from '../components/StockLedgerView.types';

interface VariantMeta {
  name: string;
  productName: string;
  skuCode: string;
  unit: string;
}

export function useStockLedgerView() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  const urlCategory = (searchParams.get('category') || 'LOCATIONS').toUpperCase();
  const urlAccount = searchParams.get('account_code') || searchParams.get('location_id') || '';
  const urlVariant = searchParams.get('variant_id') || '';
  const urlDateFrom = searchParams.get('from_date') || '';
  const urlDateTo = searchParams.get('to_date') || '';
  const urlSubView = (searchParams.get('subview') || 'summary') as StockLedgerSubView;
  const urlSearch = searchParams.get('search') || '';

  const [dimensionType, setDimensionTypeState] = useState<StockDimensionType>(
    urlCategory === 'SUPPLIERS' || urlCategory === 'CUSTOMERS' || urlCategory === 'PO_INCOMING'
      ? (urlCategory as StockDimensionType)
      : 'LOCATIONS'
  );
  const [selectedAccountCode, setSelectedAccountCodeState] = useState<string>(urlAccount);
  const [variantIdFilter, setVariantIdFilterState] = useState<string>(urlVariant);
  const [dateFrom, setDateFromState] = useState<string>(urlDateFrom);
  const [dateTo, setDateToState] = useState<string>(urlDateTo);
  const [subView, setSubViewState] = useState<StockLedgerSubView>(urlSubView);
  const [searchQuery, setSearchQueryState] = useState<string>(urlSearch);

  const [summaries, setSummaries] = useState<LedgerSummaryRow[]>([]);
  const [journalEntries, setJournalEntries] = useState<LedgerJournalEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [isQuickVoucherOpen, setIsQuickVoucherOpen] = useState<boolean>(false);
  const [selectedSerialRow, setSelectedSerialRow] = useState<LedgerSummaryRow | null>(null);

  const [locationsList, setLocationsList] = useState<SelectOption[]>([]);
  const [variantsList, setVariantsList] = useState<SelectOption[]>([]);
  const [variantMetaMap, setVariantMetaMap] = useState<Record<string, VariantMeta>>({});

  const { organisations: supplierOrgs } = useOrganisations({
    autoFetch: true,
    limit: 100,
    baseFilter: { organisationType: 'supplier' },
  });
  const { organisations: customerOrgs } = useOrganisations({
    autoFetch: true,
    limit: 100,
    baseFilter: { organisationType: 'customer' },
  });

  const suppliersList: SelectOption[] = useMemo(
    () => supplierOrgs.map((o) => ({ value: String(o.id), label: o.name || String(o.id) })),
    [supplierOrgs]
  );

  const customersList: SelectOption[] = useMemo(
    () => customerOrgs.map((o) => ({ value: String(o.id), label: o.name || String(o.id) })),
    [customerOrgs]
  );

  const syncToUrl = useCallback(
    (updates: Record<string, string>) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(updates).forEach(([k, v]) => {
          if (v) next.set(k, v);
          else next.delete(k);
        });
        return next;
      });
    },
    [setSearchParams]
  );

  const setDimensionType = (dim: StockDimensionType) => {
    setDimensionTypeState(dim);
    setSelectedAccountCodeState('');
    syncToUrl({ category: dim, account_code: '' });
  };

  const setSelectedAccountCode = (code: string) => {
    setSelectedAccountCodeState(code);
    syncToUrl({ account_code: code });
  };

  const setVariantIdFilter = (vId: string) => {
    setVariantIdFilterState(vId);
    syncToUrl({ variant_id: vId });
  };

  const setDateFrom = (d: string) => {
    setDateFromState(d);
    syncToUrl({ from_date: d });
  };

  const setDateTo = (d: string) => {
    setDateToState(d);
    syncToUrl({ to_date: d });
  };

  const setSubView = (view: StockLedgerSubView) => {
    setSubViewState(view);
    syncToUrl({ subview: view });
  };

  const setSearchQuery = (q: string) => {
    setSearchQueryState(q);
    syncToUrl({ search: q });
  };

  useEffect(() => {
    fetchLocationsList({ limit: 1000 })
      .then((locs) => {
        setLocationsList(
          (Array.isArray(locs) ? locs : []).map((l: any) => ({
            value: String(l.id),
            label: `${l.name || l.code || l.id}`,
          }))
        );
      })
      .catch((err) => console.error('Failed to load locations', err));

    fetchCatalogueVariants({ limit: 200 })
      .then((res) => {
        const list = res?.data || res || [];
        const options: SelectOption[] = [{ value: '', label: 'All Items / Variants' }];
        const nextMeta: Record<string, VariantMeta> = {};
        if (Array.isArray(list)) {
          list.forEach((v: any) => {
            const idStr = String(v.id || '');
            const productName = v.product?.name || v.product_name || '';
            const variantName = v.name || '';
            const skuCode = v.sku_code || '';
            const unit = v.unit || v.product?.unit || '';
            const label =
              productName && variantName && productName !== variantName
                ? `${productName} - ${variantName}`
                : productName || variantName || skuCode || idStr;
            options.push({
              value: idStr,
              label: skuCode ? `${label} (${skuCode})` : label,
            });
            if (idStr) {
              nextMeta[idStr] = { name: variantName, productName, skuCode, unit };
            }
          });
        }
        setVariantsList(options);
        setVariantMetaMap(nextMeta);
      })
      .catch((err) => console.error('Failed to load variants', err));
  }, []);

  const dimensionOptions: SelectOption[] = useMemo(
    () => [
      { value: 'LOCATIONS', label: 'Locations (Physical & Staging)' },
      { value: 'SUPPLIERS', label: 'Vendors / Suppliers' },
      { value: 'PO_INCOMING', label: 'Incoming POs (Pipeline)' },
      { value: 'CUSTOMERS', label: 'Customers' },
    ],
    []
  );

  const ledgerOptions: SelectOption[] = useMemo(() => {
    if (dimensionType === 'LOCATIONS') {
      return [
        { value: '', label: 'All Location Ledgers' },
        { value: 'GATE', label: '⚡ Gate Inward Staging (GATE)' },
        { value: 'QC', label: '⚡ QC Inspection Dock (QC)' },
        { value: 'DAMAGE', label: '⚡ Damaged Quarantine (DAMAGE)' },
        { value: 'TRANSIT', label: '⚡ In-Transit Hub (TRANSIT)' },
        ...locationsList.map((loc) => ({
          value: String(loc.value).startsWith('LOC-') ? String(loc.value) : `LOC-${loc.value}`,
          label: `🏢 ${loc.label}`,
        })),
      ];
    }
    if (dimensionType === 'SUPPLIERS') {
      return [
        { value: '', label: 'All Vendors / Suppliers' },
        ...suppliersList.map((s) => ({
          value: String(s.value).startsWith('SUPP-') ? String(s.value) : `SUPP-${s.value}`,
          label: `🚚 ${s.label}`,
        })),
      ];
    }
    if (dimensionType === 'PO_INCOMING') {
      return [{ value: '', label: 'All Incoming POs' }];
    }
    return [
      { value: '', label: 'All Customer Accounts' },
      ...customersList.map((c) => ({
        value: String(c.value).startsWith('CUST-') ? String(c.value) : `CUST-${c.value}`,
        label: `👤 ${c.label}`,
      })),
    ];
  }, [dimensionType, locationsList, suppliersList, customersList]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const commonParams: Record<string, any> = {
        category: dimensionType,
      };
      if (selectedAccountCode) commonParams.account_code = selectedAccountCode;
      if (variantIdFilter) commonParams.variant_id = variantIdFilter;

      const summaryRes = await fetchStockSummary(commonParams);
      const rawSummaries = summaryRes?.data?.data || summaryRes?.data || [];
      const formattedSummaries: LedgerSummaryRow[] = Array.isArray(rawSummaries)
        ? rawSummaries.map((s: any) => {
            const vId = String(s.item_id || s.variant_id || '');
            const meta = variantMetaMap[vId];
            return {
              variant_id: vId,
              variant_name: s.variant_name || s.item_name || meta?.name || '',
              product_name: s.product_name || meta?.productName || '',
              sku_code: s.sku_code || meta?.skuCode || '',
              unit: s.unit || meta?.unit || '',
              batch_code: s.batch_code || 'DEFAULT',
              batch_display_name: s.batch_display_name || '',
              batch_id: s.batch_id || 0,
              debit_qty: s.total_debit || s.debit_qty || 0,
              credit_qty: s.total_credit || s.credit_qty || 0,
              net_balance:
                s.net_balance !== undefined
                  ? s.net_balance
                  : (s.total_debit || 0) - (s.total_credit || 0),
              serials_count: s.serials_count || 0,
              serials: s.serials || [],
            };
          })
        : [];
      setSummaries(formattedSummaries);

      const journalParams = {
        ...commonParams,
        date_from: dateFrom,
        date_to: dateTo,
        limit: 1000,
      };
      const journalRes = await fetchLiveStockLedgers(journalParams);
      const rawEntries = journalRes?.data?.data || journalRes?.data || [];
      let runningBal = 0;
      const formattedEntries: LedgerJournalEntry[] = Array.isArray(rawEntries)
        ? rawEntries.map((e: any) => {
            const qty = e.quantity || e.amount || 0;
            const entryType = (e.entry_type || 'DEBIT').toUpperCase();
            if (entryType === 'DEBIT') runningBal += qty;
            else runningBal -= qty;

            const vId = String(e.item_id || e.variant_id || '');
            const meta = variantMetaMap[vId];
            return {
              id: e.id,
              voucher_id: e.voucher_id || '',
              voucher_number: e.voucher_number || '',
              voucher_type: e.voucher_type || '',
              transaction_date: e.transaction_date || e.created_at || '',
              entry_type: entryType as 'DEBIT' | 'CREDIT',
              account_code: e.account_code || '',
              variant_id: vId,
              variant_name: e.variant_name || e.item_name || meta?.name || '',
              product_name: e.product_name || meta?.productName || '',
              sku_code: e.sku_code || meta?.skuCode || '',
              unit: e.unit || meta?.unit || '',
              batch_code: e.batch_code || '',
              quantity: qty,
              running_balance: runningBal,
              narration: e.narration || '',
              serial_numbers: e.serial_numbers || [],
            };
          })
        : [];
      setJournalEntries(formattedEntries);
    } catch (err: any) {
      console.error('Failed to fetch stock ledger data', err);
      showToast('Failed to load stock ledger statements', 'error');
    } finally {
      setLoading(false);
    }
  }, [dimensionType, selectedAccountCode, variantIdFilter, dateFrom, dateTo, showToast, variantMetaMap]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useRefreshOnVisible(fetchData);

  const kpis: StockSummaryKPIs = useMemo(() => {
    const totalInward = summaries.reduce((acc, s) => acc + (s.debit_qty || 0), 0);
    const totalOutward = summaries.reduce((acc, s) => acc + (s.credit_qty || 0), 0);
    const totalStock = summaries.reduce((acc, s) => acc + (s.net_balance || 0), 0);
    const activeBatches = summaries.filter((s) => s.net_balance > 0).length;
    const distinctUnits = new Set(summaries.map((s) => s.unit).filter(Boolean));
    const unitLabel = distinctUnits.size === 1 ? Array.from(distinctUnits)[0] : '';
    return { totalInward, totalOutward, totalStock, activeBatches, unitLabel };
  }, [summaries]);

  const filteredSummaries = useMemo(() => {
    if (!searchQuery.trim()) return summaries;
    const q = searchQuery.toLowerCase();
    return summaries.filter(
      (s) =>
        s.variant_id.toLowerCase().includes(q) ||
        (s.variant_name && s.variant_name.toLowerCase().includes(q)) ||
        (s.product_name && s.product_name.toLowerCase().includes(q)) ||
        (s.sku_code && s.sku_code.toLowerCase().includes(q)) ||
        s.batch_code.toLowerCase().includes(q) ||
        (s.batch_display_name && s.batch_display_name.toLowerCase().includes(q))
    );
  }, [summaries, searchQuery]);

  const filteredJournalEntries = useMemo(() => {
    if (!searchQuery.trim()) return journalEntries;
    const q = searchQuery.toLowerCase();
    return journalEntries.filter(
      (e) =>
        e.voucher_number.toLowerCase().includes(q) ||
        String(e.voucher_id).toLowerCase().includes(q) ||
        e.variant_id.toLowerCase().includes(q) ||
        (e.variant_name && e.variant_name.toLowerCase().includes(q)) ||
        (e.product_name && e.product_name.toLowerCase().includes(q)) ||
        (e.sku_code && e.sku_code.toLowerCase().includes(q)) ||
        (e.narration && e.narration.toLowerCase().includes(q)) ||
        (e.batch_code && e.batch_code.toLowerCase().includes(q))
    );
  }, [journalEntries, searchQuery]);

  const handleNavigateToPassport = (serialNo: string) => {
    navigate(`/inventory-serial-passport?serial_no=${encodeURIComponent(serialNo)}`);
  };

  return {
    isDesktop,
    dimensionType,
    setDimensionType,
    selectedAccountCode,
    setSelectedAccountCode,
    dimensionOptions,
    ledgerOptions,
    subView,
    setSubView,
    summaries: filteredSummaries,
    journalEntries: filteredJournalEntries,
    kpis,
    loading,
    fetchData,
    isQuickVoucherOpen,
    setIsQuickVoucherOpen,
    searchQuery,
    setSearchQuery,
    variantIdFilter,
    setVariantIdFilter,
    variantsList,
    locationsList,
    suppliersList,
    customersList,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    selectedSerialRow,
    setSelectedSerialRow,
    handleNavigateToPassport,
  };
}
