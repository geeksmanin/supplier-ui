import React, { useState } from 'react';
import { ArrowLeft, Save, RefreshCw, Key, Sparkles, Trash2 } from 'lucide-react';
import { Button, Select, SelectOption, DraftBanner } from '@geeksman/core-ui';
import { OrganisationSelect } from '@geeksman/contacts';
import { SubscriptionFormProps } from './SubscriptionForm';
import { PlanEditionSelector } from './PlanEditionSelector';
import { RenewSubscriptionModal } from './RenewSubscriptionModal';
import { SubscriptionWizardDesktop } from './SubscriptionWizard.desktop';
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
import { SubscriptionFormRenewalBox } from './SubscriptionFormRenewalBox';
import { SubscriptionFormBillingRowDesktop } from './SubscriptionFormBillingRowDesktop';
import { SubscriptionFormAdvancedSection } from './SubscriptionFormAdvancedSection';
import { SubscriptionFormAddons } from './SubscriptionFormAddons';

export const SubscriptionFormDesktop: React.FC<SubscriptionFormProps> = (props) => {
  if (!props.isEdit) {
    return <SubscriptionWizardDesktop {...props} />;
  }

  const {
    isEdit, loading, customerId, setCustomerId, productVariantId, setProductVariantId,
    subscriptionName, setSubscriptionName, licenseNumber, setLicenseNumber, handleGenerateLicenseKey,
    startDate, setStartDate, endDate, setEndDate, handleSetDuration,
    quantity, setQuantity, unitPrice, setUnitPrice, renewalPrice, setRenewalPrice,
    cgstRate, setCgstRate, sgstRate, setSgstRate, igstRate, setIgstRate,
    brand, setBrand, group, setGroup, competitor, setCompetitor,
    salesPersonId, setSalesPersonId, competitorId, setCompetitorId, salesPersonOptions,
    serviceProvider, setServiceProvider, assignedTeam, assignedTeamId, setAssignedTeamId,
    assignedStaffId, setAssignedStaffId, teams = [], staffList = [],
    status, setStatus, remarks, setRemarks, organisations, variants, setVariants,
    addons, handleAddAddon, handleRemoveAddon, handleUpdateAddon, handleGenerateAddonLicenseKey,
    hasDraft, draftTime, handleRestoreDraft, handleDismissDraft,
    handleSave, handleDelete, handleCancel, handleClearForm,
    resources, setResources, isRenewModalOpen, setIsRenewModalOpen,
    subscriptionData, variantDetail, handleSelectEditionVariant, handlePriceCalculated,
  } = props;
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const orgOptions: SelectOption[] = organisations.map(o => ({ label: o.name, value: String(o.id), meta: o }));

  // Subscription products / variants options
  // In edit mode, ensure the currently selected variant always has an option for display,
  // even if the async metadata fetch hasn't returned it yet.
  const subscriptionProductOptions: SelectOption[] = (() => {
    const opts = variants
      .filter(v => !v.product_type || v.product_type === 'subscription')
      .map(v => {
        const { displayName, displayLabel } = formatSubscriptionPlanOption({ name: v.product_name || v.product?.name, brand_name: v.brand_name || v.brand }, v);
        return { label: displayLabel, value: String(v.id), meta: { ...v, name: displayName, label: displayLabel } };
      });
    // Fallback: ensure selected value always appears in options (critical for edit mode display)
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

  const selectedCustomer = organisations.find(o => String(o.id) === String(customerId));

  const subscriptionProductConfig = createSubscriptionProductConfig(setVariants);
  const salesPersonConfig = createSalesPersonSearchConfig();
  const addonProductConfig = createAddonProductConfig(setVariants);

  const inputStyle = s.input;
  const labelStyle = s.label;

  // Loading Skeleton View during hydration
  if (isEdit && loading) {
    return <SubscriptionFormSkeleton variant="desktop" />;
  }

  return (
    <div style={s.desktopPage}>

      {/* Sticky Top Action Header */}
      <div style={s.desktopStickyHeader}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            type="button"
            onClick={handleCancel}
            style={s.backBtn}
            title="Back to Subscriptions List (Esc)"
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f1f5f9'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = '#ffffff'}
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              {isEdit ? 'Edit Subscription License' : 'Register Subscription'}
            </h1>
            <p style={{ fontSize: '0.7rem', color: '#64748b', margin: '1px 0 0' }}>
              Assign subscription licenses, pricing terms, validity periods, and child add-ons
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {isEdit && handleDelete && (
            <Button
              variant="danger"
              onClick={handleDelete}
              style={{ padding: '0.35rem 0.8rem', fontSize: '0.78rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px' }}
            >
              <Trash2 size={14} />
              Delete
            </Button>
          )}
          {!isEdit && handleClearForm && (
            <Button
              variant="danger"
              onClick={handleClearForm}
              style={{ padding: '0.35rem 0.8rem', fontSize: '0.78rem', fontWeight: 700 }}
            >
              Clear
            </Button>
          )}
          <Button
            variant="secondary"
            onClick={handleCancel}
            style={{ padding: '0.35rem 0.8rem', fontSize: '0.78rem', fontWeight: 700 }}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSave}
            disabled={loading}
            style={{ padding: '0.35rem 1rem', fontSize: '0.78rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px' }}
          >
            <Save size={14} />
            {loading ? 'Saving...' : 'Save (Ctrl+S)'}
          </Button>
        </div>
      </div>

      {/* Draft Recovery Banner */}
      {!isEdit && hasDraft && (
        <div style={{ marginBottom: '0.75rem' }}>
          <DraftBanner
            draftTime={draftTime}
            onRestore={handleRestoreDraft}
            onDiscard={handleDismissDraft}
          />
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>

        {/* ═══════════════════════════════════════════════════════════════════
            SECTION 1: Customer & Subscription License Identity (unified card)
            ═══════════════════════════════════════════════════════════════════ */}
        <div style={{
          backgroundColor: '#ffffff',
          borderRadius: '10px',
          padding: '0.9rem 1rem',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem'
        }}>
          {/* Card Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', paddingBottom: '0.4rem', borderBottom: '1px solid #f1f5f9' }}>
            <Key size={13} style={{ color: '#2563eb' }} />
            <h3 style={{ fontSize: '0.72rem', fontWeight: 800, color: '#0f172a', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Customer & Subscription License Identity
            </h3>
          </div>

          {/* Edit Mode: Renewal Callout with Resource Health Table */}
          {isEdit && (
            <SubscriptionFormRenewalBox
              variant="desktop"
              resources={resources}
              quantity={quantity}
              onOpenRenewModal={() => setIsRenewModalOpen(true)}
            />
          )}

          {/* ROW 1: Customer | Subscription Plan | License Key | Status */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 1.25fr 1fr 0.8fr', gap: '0.75rem', alignItems: 'flex-start' }}>
            {/* Customer */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                <label style={labelStyle}>
                  Customer <span style={{ color: '#ef4444' }}>*</span>
                </label>
              </div>
              <OrganisationSelect
                value={customerId}
                onChange={(val) => {
                  const selected = Array.isArray(val) ? val[0] : val;
                  setCustomerId(selected);
                }}
                selectedOrganisation={selectedCustomer as any}
                placeholder="Search Customer (e.g. RWA, ABC)..."
                variant="form"
                showProfileLink={true}
                style={{ minHeight: '34px', fontSize: '0.82rem' }}
              />
            </div>

            {/* Subscription Plan */}
            <div>
              <label style={labelStyle}>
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
                style={{ height: '34px', fontSize: '0.82rem' }}
              />
            </div>

            {/* License Key */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                <label style={labelStyle}>
                  License Key <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <button
                  type="button"
                  onClick={handleGenerateLicenseKey}
                  style={{ background: 'none', border: 'none', color: '#2563eb', fontSize: '0.65rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '2px', padding: 0 }}
                  title="Auto generate"
                >
                  <Sparkles size={10} /> Generate
                </button>
              </div>
              <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                <input
                  type="text"
                  value={licenseNumber}
                  onChange={e => setLicenseNumber(e.target.value.toUpperCase())}
                  placeholder="LIC-XXXX-YYYY"
                  style={{
                    ...inputStyle,
                    flex: 1,
                    fontFamily: 'monospace',
                    fontWeight: 700,
                    fontSize: '0.78rem'
                  }}
                />
                <button
                  type="button"
                  onClick={handleGenerateLicenseKey}
                  style={{
                    height: '34px',
                    padding: '0 0.5rem',
                    background: '#f1f5f9',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#2563eb'
                  }}
                  title="Auto generate key"
                >
                  <RefreshCw size={12} />
                </button>
              </div>
            </div>

            {/* Status */}
            <div>
              <label style={labelStyle}>Status</label>
              <Select
                options={statusOptions}
                value={status}
                onChange={(val) => setStatus(Array.isArray(val) ? val[0] : val)}
                style={{ height: '34px', fontSize: '0.82rem' }}
              />
            </div>
          </div>

          <SubscriptionFormBillingRowDesktop
            startDate={startDate}
            setStartDate={setStartDate}
            endDate={endDate}
            setEndDate={setEndDate}
            handleSetDuration={handleSetDuration}
            quantity={quantity}
            setQuantity={setQuantity}
            unitPrice={unitPrice}
            setUnitPrice={setUnitPrice}
            renewalPrice={renewalPrice}
            setRenewalPrice={setRenewalPrice}
            cgstRate={cgstRate}
            setCgstRate={setCgstRate}
            sgstRate={sgstRate}
            setSgstRate={setSgstRate}
            igstRate={igstRate}
            setIgstRate={setIgstRate}
          />

          {/* Plan Edition Selector — Resource steppers + Pricing */}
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

          <SubscriptionFormAdvancedSection
            variant="desktop"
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
            variant="desktop"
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
    </div>
  );
};
