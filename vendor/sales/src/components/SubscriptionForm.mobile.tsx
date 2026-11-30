import React, { useState } from 'react';
import { Button, Select, Input, SelectOption, DraftBanner } from '@geeksman/core-ui';
import { OrganisationSelect } from '@geeksman/contacts';
import { ArrowLeft, Save, Building2, ExternalLink, RefreshCw, Key, Calendar, Plus, Trash2, Layers, Sparkles, Tag, ShieldCheck, ChevronDown, ChevronRight, Users, Building } from 'lucide-react';
import { SubscriptionFormProps } from './SubscriptionForm';
import { PlanEditionSelector } from './PlanEditionSelector';
import { RenewSubscriptionModal } from './RenewSubscriptionModal';
import { SubscriptionWizardMobile } from './SubscriptionWizard.mobile';
import { formatSubscriptionPlanOption } from '../utils/subscriptionPlan';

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

  const statusOptions: SelectOption[] = [
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Pending Activation', value: 'PENDING' },
    { label: 'Expired', value: 'EXPIRED' },
    { label: 'Suspended', value: 'SUSPENDED' }
  ];

  const brandOptions: SelectOption[] = [
    { label: 'MargERP', value: 'MargERP' },
    { label: 'Busy', value: 'Busy' },
    { label: 'Tally', value: 'Tally' },
    { label: 'Custom / In-house', value: 'Custom' }
  ];

  // Async customer search config
  const asyncCustomerConfig = {
    url: '/contacts/organisations',
    searchParam: 'search',
    debounceMs: 300,
    transform: (res: any) => {
      const list = res?.data || res || [];
      setOrganisations(prev => {
        const next = [...prev];
        list.forEach((o: any) => {
          if (!next.some(x => String(x.id) === String(o.id))) next.push(o);
        });
        return next;
      });
      return list.map((o: any) => ({
        value: String(o.id),
        label: o.name,
        meta: o
      }));
    }
  };

  // Async staff contacts search config (for Sales Person select)
  const asyncSalesPersonConfig = {
    url: '/contacts/contacts',
    searchParam: 'search',
    params: { role: 'EMPLOYEE' },
    debounceMs: 300,
    transform: (res: any) => {
      const list = res?.data || res || [];
      return list.map((c: any) => ({
        value: String(c.id),
        label: c.display_name || `${c.first_name || ''} ${c.last_name || ''}`.trim() || c.name || `Staff #${c.id}`,
        meta: c
      }));
    }
  };

  // Async competitor organisations search config
  const asyncCompetitorConfig = {
    url: '/contacts/organisations',
    searchParam: 'search',
    debounceMs: 300,
    transform: (res: any) => {
      const list = res?.data || res || [];
      return list.map((o: any) => ({
        value: String(o.id),
        label: o.name || o.display_name || `Org #${o.id}`,
        meta: o
      }));
    }
  };

  // Async query explicitly targeting subscription products
  const asyncSubscriptionProductConfig = {
    url: '/catalogue/products',
    searchParam: 'search',
    params: { product_type: 'subscription' },
    debounceMs: 300,
    transform: (res: any) => {
      const list = res?.data || res || [];
      const variantList: SelectOption[] = [];
      list.forEach((p: any) => {
        const variantsToUse = p.variants || p.Variants || [];
        if (variantsToUse.length > 0) {
          variantsToUse.forEach((v: any) => {
            const { displayName, displayLabel, editionName } = formatSubscriptionPlanOption(p, v);
            variantList.push({
              value: String(v.id),
              label: displayLabel,
              meta: {
                ...v,
                id: String(v.id),
                name: displayName,
                label: displayLabel,
                edition: editionName,
                productId: String(p.id),
                product_id: p.id,
                product_name: p.name,
                product_type: 'subscription',
                price: v.retail_price || v.selling_price || p.retail_price || 0,
                subscription_rule: v.subscription_rule || v.SubscriptionRule || p.subscription_rule || p.SubscriptionRule
              }
            });
          });
        } else {
          const { displayName, displayLabel, editionName } = formatSubscriptionPlanOption(p);
          variantList.push({
            value: String(p.id),
            label: displayLabel,
            meta: {
              id: String(p.id),
              productId: String(p.id),
              product_id: p.id,
              name: displayName,
              label: displayLabel,
              edition: editionName,
              product_name: p.name,
              product_type: 'subscription',
              price: p.retail_price || p.selling_price || 0,
              subscription_rule: p.subscription_rule || p.SubscriptionRule
            }
          });
        }
      });

      setVariants(prev => {
        const next = [...prev];
        variantList.forEach((item: any) => {
          if (!next.some(x => String(x.id) === String(item.value))) {
            next.push({ id: item.value, ...item.meta, label: item.label });
          }
        });
        return next;
      });

      return variantList;
    }
  };

  // Async query targeting add-on offerings
  const asyncAddonProductConfig = {
    url: '/catalogue/products',
    searchParam: 'search',
    params: { product_type: 'addon' },
    debounceMs: 300,
    transform: (res: any) => {
      const list = res?.data || res || [];
      const variantList: SelectOption[] = [];
      list.forEach((p: any) => {
        const variantsToUse = p.variants || p.Variants || [];
        if (variantsToUse.length > 0) {
          variantsToUse.forEach((v: any) => {
            const { displayName, displayLabel, editionName } = formatSubscriptionPlanOption(p, v);
            variantList.push({
              value: String(v.id),
              label: displayLabel,
              meta: {
                ...v,
                id: String(v.id),
                name: displayName,
                label: displayLabel,
                edition: editionName,
                productId: String(p.id),
                product_id: p.id,
                product_name: p.name,
                product_type: 'addon',
                price: v.retail_price || v.selling_price || p.retail_price || 0
              }
            });
          });
        } else {
          const { displayName, displayLabel, editionName } = formatSubscriptionPlanOption(p);
          variantList.push({
            value: String(p.id),
            label: displayLabel,
            meta: {
              id: String(p.id),
              productId: String(p.id),
              product_id: p.id,
              name: displayName,
              label: displayLabel,
              edition: editionName,
              product_name: p.name,
              product_type: 'addon',
              price: p.retail_price || p.selling_price || 0
            }
          });
        }
      });

      setVariants(prev => {
        const next = [...prev];
        variantList.forEach((item: any) => {
          if (!next.some(x => String(x.id) === String(item.value))) {
            next.push({ id: item.value, ...item.meta, label: item.label });
          }
        });
        return next;
      });

      return variantList;
    }
  };

  // Mobile Skeleton View during hydration
  if (isEdit && loading) {
    return (
      <div style={{ padding: '1rem', backgroundColor: '#f8fafc', minHeight: '100vh', boxSizing: 'border-box' }}>
        <div style={{ height: '36px', backgroundColor: '#e2e8f0', borderRadius: '8px', marginBottom: '1rem', animation: 'mobileSubSkeletonPulse 1.4s infinite ease-in-out' }} />
        {[1, 2, 3].map(cardIdx => (
          <div key={cardIdx} style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '1rem',
            marginBottom: '1rem'
          }}>
            <div style={{ width: '140px', height: '16px', borderRadius: '4px', backgroundColor: '#e2e8f0', marginBottom: '1rem', animation: 'mobileSubSkeletonPulse 1.4s infinite ease-in-out' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ width: '100%', height: '40px', borderRadius: '8px', backgroundColor: '#e2e8f0', animation: 'mobileSubSkeletonPulse 1.4s infinite ease-in-out' }} />
              <div style={{ width: '100%', height: '40px', borderRadius: '8px', backgroundColor: '#e2e8f0', animation: 'mobileSubSkeletonPulse 1.4s infinite ease-in-out' }} />
            </div>
          </div>
        ))}
        <style>{`
          @keyframes mobileSubSkeletonPulse {
            0% { opacity: 0.6; }
            50% { opacity: 0.25; }
            100% { opacity: 0.6; }
          }
        `}</style>
      </div>
    );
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
            <div style={{
              backgroundColor: '#eff6ff',
              border: '1.5px solid #bfdbfe',
              borderRadius: '10px',
              padding: '0.75rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#1e293b' }}>Quota & Renewal Management</div>
                <Button
                  variant="primary"
                  onClick={() => setIsRenewModalOpen(true)}
                  style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 800, padding: '0.3rem 0.65rem', fontSize: '0.72rem' }}
                >
                  <RefreshCw size={12} /> Renew
                </Button>
              </div>

              {resources.length > 0 ? (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.7rem' }}>
                    <thead>
                      <tr style={{ backgroundColor: 'rgba(255,255,255,0.6)', borderBottom: '1px solid #bfdbfe', textAlign: 'left' }}>
                        <th style={{ padding: '0.25rem 0.4rem', fontWeight: 700, color: '#475569' }}>Resource</th>
                        <th style={{ padding: '0.25rem 0.4rem', fontWeight: 700, color: '#475569', textAlign: 'center' }}>Incl.</th>
                        <th style={{ padding: '0.25rem 0.4rem', fontWeight: 700, color: '#475569', textAlign: 'center' }}>Hdroom</th>
                        <th style={{ padding: '0.25rem 0.4rem', fontWeight: 700, color: '#475569', textAlign: 'center' }}>Active</th>
                        <th style={{ padding: '0.25rem 0.4rem', fontWeight: 700, color: '#059669', textAlign: 'center' }}>Reactivate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {resources.map(r => {
                        const isUser = r.resource_type?.toUpperCase() === 'USER';
                        const Icon = isUser ? Users : Building;
                        const canReactivate = Math.max(0, (r.included_quantity + r.purchased_headroom) - r.active_quantity);
                        return (
                          <tr key={r.resource_type} style={{ borderBottom: '1px solid rgba(191,219,254,0.4)' }}>
                            <td style={{ padding: '0.25rem 0.4rem' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <Icon size={11} style={{ color: isUser ? '#2563eb' : '#059669' }} />
                                <span style={{ fontWeight: 700, color: '#1e293b' }}>{r.display_name}</span>
                              </div>
                            </td>
                            <td style={{ padding: '0.25rem 0.4rem', textAlign: 'center', color: '#334155' }}>{r.included_quantity}</td>
                            <td style={{ padding: '0.25rem 0.4rem', textAlign: 'center', color: '#334155' }}>{r.purchased_headroom}</td>
                            <td style={{ padding: '0.25rem 0.4rem', textAlign: 'center' }}>
                              <span style={{ fontWeight: 800, color: '#1e293b', backgroundColor: '#dbeafe', padding: '1px 6px', borderRadius: '3px' }}>{r.active_quantity}</span>
                            </td>
                            <td style={{ padding: '0.25rem 0.4rem', textAlign: 'center' }}>
                              {canReactivate > 0 ? (
                                <span style={{ fontWeight: 700, color: '#059669', backgroundColor: '#dcfce7', padding: '1px 6px', borderRadius: '3px' }}>{canReactivate}</span>
                              ) : <span style={{ color: '#94a3b8' }}>—</span>}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Active Seats: {quantity} License(s)</div>
              )}
            </div>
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
              async={asyncSubscriptionProductConfig}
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


        {/* Billing (inline in main card — compact row) */}
        <div style={{ backgroundColor: '#ffffff', borderRadius: '10px', padding: '0.85rem', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Tag size={12} style={{ color: '#2563eb' }} />
            <h3 style={{ fontSize: '0.7rem', fontWeight: 800, color: '#0f172a', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Billing & Invoice Terms</h3>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#334155', marginBottom: '0.2rem' }}>Quantity</label>
              <input type="number" min={1} value={quantity} onChange={e => setQuantity(Math.max(1, Number(e.target.value)))} placeholder="1"
                style={{ width: '100%', height: '34px', padding: '0.3rem 0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.82rem', fontWeight: 700, boxSizing: 'border-box', backgroundColor: '#fff' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#334155', marginBottom: '0.2rem' }}>Purchase (₹)</label>
              <input type="number" min={0} value={unitPrice} onChange={e => setUnitPrice(Number(e.target.value))} placeholder="0.00"
                style={{ width: '100%', height: '34px', padding: '0.3rem 0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.82rem', fontWeight: 700, boxSizing: 'border-box', backgroundColor: '#fff' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#334155', marginBottom: '0.2rem' }}>Renewal (₹)</label>
              <input type="number" min={0} value={renewalPrice || 0} onChange={e => setRenewalPrice(Number(e.target.value))} placeholder="0.00"
                style={{ width: '100%', height: '34px', padding: '0.3rem 0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.82rem', fontWeight: 700, boxSizing: 'border-box', backgroundColor: '#fff' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#334155', marginBottom: '0.2rem' }}>IGST (%)</label>
              <input type="number" min={0} max={28} value={igstRate} onChange={e => setIgstRate(Number(e.target.value))}
                style={{ width: '100%', height: '34px', padding: '0.3rem 0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.82rem', boxSizing: 'border-box', backgroundColor: '#fff' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#64748b', marginBottom: '0.2rem' }}>CGST (%)</label>
              <input type="number" min={0} max={28} value={cgstRate} onChange={e => setCgstRate(Number(e.target.value))}
                style={{ width: '100%', height: '34px', padding: '0.3rem 0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.82rem', boxSizing: 'border-box', backgroundColor: '#fff' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#64748b', marginBottom: '0.2rem' }}>SGST (%)</label>
              <input type="number" min={0} max={28} value={sgstRate} onChange={e => setSgstRate(Number(e.target.value))}
                style={{ width: '100%', height: '34px', padding: '0.3rem 0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.82rem', boxSizing: 'border-box', backgroundColor: '#fff' }} />
            </div>
          </div>
        </div>

        {/* Advanced Details (collapsible) */}
        <div style={{ backgroundColor: '#ffffff', borderRadius: '10px', padding: '0.85rem', border: '1px solid #e2e8f0' }}>
          <button
            type="button"
            onClick={() => setAdvancedOpen(prev => !prev)}
            style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700, color: '#475569', padding: 0, width: '100%' }}
          >
            {advancedOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            Advanced Details
            {!advancedOpen && (brand || group || competitor || serviceProvider || subscriptionName || remarks) && (
              <span style={{ fontSize: '0.62rem', backgroundColor: '#dbeafe', color: '#1d4ed8', padding: '1px 5px', borderRadius: '3px', fontWeight: 700, marginLeft: '4px' }}>Filled</span>
            )}
          </button>

          {advancedOpen && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '0.75rem' }}>
              <Input
                label="Subscription Name / Label"
                value={subscriptionName}
                onChange={(e: any) => setSubscriptionName(e.target.value)}
                placeholder="e.g. Silver Tier"
              />
              <div>
                <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: '#334155', marginBottom: '0.25rem' }}>Brand / Agency</label>
                <Select options={brandOptions} value={brand} onChange={(val) => setBrand(Array.isArray(val) ? val[0] : val)} />
              </div>
              <Input label="Group" value={group} onChange={(e: any) => setGroup(e.target.value)} placeholder="e.g. Accounts" />
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                  <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#334155' }}>Sales Person</label>
                  {props.onRefreshSalesPerson && (
                    <button
                      type="button"
                      onClick={props.onRefreshSalesPerson}
                      disabled={props.loadingSalesPerson}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '0.68rem', color: '#2563eb', background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      <RefreshCw size={10} style={{ animation: props.loadingSalesPerson ? 'spin 1s linear infinite' : 'none' }} />
                      Refresh
                    </button>
                  )}
                </div>
                <Select
                  options={salesPersonOptions}
                  async={asyncSalesPersonConfig}
                  value={salesPersonId}
                  onChange={(val) => setSalesPersonId(Array.isArray(val) ? String(val[0] || '') : String(val || ''))}
                  placeholder="Search sales person..."
                  clearable
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: '#334155', marginBottom: '0.25rem' }}>Competitor</label>
                <OrganisationSelect
                  value={competitorId}
                  onChange={(val, org) => {
                    const idStr = Array.isArray(val) ? String(val[0] || '') : String(val || '');
                    setCompetitorId(idStr);
                    if (org && !Array.isArray(org)) {
                      setCompetitor(org.name || '');
                    } else if (!idStr) {
                      setCompetitor('');
                    }
                  }}
                  baseFilter={{ organisationType: 'COMPETITOR' }}
                  placeholder="Search competitor organisation..."
                  variant="form"
                  clearable
                />
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                  <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#334155' }}>Assigned HR Team</label>
                  {props.onRefreshTeams && (
                    <button
                      type="button"
                      onClick={props.onRefreshTeams}
                      disabled={props.loadingTeams}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '0.68rem', color: '#2563eb', background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      <RefreshCw size={10} style={{ animation: props.loadingTeams ? 'spin 1s linear infinite' : 'none' }} />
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                  <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#334155' }}>Assigned Staff</label>
                  {props.onRefreshStaff && (
                    <button
                      type="button"
                      onClick={props.onRefreshStaff}
                      disabled={props.loadingStaff}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '0.68rem', color: '#2563eb', background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      <RefreshCw size={10} style={{ animation: props.loadingStaff ? 'spin 1s linear infinite' : 'none' }} />
                      Refresh
                    </button>
                  )}
                </div>
                <Select
                  options={(staffList || []).map((s: any) => ({
                    label: `${s.display_name || `${s.first_name || ''} ${s.last_name || ''}`.trim() || s.name || `Staff #${s.id}`}${s.team_name ? ` (${s.team_name})` : ''}`,
                    value: String(s.id || s.contact_id)
                  }))}
                  value={assignedStaffId}
                  onChange={(val) => setAssignedStaffId(Array.isArray(val) ? String(val[0] || '') : String(val || ''))}
                  placeholder="Select Staff..."
                />
              </div>
              <Input label="Service Provider" value={serviceProvider} onChange={(e: any) => setServiceProvider(e.target.value)} placeholder="Partner Org" />
              <Input label="Provisioning Notes" value={remarks} onChange={(e: any) => setRemarks(e.target.value)} placeholder="Contract refs, SLA notes..." />
            </div>
          )}
        </div>

        {/* Card 4: Add-ons */}
        {!isEdit && (
          <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '1rem', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Layers size={15} style={{ color: '#2563eb' }} />
                <h3 style={{ fontSize: '0.82rem', fontWeight: 800, color: '#0f172a', margin: 0, textTransform: 'uppercase' }}>
                  Child Add-ons
                </h3>
              </div>
              <Button onClick={handleAddAddon} variant="primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}>
                + Add
              </Button>
            </div>

            {addons.length === 0 ? (
              <div style={{ padding: '1.25rem', textAlign: 'center', color: '#64748b', backgroundColor: '#f8fafc', borderRadius: '8px', fontSize: '0.75rem' }}>
                No Add-on packages attached. Click &quot;+ Add&quot; above to attach child offerings.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {addons.map((addon, idx) => (
                  <div key={addon.id} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '0.75rem', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#334155' }}>Add-on #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveAddon(idx)}
                        style={{ background: '#fee2e2', border: 'none', borderRadius: '4px', padding: '0.25rem 0.4rem', color: '#ef4444', cursor: 'pointer' }}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>

                    <Select
                      options={addonProductOptions}
                      async={asyncAddonProductConfig}
                      value={addon.product_variant_id}
                      onChange={(val) => handleUpdateAddon(idx, 'product_variant_id', Array.isArray(val) ? val[0] : val)}
                      placeholder="Select Add-on Offering..."
                    />

                    <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                      <input
                        type="text"
                        value={addon.license_number}
                        onChange={e => handleUpdateAddon(idx, 'license_number', e.target.value.toUpperCase())}
                        placeholder="Enter License Key"
                        style={{ flex: 1, height: '34px', padding: '0.35rem 0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.8rem', fontFamily: 'monospace', fontWeight: 700 }}
                      />
                      <button
                        type="button"
                        onClick={() => handleGenerateAddonLicenseKey(idx)}
                        style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '0.35rem 0.5rem', color: '#2563eb' }}
                        title="Auto generate key"
                      >
                        <Sparkles size={12} />
                      </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                      <Input
                        label="Seats"
                        type="number"
                        value={String(addon.quantity)}
                        onChange={(e: any) => handleUpdateAddon(idx, 'quantity', Math.max(1, Number(e.target.value)))}
                      />
                      <Input
                        label="Expiry Date"
                        type="date"
                        value={addon.end_date}
                        onChange={(e: any) => handleUpdateAddon(idx, 'end_date', e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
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
      <div style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#ffffff',
        borderTop: '1px solid #e2e8f0',
        padding: '0.75rem 1rem',
        display: 'flex',
        gap: '0.5rem',
        zIndex: 100
      }}>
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
