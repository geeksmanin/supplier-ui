import React from 'react';
import { Building2, ArrowLeft, Layers, Tag, ChevronDown, ChevronUp } from 'lucide-react';
import { DraftBanner, SelectOption } from '@geeksman/core-ui';
import { OrganisationSelect } from '@geeksman/contacts';
import { SubscriptionFormProps } from './SubscriptionForm';
import { PlanEditionSelector, EditionVariant } from './PlanEditionSelector';
import { createSalesPersonSearchConfig } from './subscriptionSearchConfigs';
import { SubscriptionWizardMobileTermAndSummary } from './SubscriptionWizard.mobile.sections';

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

  const salesPersonSearchConfig = React.useMemo(() => createSalesPersonSearchConfig(), []);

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
  const [manualRatesOpen, setManualRatesOpen] = React.useState<boolean | null>(null);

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

  const isCustomRatesOpen = manualRatesOpen ?? isCustomRateActive;

  const handleOpenCustomRates = React.useCallback((e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!unitPrice && catalogBasePrice > 0) setUnitPrice(catalogBasePrice);
    if (!renewalPrice && catalogRenewalPrice > 0) setRenewalPrice(catalogRenewalPrice);
    setManualRatesOpen(true);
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
    setManualRatesOpen(false);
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
            onClick={() => (isCustomRatesOpen ? setManualRatesOpen(false) : handleOpenCustomRates())}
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

      <SubscriptionWizardMobileTermAndSummary
        startDate={startDate}
        setStartDate={setStartDate}
        endDate={endDate}
        setEndDate={setEndDate}
        handleSetDuration={handleSetDuration}
        licenseNumber={licenseNumber}
        setLicenseNumber={setLicenseNumber}
        handleGenerateLicenseKey={handleGenerateLicenseKey}
        salesPersonOptions={salesPersonOptions}
        salesPersonSearchConfig={salesPersonSearchConfig}
        salesPersonId={salesPersonId}
        setSalesPersonId={setSalesPersonId}
        onRefreshSalesPerson={onRefreshSalesPerson}
        loadingSalesPerson={loadingSalesPerson}
        competitorId={competitorId}
        setCompetitorId={setCompetitorId}
        setCompetitor={setCompetitor}
        selectedCompetitorOrg={selectedCompetitorOrg}
        teams={teams}
        assignedTeamId={assignedTeamId}
        setAssignedTeamId={setAssignedTeamId}
        onRefreshTeams={onRefreshTeams}
        loadingTeams={loadingTeams}
        staffList={staffList}
        assignedStaffId={assignedStaffId}
        setAssignedStaffId={setAssignedStaffId}
        onRefreshStaff={onRefreshStaff}
        loadingStaff={loadingStaff}
        subscriptionName={subscriptionName}
        taxableTotal={taxableTotal}
        effectiveGstRate={effectiveGstRate}
        gstAmount={gstAmount}
        grandTotal={grandTotal}
        loading={loading}
        customerId={customerId}
        productVariantId={productVariantId}
        handleCancel={handleCancel}
        handleSave={handleSave}
      />
    </div>
  );
};
