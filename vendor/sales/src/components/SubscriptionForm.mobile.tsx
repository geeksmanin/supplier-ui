import React, { useState } from 'react';
import { Button, Select, Input, SelectOption, DraftBanner } from '@geeksman/core-ui';
import { OrganisationSelect } from '@geeksman/contacts';
import { RefreshCw, Key, Sparkles } from 'lucide-react';
import { SubscriptionFormProps } from './SubscriptionForm';
import { PlanEditionSelector } from './PlanEditionSelector';
import { RenewSubscriptionModal } from './RenewSubscriptionModal';
import { SubscriptionWizardMobile } from './SubscriptionWizard.mobile';
import { formatSubscriptionPlanOption } from '../utils/subscriptionPlan';
import {
  SUBSCRIPTION_STATUS_OPTIONS as statusOptions,
  SUBSCRIPTION_BRAND_OPTIONS as brandOptions,
  createSalesPersonSearchConfig,
  createSubscriptionProductConfig,
  createAddonProductConfig,
} from './subscriptionSearchConfigs';
import { subFormStyles as s } from './SubscriptionForm.styles';
import { SubscriptionFormSkeleton } from './SubscriptionFormSkeleton';
import { SubscriptionFormBillingCard } from './SubscriptionFormBillingCard';
import { SubscriptionFormAdvancedSection } from './SubscriptionFormAdvancedSection';
import { SubscriptionFormAddons } from './SubscriptionFormAddons';
import { SubscriptionFormRenewalBox } from './SubscriptionFormRenewalBox';

export const SubscriptionFormMobile: React.FC<SubscriptionFormProps> = (props) => {
  if (!props.isEdit) {
    return <SubscriptionWizardMobile {...props} />;
  }

  const {
    isEdit,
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
  quantity,
  setQuantity,
  unitPrice,
  setUnitPrice,
  renewalPrice,
  setRenewalPrice,
  cgstRate,
  setCgstRate,
  sgstRate,
  setSgstRate,
  igstRate,
  setIgstRate,
  brand,
  setBrand,
  group,
  setGroup,
  competitor,
  setCompetitor,
  salesPersonId,
  setSalesPersonId,
  competitorId,
  setCompetitorId,
  salesPersonOptions,
  competitorOptions,
  serviceProvider,
  setServiceProvider,
  assignedTeam,
  setAssignedTeam,
  assignedTeamId,
  setAssignedTeamId,
  assignedStaffId,
  setAssignedStaffId,
  teams = [],
  staffList = [],
  parentSubscriptionId,
  setParentSubscriptionId,
  status,
  setStatus,
  remarks,
  setRemarks,
  organisations,
  setOrganisations,
  variants,
  setVariants,
  parentSubs,
  addons,
  handleAddAddon,
  handleRemoveAddon,
  handleUpdateAddon,
  handleGenerateAddonLicenseKey,
  hasDraft,
  draftTime,
  handleRestoreDraft,
  handleDismissDraft,
  handleSave,
  handleDelete,
  handleCancel,
  handleClearForm,
  resources,
  setResources,
  isRenewModalOpen,
  setIsRenewModalOpen,
  subscriptionData,
  handleSelectEditionVariant,
  handlePriceCalculated,
  variantDetail,
} = props;
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const orgOptions: SelectOption[] = organisations.map(o => ({ label: o.name, value: String(o.id), meta: o }));
  
  // Subscription products / variants options
  // Fallback ensures selected variant always shows a label in edit mode (before variants list loads).
  const subscriptionProductOptions: SelectOption[] = (() => {
    const opts = variants
      .filter(v => !v.product_type || v.product_type === 'subscription')
      .map(v => {
        const { displayName, displayLabel } = formatSubscriptionPlanOption({ name: v.product_name || v.product?.name, brand_name: v.brand_name || v.brand }, v);
        return { label: displayLabel, value: String(v.id), meta: { ...v, name: displayName, label: displayLabel } };
      });
    if (productVariantId && !opts.some(o => o.value === String(productVariantId))) {
      const fallbackLabel =
        variantDetail?.label || variantDetail?.name ||
        subscriptionName || `Plan #${productVariantId}`;
      opts.unshift({ label: fallbackLabel, value: String(productVariantId), meta: variantDetail || {} });
    }
    return opts;
  })();

  // Add-on products / variants options
  const addonProductOptions: SelectOption[] = variants.map(v => {
    const { displayName, displayLabel } = formatSubscriptionPlanOption({ name: v.product_name || v.product?.name, brand_name: v.brand_name || v.brand }, v);
    return { label: displayLabel, value: String(v.id), meta: { ...v, name: displayName, label: displayLabel } };
  });

  const parentOptions: SelectOption[] = [
    { label: 'None (Standalone / Main)', value: '' },
    ...parentSubs.map(s => ({ label: `${s.subscription_name} (${s.license_number})`, value: String(s.id) }))
  ];

  const subscriptionProductConfig = createSubscriptionProductConfig(setVariants);
  const salesPersonConfig = createSalesPersonSearchConfig();
  const addonProductConfig = createAddonProductConfig(setVariants);

  // Mobile Skeleton View during hydration
  if (isEdit && loading) {
    return <SubscriptionFormSkeleton variant="mobile" />;
  }

  return (
    <div style={{ padding: '1rem', paddingBottom: '5.5rem', backgroundColor: '#f8fafc', minHeight: '100vh', boxSizing: 'border-box' }}>
      
      {/* Mobile Top Header */}
      <div style={{ marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
          {isEdit ? 'Edit Subscription' : 'New Subscription'}
        </h2>
        <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '2px 0 0' }}>
          Assign subscription offering, pricing, and licenses
        </p>
      </div>

      {/* Draft Banner on Mobile */}
      {!isEdit && hasDraft && (
        <div style={{ marginBottom: '0.75rem' }}>
          <DraftBanner
            draftTime={draftTime}
            onRestore={handleRestoreDraft}
            onDiscard={handleDismissDraft}
          />
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: 0 }}>
        
        {/* Card 1: Customer & Subscription License Identity */}
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '1rem', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Key size={15} style={{ color: '#2563eb' }} />
            <h3 style={{ fontSize: '0.82rem', fontWeight: 800, color: '#0f172a', margin: 0, textTransform: 'uppercase' }}>
              Customer & Subscription License Identity
            </h3>
          </div>

          {/* Edit Mode Renewal Callout with Resource Health Table */}
          {isEdit && (
            <SubscriptionFormRenewalBox
              variant="mobile"
              resources={resources}
              quantity={quantity}
              onOpenRenewModal={() => setIsRenewModalOpen(true)}
            />
          )}

          {/* Step 1: Customer Account */}
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '0.3rem' }}>
              Customer Account <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <OrganisationSelect
              value={customerId}
              onChange={(val) => {
                const selected = Array.isArray(val) ? val[0] : val;
                setCustomerId(selected);
              }}
              selectedOrganisation={organisations.find(o => String(o.id) === String(customerId)) as any}
              placeholder="Search Customer (e.g. RWA, ABC)..."
              variant="form"
              showProfileLink={true}
            />
          </div>

          {/* Step 2: Subscription Plan */}
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '0.3rem' }}>
              Subscription Plan <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <Select
              options={subscriptionProductOptions}
              async={subscriptionProductConfig}
              value={productVariantId}
              onChange={(val) => {
                const selected = Array.isArray(val) ? val[0] : val;
                setProductVariantId(selected);
                const found = variants.find(v => String(v.id) === String(selected));
                if (found) {
                  handleSelectEditionVariant(selected, found);
                }
              }}
              placeholder="Search Subscription Plan..."
            />
          </div>

          {/* PlanEditionSelector */}
          {variants.length > 0 && (
            <PlanEditionSelector
              variants={variants}
              selectedVariantId={productVariantId}
              onSelectVariant={(vId, vObj) => handleSelectEditionVariant(vId, vObj)}
              resources={resources}
              onChangeResources={setResources}
              onPriceCalculated={handlePriceCalculated}
            />
          )}


          {/* Step 3: License Key */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155' }}>
                License Key <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <button
                type="button"
                onClick={handleGenerateLicenseKey}
                style={{ background: 'none', border: 'none', color: '#2563eb', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '2px' }}
              >
                <Sparkles size={11} /> Auto Generate
              </button>
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <input
                type="text"
                value={licenseNumber}
                onChange={e => setLicenseNumber(e.target.value.toUpperCase())}
                placeholder="LIC-XXXX-YYYY"
                style={{
                  flex: 1,
                  height: '38px',
                  padding: '0.4rem 0.6rem',
                  borderRadius: '7px',
                  border: '1px solid #cbd5e1',
                  fontFamily: 'monospace',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  backgroundColor: '#ffffff'
                }}
              />
              <button
                type="button"
                onClick={handleGenerateLicenseKey}
                style={{ padding: '0 0.6rem', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '7px', color: '#2563eb' }}
              >
                <RefreshCw size={13} />
              </button>
            </div>
          </div>

          {/* Lifecycle Status */}
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '0.3rem' }}>
              Lifecycle Status
            </label>
            <Select
              options={statusOptions}
              value={status}
              onChange={(val) => setStatus(Array.isArray(val) ? val[0] : val)}
            />
          </div>

          {/* Step 4: Dates & Quick Duration */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <Input
              label="Start Date"
              type="date"
              value={startDate}
              onChange={(e: any) => setStartDate(e.target.value)}
            />
            <Input
              label="Expiration Date"
              type="date"
              value={endDate}
              onChange={(e: any) => setEndDate(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '4px', overflowX: 'auto', paddingBottom: '4px' }}>
            {[
              { label: '+1M', months: 1 },
              { label: '+3M', months: 3 },
              { label: '+6M', months: 6 },
              { label: '+1Y', months: 12 },
              { label: '+2Y', months: 24 }
            ].map(p => (
              <button
                key={p.label}
                type="button"
                onClick={() => handleSetDuration(p.months)}
                style={{
                  backgroundColor: '#f1f5f9',
                  border: '1px solid #cbd5e1',
                  borderRadius: '4px',
                  padding: '4px 8px',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: '#334155',
                  whiteSpace: 'nowrap'
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>


        <SubscriptionFormBillingCard
          quantity={quantity}
          setQuantity={setQuantity}
          unitPrice={unitPrice}
          setUnitPrice={setUnitPrice}
          renewalPrice={renewalPrice}
          setRenewalPrice={setRenewalPrice}
          igstRate={igstRate}
          setIgstRate={setIgstRate}
          cgstRate={cgstRate}
          setCgstRate={setCgstRate}
          sgstRate={sgstRate}
          setSgstRate={setSgstRate}
        />

        <div style={s.mobileCard}>
          <SubscriptionFormAdvancedSection
            variant="mobile"
            advancedOpen={advancedOpen}
            setAdvancedOpen={setAdvancedOpen}
            subscriptionName={subscriptionName}
            setSubscriptionName={setSubscriptionName}
            brand={brand}
            setBrand={setBrand}
            brandOptions={brandOptions}
            group={group}
            setGroup={setGroup}
            salesPersonOptions={salesPersonOptions}
            salesPersonConfig={salesPersonConfig}
            salesPersonId={salesPersonId}
            setSalesPersonId={setSalesPersonId}
            onRefreshSalesPerson={props.onRefreshSalesPerson}
            loadingSalesPerson={props.loadingSalesPerson}
            competitorId={competitorId}
            setCompetitorId={setCompetitorId}
            competitor={competitor}
            setCompetitor={setCompetitor}
            serviceProvider={serviceProvider}
            setServiceProvider={setServiceProvider}
            teams={teams}
            assignedTeamId={assignedTeamId}
            setAssignedTeamId={setAssignedTeamId}
            assignedTeam={assignedTeam}
            onRefreshTeams={props.onRefreshTeams}
            loadingTeams={props.loadingTeams}
            staffList={staffList}
            assignedStaffId={assignedStaffId}
            setAssignedStaffId={setAssignedStaffId}
            onRefreshStaff={props.onRefreshStaff}
            loadingStaff={props.loadingStaff}
            remarks={remarks}
            setRemarks={setRemarks}
          />
        </div>

        {!isEdit && (
          <SubscriptionFormAddons
            variant="mobile"
            addons={addons}
            addonProductOptions={addonProductOptions}
            addonProductConfig={addonProductConfig}
            handleAddAddon={handleAddAddon}
            handleUpdateAddon={handleUpdateAddon}
            handleGenerateAddonLicenseKey={handleGenerateAddonLicenseKey}
            handleRemoveAddon={handleRemoveAddon}
          />
        )}

        {subscriptionData && (
          <RenewSubscriptionModal
            isOpen={isRenewModalOpen}
            onClose={() => setIsRenewModalOpen(false)}
            subscription={subscriptionData}
            onSuccess={() => window.location.reload()}
          />
        )}

      </div>

      {/* Sticky Bottom Actions Viewport */}
      <div style={s.mobileStickyFooter}>
        {isEdit && handleDelete && (
          <Button onClick={handleDelete} variant="danger" style={{ flex: 1, padding: '0.65rem', fontWeight: 800 }}>
            Delete
          </Button>
        )}
        <Button onClick={handleCancel} variant="secondary" style={{ flex: 1, padding: '0.65rem', fontWeight: 800 }}>Cancel</Button>
        <Button onClick={handleSave} variant="primary" style={{ flex: 2, padding: '0.65rem', fontWeight: 800 }} disabled={loading}>
          {loading ? 'Saving...' : 'Save Subscription'}
        </Button>
      </div>

    </div>
  );
};
