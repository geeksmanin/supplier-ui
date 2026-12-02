import React from 'react';
import { User, Building2, ArrowLeft, ShieldCheck, Calendar, Key, Sparkles, Layers, Save, Tag, ChevronDown, ChevronUp, RotateCcw, RefreshCw } from 'lucide-react';
import { Button, Select, SelectOption, DraftBanner } from '@geeksman/core-ui';
import { OrganisationSelect } from '@geeksman/contacts';
import { SubscriptionFormProps } from './SubscriptionForm';
import { PlanEditionSelector, EditionVariant } from './PlanEditionSelector';

export const SubscriptionWizardMobile: React.FC<SubscriptionFormProps> = ({
  loading,
  customerId,
  setCustomerId,
  productVariantId,
  setProductVariantId,
  subscriptionName,
  setSubscriptionName,
  licenseNumber,
  setLicenseNumber,
  handleGenerateLicenseKey,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  handleSetDuration,
  unitPrice,
  setUnitPrice,
  renewalPrice,
  setRenewalPrice,
  cgstRate,
  sgstRate,
  igstRate,
  remarks,
  setRemarks,
  salesPersonId,
  setSalesPersonId,
  competitor,
  setCompetitor,
  competitorId,
  setCompetitorId,
  salesPersonOptions,
  competitorOptions,
  assignedTeamId,
  setAssignedTeamId,
  assignedStaffId,
  setAssignedStaffId,
  teams = [],
  staffList = [],
  organisations,
  setOrganisations,
  variants,
  resources,
  setResources,
  handleSelectEditionVariant,
  handlePriceCalculated,
  handleSave,
  handleCancel,
  hasDraft,
  draftTime,
  handleRestoreDraft,
  handleDismissDraft,
  variantDetail,
  hsnRecord,
  onRefreshTeams,
  onRefreshStaff,
  onRefreshSalesPerson,
  loadingTeams,
  loadingStaff,
  loadingSalesPerson
}) => {
  const orgOptions: SelectOption[] = React.useMemo(() => {
    return organisations.map(o => ({
      label: o.name || o.display_name || `Organisation #${o.id}`,
      value: String(o.id),
      meta: o
    }));
  }, [organisations]);

  const selectedOrg = React.useMemo(() => {
    return organisations.find(o => String(o.id) === String(customerId));
  }, [organisations, customerId]);

  const selectedCompetitorOrg = React.useMemo(() => {
    if (!competitorId) return null;
    return (organisations || []).find((o: any) => String(o.id) === String(competitorId));
  }, [organisations, competitorId]);

  const selectedVariant = React.useMemo(() => {
    return variants.find(v => String(v.id) === String(productVariantId)) || variantDetail;
  }, [variants, productVariantId, variantDetail]);

  const asyncCustomerConfig = React.useMemo(() => ({
    url: '/contacts/organisations',
    searchParam: 'search',
    debounceMs: 300,
    minSearchLength: 0,
    transform: (res: any) => {
      const list = res?.data || res || [];
      const orgList = Array.isArray(list) ? list : [];
      if (setOrganisations) {
        setOrganisations(prev => {
          const next = [...prev];
          orgList.forEach((o: any) => {
            if (!next.some(x => String(x.id) === String(o.id))) next.push(o);
          });
          return next;
        });
      }
      return orgList.map((o: any) => ({
        value: String(o.id),
        label: o.name || o.display_name || `Organisation #${o.id}`,
        meta: o
      }));
    }
  }), [setOrganisations]);

  const asyncSalesPersonConfig = React.useMemo(() => ({
    url: '/contacts/contacts',
    searchParam: 'search',
    params: { role: 'EMPLOYEE' },
    debounceMs: 300,
    minSearchLength: 0,
    transform: (res: any) => {
      const list = res?.data || res || [];
      const sList = Array.isArray(list) ? list : [];
      return sList.map((c: any) => ({
        value: String(c.id),
        label: c.display_name || `${c.first_name || ''} ${c.last_name || ''}`.trim() || c.name || `Staff #${c.id}`,
        meta: c
      }));
    }
  }), []);

  const asyncCompetitorConfig = React.useMemo(() => ({
    url: '/contacts/organisations',
    searchParam: 'search',
    debounceMs: 300,
    minSearchLength: 0,
    transform: (res: any) => {
      const list = res?.data || res || [];
      const orgList = Array.isArray(list) ? list : [];
      return orgList.map((o: any) => ({
        value: String(o.id),
        label: o.name || o.display_name || `Org #${o.id}`,
        meta: o
      }));
    }
  }), []);

  const editionVariants: EditionVariant[] = React.useMemo(() => {
    return variants.map(v => {
      const vPrice = Number(v.sale_price ?? v.salePrice ?? v.price ?? v.mrp ?? 0);
      return {
        id: String(v.id),
        productId: String(v.product_id || v.productId || ''),
        name: v.displayName || v.name || v.product_name || 'Subscription',
        label: v.displayLabel || v.label || v.name || 'Default Plan',
        product_name: v.product_name || '',
        variant_name: v.variant_name || v.edition || '',
        brand_name: v.brand_name || '',
        sku: v.sku || '',
        price: vPrice,
        sale_price: vPrice,
        product_type: v.product_type || 'subscription',
        subscription_rule: v.subscription_rule
      };
    });
  }, [variants]);

  const handleSelectVariantStable = React.useCallback((vId: string, variant: any) => {
    setProductVariantId(vId);
    setSubscriptionName(variant.name);
    handleSelectEditionVariant(vId, variant);
  }, [setProductVariantId, setSubscriptionName, handleSelectEditionVariant]);

  const catalogBasePrice = Number(variantDetail?.sale_price ?? variantDetail?.mrp ?? selectedVariant?.sale_price ?? selectedVariant?.price ?? 0);
  const effectiveBasePrice = unitPrice > 0 ? unitPrice : catalogBasePrice;
  const catalogRenewalPrice = Number(variantDetail?.subscription_rule?.base_renewal_price ?? catalogBasePrice);
  const effectiveRenewalBase = renewalPrice > 0 ? renewalPrice : catalogRenewalPrice;

  // Optional Custom Contract Rates state for Mobile
  const [isCustomRatesOpen, setIsCustomRatesOpen] = React.useState(false);

  const isCustomRateActive = React.useMemo(() => {
    const rules = variantDetail?.subscription_rule?.resource_rules || selectedVariant?.subscription_rule?.resource_rules || [];
    const hasBaseOverride = (unitPrice > 0 && catalogBasePrice > 0 && unitPrice !== catalogBasePrice);
    const hasRenewalOverride = (renewalPrice > 0 && catalogRenewalPrice > 0 && renewalPrice !== catalogRenewalPrice);
    const hasResourceOverride = resources.some(r => {
      const matchedRule = rules.find((x: any) => (x.resource_type || x.resource_code || '').toUpperCase() === r.resource_type.toUpperCase());
      const defPurchase = Number(matchedRule?.addon_purchase_rate ?? matchedRule?.extra_purchase_rate ?? 0);
      const defRenewal = Number(matchedRule?.addon_renewal_rate ?? matchedRule?.renewal_rate ?? 0);
      return (Number(r.addon_purchase_rate) > 0 && Number(r.addon_purchase_rate) !== defPurchase) ||
             (Number(r.addon_renewal_rate) > 0 && Number(r.addon_renewal_rate) !== defRenewal);
    });
    return hasBaseOverride || hasRenewalOverride || hasResourceOverride;
  }, [unitPrice, renewalPrice, catalogBasePrice, catalogRenewalPrice, resources, variantDetail, selectedVariant]);

  React.useEffect(() => {
    if (isCustomRateActive) {
      setIsCustomRatesOpen(true);
    }
  }, [isCustomRateActive]);

  const handleOpenCustomRates = React.useCallback((e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!unitPrice && catalogBasePrice > 0) setUnitPrice(catalogBasePrice);
    if (!renewalPrice && catalogRenewalPrice > 0) setRenewalPrice(catalogRenewalPrice);
    setIsCustomRatesOpen(true);
  }, [unitPrice, renewalPrice, catalogBasePrice, catalogRenewalPrice, setUnitPrice, setRenewalPrice]);

  const handleRevertToCatalog = React.useCallback((e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setUnitPrice(catalogBasePrice);
    setRenewalPrice(catalogRenewalPrice);
    const rules = variantDetail?.subscription_rule?.resource_rules || selectedVariant?.subscription_rule?.resource_rules || [];
    setResources(prev => prev.map(r => {
      const matchedRule = rules.find((x: any) => (x.resource_type || x.resource_code || '').toUpperCase() === r.resource_type.toUpperCase());
      return {
        ...r,
        addon_purchase_rate: Number(matchedRule?.addon_purchase_rate ?? matchedRule?.extra_purchase_rate ?? 0),
        addon_renewal_rate: Number(matchedRule?.addon_renewal_rate ?? matchedRule?.renewal_rate ?? 0)
      };
    }));
    setIsCustomRatesOpen(false);
  }, [catalogBasePrice, catalogRenewalPrice, variantDetail, selectedVariant, setUnitPrice, setRenewalPrice, setResources]);

  const extraResourcesBreakdown = resources.map(r => {
    const extraQty = Math.max(0, (r.active_quantity || r.included_quantity) - (r.included_quantity || 0));
    const rate = Number(r.addon_purchase_rate || 0);
    const total = extraQty * rate;
    return {
      resource_type: r.resource_type,
      display_name: r.display_name,
      included: r.included_quantity,
      selected: r.active_quantity || r.included_quantity,
      extra: extraQty,
      rate,
      total
    };
  });

  const extraTotal = extraResourcesBreakdown.reduce((sum, item) => sum + item.total, 0);
  const taxableTotal = effectiveBasePrice + extraTotal;
  const effectiveGstRate = Number(igstRate) > 0 ? Number(igstRate) : (Number(cgstRate) + Number(sgstRate));
  const gstAmount = (taxableTotal * effectiveGstRate) / 100;
  const grandTotal = taxableTotal + gstAmount;

  return (
    <div style={{ padding: '1rem', paddingBottom: '6rem' }}>
      {/* Draft banner */}
      {hasDraft && (
        <div style={{ marginBottom: '1rem' }}>
          <DraftBanner
            draftTime={draftTime}
            onRestore={handleRestoreDraft}
            onDiscard={handleDismissDraft}
          />
        </div>
      )}

      {/* Top Mobile Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <button
          onClick={handleCancel}
          type="button"
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
            backgroundColor: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <ArrowLeft size={18} color="#475569" />
        </button>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '2px' }}>
            Subscription Setup For:
          </div>
          <OrganisationSelect
            value={customerId}
            onChange={(val) => {
              const selected = Array.isArray(val) ? String(val[0] || '') : String(val || '');
              setCustomerId(selected);
            }}
            selectedOrganisation={selectedOrg as any}
            placeholder="Search Customer (e.g. RWA, ABC)..."
            variant="form"
            showProfileLink={true}
          />
        </div>
      </div>

      {selectedOrg && (
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '0.75rem 1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Building2 size={20} color="#2563eb" />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#0f172a' }}>{selectedOrg.name}</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>ID: {selectedOrg.id}</div>
          </div>
        </div>
      )}

      {/* SECTION 2: PLAN & EDITION */}
      <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.25rem', marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.5rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Layers size={16} color="#2563eb" />
          2. Choose Plan & Edition
        </h3>
        <PlanEditionSelector
          variants={editionVariants}
          selectedVariantId={productVariantId}
          onSelectVariant={handleSelectVariantStable}
          resources={resources}
          onChangeResources={setResources}
          onPriceCalculated={handlePriceCalculated}
        />

        {/* Optional Custom Contract Rates for Mobile */}
        <div style={{
          marginTop: '1rem',
          padding: '0.85rem',
          backgroundColor: isCustomRatesOpen ? '#f8fafc' : '#ffffff',
          border: isCustomRatesOpen ? '1.5px solid #93c5fd' : '1px solid #e2e8f0',
          borderRadius: '10px'
        }}>
          <div
            onClick={() => (isCustomRatesOpen ? setIsCustomRatesOpen(false) : handleOpenCustomRates())}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Tag size={16} color={isCustomRatesOpen || isCustomRateActive ? '#2563eb' : '#64748b'} />
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>
                  Custom Rates <span style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: 500 }}>(Optional)</span>
                </div>
                <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                  Override catalog purchase & renewal rates
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              {isCustomRateActive && (
                <button
                  type="button"
                  onClick={handleRevertToCatalog}
                  style={{ fontSize: '0.68rem', fontWeight: 700, color: '#dc2626', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '4px', padding: '2px 6px', cursor: 'pointer' }}
                >
                  Revert
                </button>
              )}
              {isCustomRatesOpen ? <ChevronUp size={16} color="#64748b" /> : <ChevronDown size={16} color="#64748b" />}
            </div>
          </div>

          {isCustomRatesOpen && (
            <div style={{ marginTop: '0.85rem', paddingTop: '0.75rem', borderTop: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#334155', marginBottom: '0.25rem' }}>
                  Base Purchase Rate (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={unitPrice !== undefined && unitPrice !== null ? unitPrice : ''}
                  onChange={e => {
                    const raw = e.target.value;
                    setUnitPrice(raw === '' ? 0 : Math.max(0, Number(raw)));
                  }}
                  placeholder={catalogBasePrice > 0 ? String(catalogBasePrice) : '0.00'}
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#334155', marginBottom: '0.25rem' }}>
                  Base Renewal Rate (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={renewalPrice !== undefined && renewalPrice !== null ? renewalPrice : ''}
                  onChange={e => {
                    const raw = e.target.value;
                    setRenewalPrice(raw === '' ? 0 : Math.max(0, Number(raw)));
                  }}
                  placeholder={catalogRenewalPrice > 0 ? String(catalogRenewalPrice) : '0.00'}
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SECTION 3: TERM & DATES */}
      <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.25rem', marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.5rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Calendar size={16} color="#2563eb" />
          3. Term & Duration
        </h3>

        <div style={{ display: 'flex', gap: '0.4rem', overflowX: 'auto', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
          {[1, 3, 6, 12, 24, 36].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => handleSetDuration(m)}
              style={{
                padding: '0.4rem 0.75rem',
                borderRadius: '6px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#ffffff',
                fontSize: '0.8rem',
                whiteSpace: 'nowrap'
              }}
            >
              {m === 12 ? '1 Year' : `${m}M`}
            </button>
          ))}
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.3rem' }}>
            Start Date
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          />
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.3rem' }}>
            End Date
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          />
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.3rem' }}>
            License Key
          </label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              value={licenseNumber}
              onChange={(e) => setLicenseNumber(e.target.value)}
              placeholder="LIC-XXXX-XXXX"
              style={{ flex: 1, padding: '0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontFamily: 'monospace' }}
            />
            <button
              type="button"
              onClick={handleGenerateLicenseKey}
              style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid #2563eb', backgroundColor: '#eff6ff', color: '#2563eb' }}
            >
              <Key size={16} />
            </button>
          </div>
        </div>

        {/* Sales Person */}
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155' }}>Sales Person</label>
            {onRefreshSalesPerson && (
              <button
                type="button"
                onClick={onRefreshSalesPerson}
                disabled={loadingSalesPerson}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '0.68rem', color: '#2563eb', background: 'none', border: 'none', cursor: 'pointer' }}
              >
                <RefreshCw size={10} style={{ animation: loadingSalesPerson ? 'spin 1s linear infinite' : 'none' }} />
                Refresh
              </button>
            )}
          </div>
          <Select
            options={salesPersonOptions}
            async={asyncSalesPersonConfig}
            value={salesPersonId}
            onChange={(val) => setSalesPersonId && setSalesPersonId(Array.isArray(val) ? String(val[0] || '') : String(val || ''))}
            placeholder="Search sales person (staff)..."
            clearable
          />
        </div>

        {/* Competitor */}
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.3rem' }}>Competitor</label>
          <OrganisationSelect
            value={competitorId}
            onChange={(val, org) => {
              const idStr = Array.isArray(val) ? String(val[0] || '') : String(val || '');
              setCompetitorId && setCompetitorId(idStr);
              if (org && !Array.isArray(org)) {
                setCompetitor && setCompetitor(org.name || '');
              } else if (!idStr) {
                setCompetitor && setCompetitor('');
              }
            }}
            selectedOrganisation={selectedCompetitorOrg as any}
            baseFilter={{ organisationType: 'COMPETITOR' }}
            placeholder="Select competitor organisation..."
            variant="form"
            clearable
          />
        </div>

        {/* Assigned HR Team */}
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155' }}>Assigned HR Team</label>
            {onRefreshTeams && (
              <button
                type="button"
                onClick={onRefreshTeams}
                disabled={loadingTeams}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '0.68rem', color: '#2563eb', background: 'none', border: 'none', cursor: 'pointer' }}
              >
                <RefreshCw size={10} style={{ animation: loadingTeams ? 'spin 1s linear infinite' : 'none' }} />
                Refresh
              </button>
            )}
          </div>
          <Select
            options={(teams || []).map((t: any) => ({
              label: t.name || t.team_name || `Team ${t.id}`,
              value: String(t.id)
            }))}
            value={assignedTeamId}
            onChange={(val) => setAssignedTeamId && setAssignedTeamId(Array.isArray(val) ? String(val[0] || '') : String(val || ''))}
            placeholder="Select HR Team..."
          />
        </div>

        {/* Teammate */}
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155' }}>Teammate</label>
            {onRefreshStaff && (
              <button
                type="button"
                onClick={onRefreshStaff}
                disabled={loadingStaff}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '0.68rem', color: '#2563eb', background: 'none', border: 'none', cursor: 'pointer' }}
                title="Refresh Teammates list"
              >
                <RefreshCw size={10} style={{ animation: loadingStaff ? 'spin 1s linear infinite' : 'none' }} />
                Refresh
              </button>
            )}
          </div>
          <Select
            options={(staffList || []).map((s: any) => ({
              label: `${s.display_name || `${s.first_name || ''} ${s.last_name || ''}`.trim() || s.name || `Teammate #${s.id}`}${s.team_name ? ` (${s.team_name})` : ''}`,
              value: String(s.id || s.contact_id)
            }))}
            value={assignedStaffId}
            onChange={(val) => setAssignedStaffId && setAssignedStaffId(Array.isArray(val) ? String(val[0] || '') : String(val || ''))}
            placeholder="Select Teammate..."
          />
        </div>
      </div>

      {/* SECTION 4: PRICING BREAKUP */}
      <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.25rem', marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.5rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <ShieldCheck size={16} color="#2563eb" />
          4. Pricing Breakup
        </h3>
        <div style={{ padding: '0.85rem', borderRadius: '8px', backgroundColor: '#eff6ff', marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.8rem', color: '#1e40af' }}>Plan: <strong>{subscriptionName || 'Subscription'}</strong></div>
          <div style={{ fontSize: '0.8rem', color: '#1e40af' }}>Subtotal: ₹{taxableTotal.toLocaleString('en-IN')}</div>
          <div style={{ fontSize: '0.8rem', color: '#1e40af' }}>GST ({effectiveGstRate}%): ₹{gstAmount.toLocaleString('en-IN')}</div>
          <div style={{ fontSize: '1rem', fontWeight: 800, color: '#1e40af', marginTop: '0.3rem' }}>
            Total: ₹{grandTotal.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Sticky Bottom Bar */}
      <div style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#ffffff',
        borderTop: '1px solid #e2e8f0',
        padding: '0.75rem 1rem',
        display: 'flex',
        gap: '0.75rem',
        zIndex: 50
      }}>
        <Button variant="secondary" style={{ flex: 1 }} onClick={handleCancel}>
          Cancel
        </Button>
        <Button variant="primary" style={{ flex: 1 }} disabled={loading || !customerId || !productVariantId} onClick={handleSave}>
          {loading ? 'Saving...' : '✓ Create'}
        </Button>
      </div>
    </div>
  );
};
