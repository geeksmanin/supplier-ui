import React from 'react';
import { Layers } from 'lucide-react';
import { SubscriptionFormProps } from './SubscriptionForm';
import { PlanEditionSelector, EditionVariant } from './PlanEditionSelector';
import { wizardStyles } from './SubscriptionWizard.styles';
import {
  SubscriptionHeaderBar,
  CustomContractRatesCard,
  SubscriptionTermSection,
  SubscriptionSummarySidebar,
} from './SubscriptionWizard.sections';

export const SubscriptionWizardDesktop: React.FC<SubscriptionFormProps> = ({
  loading, customerId, setCustomerId, productVariantId, setProductVariantId,
  subscriptionName, setSubscriptionName, licenseNumber, setLicenseNumber,
  handleGenerateLicenseKey, startDate, setStartDate, endDate, setEndDate,
  handleSetDuration, unitPrice, setUnitPrice, renewalPrice, setRenewalPrice,
  cgstRate, sgstRate, igstRate, salesPersonId, setSalesPersonId,
  setCompetitor, competitorId, setCompetitorId,
  salesPersonOptions, assignedTeamId, setAssignedTeamId,
  assignedStaffId, setAssignedStaffId, teams = [], staffList = [],
  remarks, setRemarks, organisations, setOrganisations,
  variants, resources, setResources, handleSelectEditionVariant,
  handlePriceCalculated, handleSave, handleCancel, hasDraft, draftTime,
  handleRestoreDraft, handleDismissDraft, variantDetail, hsnRecord,
  onRefreshTeams, onRefreshStaff, onRefreshSalesPerson,
  loadingTeams, loadingStaff, loadingSalesPerson,
}) => {
  const [manualRatesOpen, setManualRatesOpen] = React.useState<boolean | null>(null);

  const selectedOrg = React.useMemo(
    () => organisations.find((o) => String(o.id) === String(customerId)),
    [organisations, customerId]
  );

  const selectedCompetitorOrg = React.useMemo(() => {
    if (!competitorId) return null;
    return (organisations || []).find((o: any) => String(o.id) === String(competitorId));
  }, [organisations, competitorId]);

  const selectedVariant = React.useMemo(
    () => variants.find((v) => String(v.id) === String(productVariantId)) || variantDetail,
    [variants, productVariantId, variantDetail]
  );

  const salesPersonSearchConfig = React.useMemo(() => ({
    url: '/contacts/contacts',
    searchParam: 'search',
    params: { role: 'EMPLOYEE' },
    debounceMs: 300,
    minSearchLength: 0,
    transform: (res: any) => {
      const list = res?.data || res || [];
      const arr = Array.isArray(list) ? list : [];
      if (setOrganisations && res?.organisations) {
        setOrganisations((prev) => prev);
      }
      return arr.map((c: any, idx: number) => ({
        value: String(c.id),
        label: c.display_name || `${c.first_name || ''} ${c.last_name || ''}`.trim() || c.name || `Staff #${idx + 1}`,
        meta: c,
      }));
    },
  }), [setOrganisations]);

  const editionVariants: EditionVariant[] = React.useMemo(() => variants.map((v) => {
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
      subscription_rule: v.subscription_rule,
    };
  }), [variants]);

  const handleSelectVariantStable = React.useCallback((vId: string, variant: any) => {
    setProductVariantId(vId);
    setSubscriptionName(variant.name);
    handleSelectEditionVariant(vId, variant);
  }, [setProductVariantId, setSubscriptionName, handleSelectEditionVariant]);

  const catalogBasePrice = Number(variantDetail?.sale_price ?? variantDetail?.mrp ?? selectedVariant?.sale_price ?? selectedVariant?.price ?? 0);
  const effectiveBasePrice = unitPrice > 0 ? unitPrice : catalogBasePrice;
  const catalogRenewalPrice = Number(variantDetail?.subscription_rule?.base_renewal_price ?? catalogBasePrice);
  const effectiveRenewalBase = renewalPrice > 0 ? renewalPrice : catalogRenewalPrice;

  const isCustomRateActive = React.useMemo(() => {
    const rules = variantDetail?.subscription_rule?.resource_rules || selectedVariant?.subscription_rule?.resource_rules || [];
    const hasBaseOverride = unitPrice > 0 && catalogBasePrice > 0 && unitPrice !== catalogBasePrice;
    const hasRenewalOverride = renewalPrice > 0 && catalogRenewalPrice > 0 && renewalPrice !== catalogRenewalPrice;
    const hasResourceOverride = resources.some((r) => {
      const matched = rules.find((x: any) => (x.resource_type || x.resource_code || '').toUpperCase() === r.resource_type.toUpperCase());
      const defPurchase = Number(matched?.addon_purchase_rate ?? matched?.extra_purchase_rate ?? 0);
      const defRenewal = Number(matched?.addon_renewal_rate ?? matched?.renewal_rate ?? 0);
      return (Number(r.addon_purchase_rate) > 0 && Number(r.addon_purchase_rate) !== defPurchase) ||
        (Number(r.addon_renewal_rate) > 0 && Number(r.addon_renewal_rate) !== defRenewal);
    });
    return hasBaseOverride || hasRenewalOverride || hasResourceOverride;
  }, [unitPrice, renewalPrice, catalogBasePrice, catalogRenewalPrice, resources, variantDetail, selectedVariant]);

  const isCustomRatesOpen = manualRatesOpen !== null ? manualRatesOpen : isCustomRateActive;

  const handleToggleRates = React.useCallback(() => {
    if (!isCustomRatesOpen) {
      if (!unitPrice && catalogBasePrice > 0) setUnitPrice(catalogBasePrice);
      if (!renewalPrice && catalogRenewalPrice > 0) setRenewalPrice(catalogRenewalPrice);
      setManualRatesOpen(true);
    } else {
      setManualRatesOpen(false);
    }
  }, [isCustomRatesOpen, unitPrice, renewalPrice, catalogBasePrice, catalogRenewalPrice, setUnitPrice, setRenewalPrice]);

  const handleRevertToCatalog = React.useCallback((e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setUnitPrice(catalogBasePrice);
    setRenewalPrice(catalogRenewalPrice);
    const rules = variantDetail?.subscription_rule?.resource_rules || selectedVariant?.subscription_rule?.resource_rules || [];
    setResources((prev) => prev.map((r) => {
      const matched = rules.find((x: any) => (x.resource_type || x.resource_code || '').toUpperCase() === r.resource_type.toUpperCase());
      return {
        ...r,
        addon_purchase_rate: Number(matched?.addon_purchase_rate ?? matched?.extra_purchase_rate ?? 0),
        addon_renewal_rate: Number(matched?.addon_renewal_rate ?? matched?.renewal_rate ?? 0),
      };
    }));
    setManualRatesOpen(false);
  }, [catalogBasePrice, catalogRenewalPrice, variantDetail, selectedVariant, setUnitPrice, setRenewalPrice, setResources]);

  const extraResourcesBreakdown = resources.map((r) => {
    const extraQty = Math.max(0, (r.active_quantity || r.included_quantity) - (r.included_quantity || 0));
    const rate = Number(r.addon_purchase_rate || 0);
    const renewalRate = Number(r.addon_renewal_rate || 0);
    return {
      resource_type: r.resource_type,
      display_name: r.display_name,
      included: r.included_quantity,
      selected: r.active_quantity || r.included_quantity,
      extra: extraQty,
      rate,
      renewalRate,
      total: extraQty * rate,
      renewalTotal: extraQty * renewalRate,
    };
  });

  const extraTotal = extraResourcesBreakdown.reduce((sum, item) => sum + item.total, 0);
  const taxableTotal = effectiveBasePrice + extraTotal;
  const effectiveGstRate = Number(igstRate) > 0 ? Number(igstRate) : Number(cgstRate) + Number(sgstRate);
  const gstAmount = (taxableTotal * effectiveGstRate) / 100;
  const grandTotal = taxableTotal + gstAmount;

  const renewalExtraTotal = extraResourcesBreakdown.reduce((sum, item) => sum + item.renewalTotal, 0);
  const renewalTaxableTotal = effectiveRenewalBase + renewalExtraTotal;
  const renewalGrandTotal = renewalTaxableTotal + (renewalTaxableTotal * effectiveGstRate) / 100;

  return (
    <div style={wizardStyles.page}>
      <SubscriptionHeaderBar
        hasDraft={hasDraft}
        draftTime={draftTime}
        onRestoreDraft={handleRestoreDraft}
        onDismissDraft={handleDismissDraft}
        customerId={customerId}
        setCustomerId={setCustomerId}
        selectedOrg={selectedOrg}
        loading={loading}
        productVariantId={productVariantId}
        onSave={handleSave}
        onCancel={handleCancel}
      />

      <div style={wizardStyles.mainGrid}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={wizardStyles.card}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Layers size={17} color="#2563eb" />
              1. Choose Subscription Plan & Resource Quotas
            </h2>
            <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '1rem' }}>
              Select the subscription product edition and adjust resource seat allocations.
            </p>
            <div style={wizardStyles.planGrid}>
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
              <CustomContractRatesCard
                isCustomRatesOpen={isCustomRatesOpen}
                isCustomRateActive={isCustomRateActive}
                onToggleOpen={handleToggleRates}
                onRevertToCatalog={handleRevertToCatalog}
                unitPrice={unitPrice}
                setUnitPrice={setUnitPrice}
                renewalPrice={renewalPrice}
                setRenewalPrice={setRenewalPrice}
                catalogBasePrice={catalogBasePrice}
                catalogRenewalPrice={catalogRenewalPrice}
                resources={resources}
                setResources={setResources}
              />
            </div>
          </div>

          <SubscriptionTermSection
            startDate={startDate}
            setStartDate={setStartDate}
            endDate={endDate}
            setEndDate={setEndDate}
            licenseNumber={licenseNumber}
            setLicenseNumber={setLicenseNumber}
            handleGenerateLicenseKey={handleGenerateLicenseKey}
            handleSetDuration={handleSetDuration}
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
            remarks={remarks}
            setRemarks={setRemarks}
          />
        </div>

        <SubscriptionSummarySidebar
          selectedOrg={selectedOrg}
          hsnRecord={hsnRecord}
          variantDetail={variantDetail}
          cgstRate={cgstRate}
          sgstRate={sgstRate}
          effectiveGstRate={effectiveGstRate}
          licenseNumber={licenseNumber}
          subscriptionName={subscriptionName}
          selectedVariant={selectedVariant}
          effectiveBasePrice={effectiveBasePrice}
          extraResourcesBreakdown={extraResourcesBreakdown}
          taxableTotal={taxableTotal}
          gstAmount={gstAmount}
          grandTotal={grandTotal}
          renewalGrandTotal={renewalGrandTotal}
          effectiveRenewalBase={effectiveRenewalBase}
          renewalExtraTotal={renewalExtraTotal}
          loading={loading}
          customerId={customerId}
          productVariantId={productVariantId}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      </div>
    </div>
  );
};
