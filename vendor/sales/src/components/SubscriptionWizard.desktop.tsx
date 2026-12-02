import React from 'react';
import { User, Building2, ArrowLeft, ShieldCheck, Calendar, Key, Sparkles, Layers, Save, Tag, ChevronDown, ChevronUp, RotateCcw, RefreshCw } from 'lucide-react';
import { Button, Select, SelectOption, DraftBanner } from '@geeksman/core-ui';
import { OrganisationSelect } from '@geeksman/contacts';
import { SubscriptionFormProps } from './SubscriptionForm';
import { PlanEditionSelector, EditionVariant } from './PlanEditionSelector';

export const SubscriptionWizardDesktop: React.FC<SubscriptionFormProps> = ({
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
  remarks,
  setRemarks,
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

  const asyncCompetitorConfig = React.useMemo(() => ({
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
        label: o.name || o.display_name || `Org #${o.id}`,
        meta: o
      }));
    }
  }), [setOrganisations]);

  // Async staff contacts search config (for Sales Person select)
  const asyncSalesPersonConfig = React.useMemo(() => ({
    url: '/contacts/contacts',
    searchParam: 'search',
    params: { role: 'EMPLOYEE' },
    debounceMs: 300,
    minSearchLength: 0,
    transform: (res: any) => {
      const list = res?.data || res || [];
      const staffList = Array.isArray(list) ? list : [];
      return staffList.map((c: any) => ({
        value: String(c.id),
        label: c.display_name || `${c.first_name || ''} ${c.last_name || ''}`.trim() || c.name || `Staff #${c.id}`,
        meta: c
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

  // Calculate pricing breakdown using customized rates
  const catalogBasePrice = Number(variantDetail?.sale_price ?? variantDetail?.mrp ?? selectedVariant?.sale_price ?? selectedVariant?.price ?? 0);
  const effectiveBasePrice = unitPrice > 0 ? unitPrice : catalogBasePrice;
  const catalogRenewalPrice = Number(variantDetail?.subscription_rule?.base_renewal_price ?? catalogBasePrice);
  const effectiveRenewalBase = renewalPrice > 0 ? renewalPrice : catalogRenewalPrice;

  // Custom Contract Rates (Admin Override) - Optional & Collapsible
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

  // If custom rates were active on load or draft restore, keep open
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
    const renewalRate = Number(r.addon_renewal_rate || 0);
    const total = extraQty * rate;
    const renewalTotal = extraQty * renewalRate;
    return {
      resource_type: r.resource_type,
      display_name: r.display_name,
      included: r.included_quantity,
      selected: r.active_quantity || r.included_quantity,
      extra: extraQty,
      rate,
      renewalRate,
      total,
      renewalTotal
    };
  });

  const extraTotal = extraResourcesBreakdown.reduce((sum, item) => sum + item.total, 0);
  const taxableTotal = effectiveBasePrice + extraTotal;
  const effectiveGstRate = Number(igstRate) > 0 ? Number(igstRate) : (Number(cgstRate) + Number(sgstRate));
  const gstAmount = (taxableTotal * effectiveGstRate) / 100;
  const grandTotal = taxableTotal + gstAmount;

  // Contracted Renewal Projection
  const renewalExtraTotal = extraResourcesBreakdown.reduce((sum, item) => sum + item.renewalTotal, 0);
  const renewalTaxableTotal = effectiveRenewalBase + renewalExtraTotal;
  const renewalGstAmount = (renewalTaxableTotal * effectiveGstRate) / 100;
  const renewalGrandTotal = renewalTaxableTotal + renewalGstAmount;

  return (
    <div style={{ padding: '0.75rem 1.25rem', width: '100%', boxSizing: 'border-box', backgroundColor: '#f8fafc', minHeight: '100vh', fontFamily: '"Outfit", "Inter", sans-serif' }}>
      
      {/* Draft Restore Banner */}
      {hasDraft && (
        <div style={{ marginBottom: '0.75rem' }}>
          <DraftBanner
            draftTime={draftTime}
            onRestore={handleRestoreDraft}
            onDiscard={handleDismissDraft}
          />
        </div>
      )}

      {/* Sticky Top Action Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '0.85rem',
        padding: '0.6rem 1rem',
        backgroundColor: '#ffffff',
        borderRadius: '10px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        position: 'sticky',
        top: 0,
        zIndex: 20
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flex: 1, marginRight: '1rem' }}>
          <button
            type="button"
            onClick={handleCancel}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '34px',
              height: '34px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#ffffff',
              cursor: 'pointer'
            }}
          >
            <ArrowLeft size={16} color="#475569" />
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, flexWrap: 'wrap' }}>
            <h1 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem', whiteSpace: 'nowrap' }}>
              <Sparkles size={18} color="#2563eb" />
              Subscription Setup:
            </h1>
            <div style={{ width: '420px', minWidth: '300px' }}>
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
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <Button variant="secondary" onClick={handleCancel}>
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={loading || !customerId || !productVariantId}
            onClick={handleSave}
            style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <Save size={15} />
            {loading ? 'Saving...' : 'Save Subscription (Ctrl+S)'}
          </Button>
        </div>
      </div>

      {/* Side-by-Side 2-Column Split Layout */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) 400px',
        gap: '1rem',
        alignItems: 'start'
      }}>
        {/* LEFT COLUMN: CONFIGURATION & INPUTS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          {/* 1. PLAN & EDITION & RESOURCE QUOTAS */}
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '10px',
            border: '1px solid #e2e8f0',
            padding: '1.15rem 1.25rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
          }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Layers size={17} color="#2563eb" />
              1. Choose Subscription Plan & Resource Quotas
            </h2>
            <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '1rem' }}>
              Select the subscription product edition and adjust resource seat allocations.
            </p>

            {/* Horizontal Split: Product Selection & Quotas on Left, Custom Contract Rates on Right */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: '1.25rem',
              alignItems: 'start'
            }}>
              {/* Left Column: Product Variant / Plan & Resource Quotas */}
              <div>
                <PlanEditionSelector
                  variants={editionVariants}
                  selectedVariantId={productVariantId}
                  onSelectVariant={handleSelectVariantStable}
                  resources={resources}
                  onChangeResources={setResources}
                  onPriceCalculated={handlePriceCalculated}
                  hidePricingSummary={true}
                />
              </div>

              {/* Right Column: Custom Customer Rates (Admin Pricing Control) */}
              <div style={{
                padding: '1rem 1.15rem',
                backgroundColor: isCustomRatesOpen ? '#f8fafc' : '#ffffff',
                border: isCustomRatesOpen ? '1.5px solid #93c5fd' : '1px solid #e2e8f0',
                borderRadius: '10px',
                display: 'flex',
                flexDirection: 'column',
                gap: isCustomRatesOpen ? '0.85rem' : '0.4rem',
                transition: 'all 0.2s ease',
                boxShadow: isCustomRatesOpen ? '0 2px 6px rgba(37, 99, 235, 0.06)' : 'none'
              }}>
                {/* Collapsible Header */}
                <div
                  onClick={() => (isCustomRatesOpen ? setIsCustomRatesOpen(false) : handleOpenCustomRates())}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    userSelect: 'none'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '8px',
                      backgroundColor: isCustomRatesOpen || isCustomRateActive ? 'rgba(37, 99, 235, 0.12)' : '#f1f5f9',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: isCustomRatesOpen || isCustomRateActive ? '#2563eb' : '#64748b'
                    }}>
                      <Tag size={16} />
                    </div>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '0.92rem', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        Custom Contract Rates (Admin Override)
                        <span style={{
                          fontSize: '0.68rem',
                          fontWeight: 600,
                          color: '#64748b',
                          backgroundColor: '#f1f5f9',
                          padding: '1px 6px',
                          borderRadius: '6px'
                        }}>
                          Optional
                        </span>
                      </h3>
                      <p style={{ margin: '2px 0 0', fontSize: '0.74rem', color: '#64748b' }}>
                        Override standard catalog rates for this customer. Saved rates will be permanently stored and honored during renewals.
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {isCustomRateActive && (
                      <span style={{
                        fontSize: '0.7rem',
                        fontWeight: 800,
                        backgroundColor: '#eff6ff',
                        color: '#1d4ed8',
                        border: '1px solid #bfdbfe',
                        padding: '3px 9px',
                        borderRadius: '12px'
                      }}>
                        Custom Rates Active
                      </span>
                    )}

                    {isCustomRateActive && (
                      <button
                        type="button"
                        onClick={handleRevertToCatalog}
                        title="Reset all prices to standard catalog"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '4px 8px',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          color: '#dc2626',
                          backgroundColor: '#fef2f2',
                          border: '1px solid #fecaca',
                          borderRadius: '6px',
                          cursor: 'pointer'
                        }}
                      >
                        <RotateCcw size={12} />
                        Revert
                      </button>
                    )}

                    {!isCustomRatesOpen ? (
                      <span
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          backgroundColor: '#eff6ff',
                          color: '#2563eb',
                          border: '1px solid #bfdbfe'
                        }}
                      >
                        + Customize Rates <ChevronDown size={14} />
                      </span>
                    ) : (
                      <span
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '3px',
                          fontSize: '0.75rem',
                          color: '#64748b',
                          padding: '4px 6px'
                        }}
                      >
                        Collapse <ChevronUp size={14} />
                      </span>
                    )}
                  </div>
                </div>

                {/* Collapsed Status Summary */}
                {!isCustomRatesOpen && (
                  <div style={{
                    fontSize: '0.75rem',
                    color: '#64748b',
                    paddingTop: '2px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}>
                    <span>Using catalog rates: <strong>Base ₹{catalogBasePrice.toLocaleString('en-IN')}</strong>, <strong>Renewal ₹{catalogRenewalPrice.toLocaleString('en-IN')}</strong>.</span>
                    <span style={{ color: '#2563eb', fontWeight: 600, cursor: 'pointer' }}>Click to override.</span>
                  </div>
                )}

                {/* Expanded Editable Controls */}
                {isCustomRatesOpen && (
                  <>
                    {/* Base Plan Rates */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', paddingTop: '0.5rem', borderTop: '1px solid #e2e8f0' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>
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
                          style={{
                            width: '100%',
                            boxSizing: 'border-box',
                            padding: '0.55rem 0.75rem',
                            borderRadius: '7px',
                            border: '1px solid #cbd5e1',
                            fontSize: '0.88rem',
                            fontWeight: 700,
                            color: '#0f172a',
                            backgroundColor: '#ffffff'
                          }}
                        />
                        <span style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '3px', display: 'block' }}>
                          Standard Catalog Rate: ₹{catalogBasePrice.toLocaleString('en-IN')}
                        </span>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>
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
                          style={{
                            width: '100%',
                            boxSizing: 'border-box',
                            padding: '0.55rem 0.75rem',
                            borderRadius: '7px',
                            border: '1px solid #cbd5e1',
                            fontSize: '0.88rem',
                            fontWeight: 700,
                            color: '#0f172a',
                            backgroundColor: '#ffffff'
                          }}
                        />
                        <span style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '3px', display: 'block' }}>
                          Standard Catalog Renewal: ₹{catalogRenewalPrice.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    {/* Resource Custom Rates */}
                    {resources.length > 0 && (
                      <div style={{ paddingTop: '0.25rem' }}>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 800, color: '#334155', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          Resource Add-on Custom Rates
                        </label>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                          {resources.map((res, rIdx) => (
                            <div
                              key={res.resource_type}
                              style={{
                                display: 'grid',
                                gridTemplateColumns: '1.2fr 1fr 1fr',
                                gap: '0.75rem',
                                alignItems: 'center',
                                backgroundColor: '#ffffff',
                                border: '1px solid #e2e8f0',
                                borderRadius: '8px',
                                padding: '0.6rem 0.85rem'
                              }}
                            >
                              <div>
                                <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0f172a' }}>
                                  {res.display_name}
                                </div>
                                <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                                  {res.included_quantity} included in base edition
                                </div>
                              </div>

                              <div>
                                <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#64748b', marginBottom: '2px' }}>
                                  Add-on Purchase (₹/seat)
                                </label>
                                <input
                                  type="number"
                                  min={0}
                                  value={res.addon_purchase_rate !== undefined && res.addon_purchase_rate !== null ? res.addon_purchase_rate : ''}
                                  onChange={e => {
                                    const raw = e.target.value;
                                    const val = raw === '' ? 0 : Math.max(0, Number(raw));
                                    setResources(prev => prev.map((r, i) => i === rIdx ? { ...r, addon_purchase_rate: val } : r));
                                  }}
                                  placeholder="0.00"
                                  style={{
                                    width: '100%',
                                    boxSizing: 'border-box',
                                    padding: '0.4rem 0.6rem',
                                    borderRadius: '6px',
                                    border: '1px solid #cbd5e1',
                                    fontSize: '0.82rem',
                                    fontWeight: 700,
                                    color: '#0f172a'
                                  }}
                                />
                              </div>

                              <div>
                                <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#64748b', marginBottom: '2px' }}>
                                  Add-on Renewal (₹/seat)
                                </label>
                                <input
                                  type="number"
                                  min={0}
                                  value={res.addon_renewal_rate !== undefined && res.addon_renewal_rate !== null ? res.addon_renewal_rate : ''}
                                  onChange={e => {
                                    const raw = e.target.value;
                                    const val = raw === '' ? 0 : Math.max(0, Number(raw));
                                    setResources(prev => prev.map((r, i) => i === rIdx ? { ...r, addon_renewal_rate: val } : r));
                                  }}
                                  placeholder="0.00"
                                  style={{
                                    width: '100%',
                                    boxSizing: 'border-box',
                                    padding: '0.4rem 0.6rem',
                                    borderRadius: '6px',
                                    border: '1px solid #cbd5e1',
                                    fontSize: '0.82rem',
                                    fontWeight: 700,
                                    color: '#0f172a'
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* 2. TERM DURATION & DATES */}
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '1.5rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
          }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#0f172a', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calendar size={18} color="#2563eb" />
              2. Term Duration & License Key
            </h2>
            <p style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '1.25rem' }}>
              Configure subscription duration, start/end dates, license key, and internal notes.
            </p>

            {/* Quick Duration Presets */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.5rem' }}>
                Term Duration Quick Pick
              </label>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {[
                  { months: 1, label: '1 Month' },
                  { months: 3, label: '3 Months' },
                  { months: 6, label: '6 Months' },
                  { months: 12, label: '1 Year (12M)' },
                  { months: 24, label: '2 Years (24M)' },
                  { months: 36, label: '3 Years (36M)' }
                ].map(opt => (
                  <button
                    key={opt.months}
                    type="button"
                    onClick={() => handleSetDuration(opt.months)}
                    style={{
                      padding: '0.5rem 0.85rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      backgroundColor: '#ffffff',
                      fontSize: '0.85rem',
                      fontWeight: 500,
                      color: '#334155',
                      cursor: 'pointer'
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Line 1: Dates & License Number in a single row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.6fr', gap: '1.25rem', marginBottom: '1.25rem', alignItems: 'flex-start' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.5rem' }}>
                  Start Date <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.6rem 0.75rem',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '0.875rem'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.5rem' }}>
                  End Date <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.6rem 0.75rem',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '0.875rem'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.5rem' }}>
                  License Key / Activation Number
                </label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    placeholder="LIC-XXXX-XXXX"
                    style={{
                      flex: 1,
                      minWidth: 0,
                      padding: '0.6rem 0.75rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '0.875rem',
                      fontFamily: 'monospace'
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleGenerateLicenseKey}
                    style={{
                      padding: '0.6rem 0.85rem',
                      borderRadius: '8px',
                      border: '1px solid #2563eb',
                      backgroundColor: '#eff6ff',
                      color: '#2563eb',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      fontWeight: 600,
                      fontSize: '0.85rem',
                      whiteSpace: 'nowrap',
                      flexShrink: 0
                    }}
                    title="Generate Random License Key"
                  >
                    <Key size={16} /> Generate
                  </button>
                </div>
              </div>
            </div>

            {/* Line 2: Sales Person, Competitor, Assigned HR Team, Teammate in a single row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem', marginBottom: '1.25rem', alignItems: 'flex-start' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', minHeight: '20px' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>
                    Sales Person
                  </label>
                  {onRefreshSalesPerson && (
                    <button
                      type="button"
                      onClick={onRefreshSalesPerson}
                      disabled={loadingSalesPerson}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        color: '#2563eb',
                        background: 'none',
                        border: 'none',
                        cursor: loadingSalesPerson ? 'wait' : 'pointer',
                        padding: '2px 4px'
                      }}
                      title="Refresh Sales Person list"
                    >
                      <RefreshCw size={11} style={{ animation: loadingSalesPerson ? 'spin 1s linear infinite' : 'none' }} />
                      Refresh
                    </button>
                  )}
                </div>
                <Select
                  options={salesPersonOptions}
                  async={asyncSalesPersonConfig}
                  value={salesPersonId}
                  onChange={(val) => setSalesPersonId(Array.isArray(val) ? String(val[0] || '') : String(val || ''))}
                  placeholder="Search sales person (staff)..."
                  clearable
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', minHeight: '20px' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>
                    Competitor
                  </label>
                </div>
                <OrganisationSelect
                  value={competitorId}
                  onChange={(val, org) => {
                    const idStr = Array.isArray(val) ? String(val[0] || '') : String(val || '');
                    setCompetitorId(idStr);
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

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', minHeight: '20px' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>
                    Assigned HR Team
                  </label>
                  {onRefreshTeams && (
                    <button
                      type="button"
                      onClick={onRefreshTeams}
                      disabled={loadingTeams}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        color: '#2563eb',
                        background: 'none',
                        border: 'none',
                        cursor: loadingTeams ? 'wait' : 'pointer',
                        padding: '2px 4px'
                      }}
                      title="Refresh HR Teams"
                    >
                      <RefreshCw size={11} style={{ animation: loadingTeams ? 'spin 1s linear infinite' : 'none' }} />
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
                  onChange={(val) => setAssignedTeamId(Array.isArray(val) ? String(val[0] || '') : String(val || ''))}
                  placeholder="Select HR Team..."
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', minHeight: '20px' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>
                    Teammate
                  </label>
                  {onRefreshStaff && (
                    <button
                      type="button"
                      onClick={onRefreshStaff}
                      disabled={loadingStaff}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        color: '#2563eb',
                        background: 'none',
                        border: 'none',
                        cursor: loadingStaff ? 'wait' : 'pointer',
                        padding: '2px 4px'
                      }}
                      title="Refresh Teammates list"
                    >
                      <RefreshCw size={11} style={{ animation: loadingStaff ? 'spin 1s linear infinite' : 'none' }} />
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
                  onChange={(val) => setAssignedStaffId(Array.isArray(val) ? String(val[0] || '') : String(val || ''))}
                  placeholder="Select Teammate..."
                />
              </div>
            </div>

            {/* Remarks */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.5rem' }}>
                Internal Remarks / Order Notes
              </label>
              <textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Add any internal order notes or special terms..."
                rows={2}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.875rem'
                }}
              />
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: STICKY DETAILS & PRICING SUMMARY (420px) */}
        <div style={{
          position: 'sticky',
          top: '76px',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem'
        }}>
          {/* Customer Details Card */}
          {selectedOrg && (
            <div style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              padding: '1.15rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.85rem'
            }}>
              <div style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: '#eff6ff',
                color: '#2563eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <Building2 size={20} />
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {selectedOrg.name}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                  {selectedOrg.phone || selectedOrg.email || selectedOrg.id}
                </div>
              </div>
            </div>
          )}

          {/* Pricing & HSN Summary Card */}
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '1.25rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
          }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldCheck size={18} color="#2563eb" />
              Invoice & Tax Breakdown
            </h2>

            {/* HSN & Tax Specs */}
            <div style={{
              padding: '0.75rem',
              borderRadius: '8px',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              marginBottom: '1rem',
              fontSize: '0.8rem',
              color: '#475569',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.3rem'
            }}>
              <div><strong>HSN Code:</strong> {hsnRecord?.hsn || variantDetail?.hsn || '9983'}</div>
              <div><strong>Tax Rates:</strong> CGST {cgstRate}% + SGST {sgstRate}% (Total {effectiveGstRate}%)</div>
              {licenseNumber && <div><strong>License Key:</strong> <code style={{ backgroundColor: '#e2e8f0', padding: '1px 5px', borderRadius: '4px' }}>{licenseNumber}</code></div>}
            </div>

            {/* Pricing Table */}
            <div style={{ borderRadius: '8px', border: '1px solid #cbd5e1', overflow: 'hidden', marginBottom: '1.25rem' }}>
              <div style={{ backgroundColor: '#f1f5f9', padding: '0.6rem 0.85rem', fontWeight: 700, fontSize: '0.8rem', color: '#334155', display: 'flex', justifyContent: 'space-between' }}>
                <span>Item</span>
                <span>Amount</span>
              </div>
              <div style={{ padding: '0.65rem 0.85rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: '#0f172a', fontWeight: 500 }}>Base ({subscriptionName || selectedVariant?.name || 'Plan'})</span>
                <span style={{ fontWeight: 600 }}>₹{effectiveBasePrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              {extraResourcesBreakdown.map((item, idx) => (
                <div key={idx} style={{ padding: '0.65rem 0.85rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                  <span style={{ color: '#334155' }}>+ {item.display_name} ({item.extra} extra @ ₹{item.rate})</span>
                  <span style={{ fontWeight: 600 }}>₹{item.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
              ))}
              <div style={{ padding: '0.6rem 0.85rem', borderBottom: '1px solid #e2e8f0', backgroundColor: '#fafafa', display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: '#475569' }}>Subtotal</span>
                <span style={{ fontWeight: 600 }}>₹{taxableTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              <div style={{ padding: '0.6rem 0.85rem', borderBottom: '1px solid #e2e8f0', backgroundColor: '#fafafa', display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: '#475569' }}>GST ({effectiveGstRate}%)</span>
                <span style={{ fontWeight: 600 }}>₹{gstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              <div style={{ padding: '0.85rem', backgroundColor: '#eff6ff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1e40af' }}>Total Payable</span>
                <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#1e40af' }}>₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>

            {/* Contracted Renewal Projection Card */}
            <div style={{
              backgroundColor: '#f0fdf4',
              border: '1px solid #bbf7d0',
              borderRadius: '8px',
              padding: '0.75rem 0.85rem',
              marginBottom: '1.25rem',
              fontSize: '0.78rem',
              color: '#166534'
            }}>
              <div style={{ fontWeight: 800, display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                <span>Contracted Renewal Projection:</span>
                <span>₹{renewalGrandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}/yr</span>
              </div>
              <div style={{ color: '#15803d', fontSize: '0.72rem' }}>
                Includes Base: ₹{effectiveRenewalBase.toLocaleString('en-IN')} + Addons: ₹{renewalExtraTotal.toLocaleString('en-IN')} (+ {effectiveGstRate}% GST). Stored for automated renewals.
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <Button
                variant="primary"
                disabled={loading || !customerId || !productVariantId}
                onClick={handleSave}
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.75rem' }}
              >
                <Save size={16} />
                {loading ? 'Saving Subscription...' : 'Save Subscription (Ctrl+S)'}
              </Button>
              <Button variant="secondary" onClick={handleCancel} style={{ width: '100%' }}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
