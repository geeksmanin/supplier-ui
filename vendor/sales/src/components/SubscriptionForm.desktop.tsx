import React, { useState, useMemo } from 'react';
import { ArrowLeft, Save, Building2, ExternalLink, RefreshCw, Key, Calendar, Plus, Trash2, Layers, Sparkles, Tag, ShieldCheck, ChevronDown, ChevronRight, Users, Building } from 'lucide-react';
import { Button, Select, SelectOption, DraftBanner } from '@geeksman/core-ui';
import { OrganisationSelect } from '@geeksman/contacts';
import { SubscriptionFormProps } from './SubscriptionForm';
import { PlanEditionSelector } from './PlanEditionSelector';
import { RenewSubscriptionModal } from './RenewSubscriptionModal';
import { SubscriptionWizardDesktop } from './SubscriptionWizard.desktop';
import { formatSubscriptionPlanOption } from '../utils/subscriptionPlan';

export const SubscriptionFormDesktop: React.FC<SubscriptionFormProps> = (props) => {
  if (!props.isEdit) {
    return <SubscriptionWizardDesktop {...props} />;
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

  const selectedCustomer = organisations.find(o => String(o.id) === String(customerId));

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

  // Shared compact input style
  const inputStyle: React.CSSProperties = {
    width: '100%',
    height: '34px',
    padding: '0.35rem 0.6rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '0.82rem',
    outline: 'none',
    boxSizing: 'border-box',
    backgroundColor: '#ffffff'
  };

  const disabledInputStyle: React.CSSProperties = {
    ...inputStyle,
    backgroundColor: '#f8fafc',
    color: '#64748b'
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.72rem',
    fontWeight: 700,
    color: '#334155',
    marginBottom: '0.25rem'
  };

  // Loading Skeleton View during hydration
  if (isEdit && loading) {
    return (
      <div style={{ padding: '1rem 1.5rem', width: '100%', boxSizing: 'border-box', backgroundColor: '#f8fafc', minHeight: '100vh', fontFamily: '"Outfit", "Inter", sans-serif' }}>
        <div style={{ height: '38px', backgroundColor: '#e2e8f0', borderRadius: '7px', marginBottom: '1rem', animation: 'subSkeletonPulse 1.4s infinite ease-in-out' }} />
        {[1, 2].map(cardIdx => (
          <div key={cardIdx} style={{
            backgroundColor: '#ffffff',
            borderRadius: '10px',
            border: '1px solid #e2e8f0',
            padding: '1rem',
            marginBottom: '0.85rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
          }}>
            <div style={{ width: '160px', height: '16px', borderRadius: '4px', backgroundColor: '#e2e8f0', marginBottom: '1rem', animation: 'subSkeletonPulse 1.4s infinite ease-in-out' }} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
              {[1, 2, 3].map(itemIdx => (
                <div key={itemIdx}>
                  <div style={{ width: '70px', height: '11px', borderRadius: '3px', backgroundColor: '#f1f5f9', marginBottom: '6px', animation: 'subSkeletonPulse 1.4s infinite ease-in-out' }} />
                  <div style={{ width: '100%', height: '34px', borderRadius: '6px', backgroundColor: '#e2e8f0', animation: 'subSkeletonPulse 1.4s infinite ease-in-out' }} />
                </div>
              ))}
            </div>
          </div>
        ))}
        <style>{`
          @keyframes subSkeletonPulse {
            0% { opacity: 0.6; }
            50% { opacity: 0.25; }
            100% { opacity: 0.6; }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div style={{ padding: '1rem 1.5rem', width: '100%', boxSizing: 'border-box', backgroundColor: '#f8fafc', minHeight: '100vh', fontFamily: '"Outfit", "Inter", sans-serif' }}>

      {/* Sticky Top Action Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '0.85rem',
        paddingBottom: '0.65rem',
        borderBottom: '1px solid #e2e8f0',
        position: 'sticky',
        top: 0,
        backgroundColor: '#f8fafc',
        zIndex: 20
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            type="button"
            onClick={handleCancel}
            style={{
              background: '#ffffff',
              border: '1px solid #cbd5e1',
              borderRadius: '7px',
              padding: '0.4rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              color: '#475569',
              transition: 'background-color 0.15s'
            }}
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
            <div style={{
              backgroundColor: '#eff6ff',
              border: '1.5px solid #bfdbfe',
              borderRadius: '9px',
              padding: '0.75rem 1rem',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: 'rgba(37, 99, 235, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb' }}>
                    <RefreshCw size={16} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#1e293b' }}>Subscription Capacity & Renewal Management</div>
                    <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '1px' }}>Seats within purchased headroom can be re-activated at renewal rate</div>
                  </div>
                </div>
                <Button
                  variant="primary"
                  onClick={() => setIsRenewModalOpen(true)}
                  style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 800, padding: '0.35rem 0.85rem', fontSize: '0.78rem' }}
                >
                  <RefreshCw size={13} /> Renew / Adjust Quota
                </Button>
              </div>

              {resources.length > 0 ? (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem' }}>
                    <thead>
                      <tr style={{ backgroundColor: 'rgba(255,255,255,0.7)', borderBottom: '1px solid #bfdbfe', textAlign: 'left' }}>
                        <th style={{ padding: '0.35rem 0.6rem', fontWeight: 700, color: '#475569' }}>Resource</th>
                        <th style={{ padding: '0.35rem 0.6rem', fontWeight: 700, color: '#475569', textAlign: 'center' }}>Included</th>
                        <th style={{ padding: '0.35rem 0.6rem', fontWeight: 700, color: '#475569', textAlign: 'center' }}>Headroom</th>
                        <th style={{ padding: '0.35rem 0.6rem', fontWeight: 700, color: '#475569', textAlign: 'center' }}>Active Now</th>
                        <th style={{ padding: '0.35rem 0.6rem', fontWeight: 700, color: '#059669', textAlign: 'center' }}>Available to Re-activate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {resources.map(r => {
                        const isUser = r.resource_type?.toUpperCase() === 'USER';
                        const Icon = isUser ? Users : Building;
                        const totalEntitlement = r.included_quantity + r.purchased_headroom;
                        const canReactivate = Math.max(0, totalEntitlement - r.active_quantity);
                        return (
                          <tr key={r.resource_type} style={{ borderBottom: '1px solid rgba(191,219,254,0.5)' }}>
                            <td style={{ padding: '0.35rem 0.6rem' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                <Icon size={12} style={{ color: isUser ? '#2563eb' : '#059669' }} />
                                <span style={{ fontWeight: 700, color: '#1e293b' }}>{r.display_name}</span>
                                {(r.addon_renewal_rate > 0 || r.addon_purchase_rate > 0) && (
                                  <span style={{ fontSize: '0.65rem', color: '#1d4ed8', backgroundColor: '#eff6ff', padding: '1px 5px', borderRadius: '4px', border: '1px solid #bfdbfe' }}>
                                    Ren: ₹{r.addon_renewal_rate} | Pur: ₹{r.addon_purchase_rate}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td style={{ padding: '0.35rem 0.6rem', textAlign: 'center', color: '#334155', fontWeight: 600 }}>{r.included_quantity}</td>
                            <td style={{ padding: '0.35rem 0.6rem', textAlign: 'center', color: '#334155', fontWeight: 600 }}>{r.purchased_headroom}</td>
                            <td style={{ padding: '0.35rem 0.6rem', textAlign: 'center' }}>
                              <span style={{ fontWeight: 800, color: '#1e293b', backgroundColor: '#dbeafe', padding: '1px 8px', borderRadius: '4px' }}>
                                {r.active_quantity}
                              </span>
                            </td>
                            <td style={{ padding: '0.35rem 0.6rem', textAlign: 'center' }}>
                              {canReactivate > 0 ? (
                                <span style={{ fontWeight: 700, color: '#059669', backgroundColor: '#dcfce7', padding: '1px 8px', borderRadius: '4px' }}>
                                  {canReactivate} (renewal rate)
                                </span>
                              ) : (
                                <span style={{ color: '#94a3b8', fontSize: '0.68rem' }}>—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  Active Seats: {quantity} License(s)
                </div>
              )}
            </div>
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

          {/* ROW 2: Start Date | Expiry Date + presets | Quantity | Unit Price | Renewal Price | GST Rates */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr 0.65fr 0.8fr 0.8fr 1.1fr', gap: '0.75rem', alignItems: 'flex-start' }}>
            {/* Start Date */}
            <div>
              <label style={labelStyle}>
                <Calendar size={11} style={{ display: 'inline', marginRight: '3px', verticalAlign: 'middle' }} />
                Activation Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                style={inputStyle}
              />
            </div>

            {/* Expiry Date + quick presets */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                <label style={labelStyle}>
                  <Calendar size={11} style={{ display: 'inline', marginRight: '3px', verticalAlign: 'middle' }} />
                  Expiration Date
                </label>
                <div style={{ display: 'flex', gap: '3px' }}>
                  {[
                    { label: '+1M', months: 1 },
                    { label: '+3M', months: 3 },
                    { label: '+6M', months: 6 },
                    { label: '+1Y', months: 12 },
                    { label: '+2Y', months: 24 },
                    { label: '+3Y', months: 36 }
                  ].map(p => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => handleSetDuration(p.months)}
                      style={{
                        backgroundColor: '#f1f5f9',
                        border: '1px solid #cbd5e1',
                        borderRadius: '3px',
                        padding: '1px 4px',
                        fontSize: '0.62rem',
                        fontWeight: 700,
                        color: '#334155',
                        cursor: 'pointer'
                      }}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                style={inputStyle}
              />
            </div>

            {/* Quantity */}
            <div>
              <label style={labelStyle}>Quantity</label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={e => setQuantity(Math.max(1, Number(e.target.value)))}
                placeholder="1"
                style={{
                  ...inputStyle,
                  fontWeight: 700
                }}
              />
            </div>

            {/* Unit Price */}
            <div>
              <label style={labelStyle}>
                <Tag size={11} style={{ display: 'inline', marginRight: '3px', verticalAlign: 'middle' }} />
                Unit Price (₹)
              </label>
              <input
                type="number"
                min={0}
                value={unitPrice}
                onChange={e => setUnitPrice(Number(e.target.value))}
                placeholder="0.00"
                style={{
                  ...inputStyle,
                  fontWeight: 700
                }}
              />
            </div>

            {/* Renewal Price */}
            <div>
              <label style={labelStyle}>
                <RefreshCw size={11} style={{ display: 'inline', marginRight: '3px', verticalAlign: 'middle' }} />
                Renewal Price (₹)
              </label>
              <input
                type="number"
                min={0}
                value={renewalPrice || 0}
                onChange={e => setRenewalPrice(Number(e.target.value))}
                placeholder="0.00"
                style={{
                  ...inputStyle,
                  fontWeight: 700
                }}
              />
            </div>

            {/* GST Rates (%) */}
            <div>
              <label style={{ ...labelStyle, color: '#64748b' }}>GST Rates (%)</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '4px' }}>
                {[
                  { label: 'CGST', value: cgstRate, set: setCgstRate },
                  { label: 'SGST', value: sgstRate, set: setSgstRate },
                  { label: 'IGST', value: igstRate, set: setIgstRate },
                ].map(({ label, value, set }) => (
                  <div key={label}>
                    <input
                      type="number"
                      min={0}
                      max={28}
                      value={value}
                      onChange={e => set(Number(e.target.value))}
                      placeholder={label}
                      title={label}
                      style={{
                        ...inputStyle,
                        height: '34px',
                        padding: '0.25rem 0.2rem',
                        fontSize: '0.78rem',
                        textAlign: 'center'
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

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

          {/* ▸ Advanced Details (collapsible) */}
          <div style={{ borderTop: '1px dashed #e2e8f0', paddingTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setAdvancedOpen(prev => !prev)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.75rem',
                fontWeight: 700,
                color: '#475569',
                padding: '0.15rem 0',
                transition: 'color 0.15s'
              }}
              onMouseEnter={e => e.currentTarget.style.color = '#2563eb'}
              onMouseLeave={e => e.currentTarget.style.color = '#475569'}
            >
              {advancedOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              Advanced Details
              {!advancedOpen && (brand || group || competitor || serviceProvider || assignedTeam || subscriptionName || remarks) && (
                <span style={{ fontSize: '0.62rem', backgroundColor: '#dbeafe', color: '#1d4ed8', padding: '1px 5px', borderRadius: '3px', fontWeight: 700 }}>
                  Filled
                </span>
              )}
            </button>

            {advancedOpen && (
              <div style={{ marginTop: '0.65rem', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
                {/* Subscription Name */}
                <div>
                  <label style={labelStyle}>Subscription Name / Label</label>
                  <input
                    type="text"
                    value={subscriptionName}
                    onChange={e => setSubscriptionName(e.target.value)}
                    placeholder="e.g. Enterprise Tier 2026"
                    style={inputStyle}
                  />
                </div>

                {/* Brand */}
                <div>
                  <label style={labelStyle}>Brand / Agency</label>
                  <Select
                    options={brandOptions}
                    value={brand}
                    onChange={(val) => setBrand(Array.isArray(val) ? val[0] : val)}
                    style={{ height: '34px', fontSize: '0.82rem' }}
                  />
                </div>

                {/* Group */}
                <div>
                  <label style={labelStyle}>Group</label>
                  <input
                    type="text"
                    value={group}
                    onChange={e => setGroup(e.target.value)}
                    placeholder="e.g. Accounts & ERP"
                    style={inputStyle}
                  />
                </div>

                {/* Sales Person */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <label style={labelStyle}>Sales Person</label>
                    {props.onRefreshSalesPerson && (
                      <button
                        type="button"
                        onClick={props.onRefreshSalesPerson}
                        disabled={props.loadingSalesPerson}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '0.7rem', color: '#2563eb', background: 'none', border: 'none', cursor: 'pointer' }}
                        title="Refresh Sales Person list"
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
                    onChange={val => setSalesPersonId(Array.isArray(val) ? String(val[0] || '') : String(val || ''))}
                    placeholder="Search sales person..."
                    clearable
                  />
                </div>

                {/* Competitor */}
                <div>
                  <label style={labelStyle}>Competitor</label>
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

                {/* Service Provider */}
                <div>
                  <label style={labelStyle}>Service Provider Org</label>
                  <input
                    type="text"
                    value={serviceProvider}
                    onChange={e => setServiceProvider(e.target.value)}
                    placeholder="Partner / Provider Name"
                    style={inputStyle}
                  />
                </div>

                {/* Assigned HR Team */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <label style={labelStyle}>Assigned HR Team</label>
                    {props.onRefreshTeams && (
                      <button
                        type="button"
                        onClick={props.onRefreshTeams}
                        disabled={props.loadingTeams}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '0.7rem', color: '#2563eb', background: 'none', border: 'none', cursor: 'pointer' }}
                        title="Refresh HR Teams"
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
                    onChange={val => setAssignedTeamId(Array.isArray(val) ? String(val[0] || '') : String(val || ''))}
                    placeholder="Select HR Team..."
                  />
                </div>

                {/* Teammate */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <label style={labelStyle}>Teammate</label>
                    {props.onRefreshStaff && (
                      <button
                        type="button"
                        onClick={props.onRefreshStaff}
                        disabled={props.loadingStaff}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '0.7rem', color: '#2563eb', background: 'none', border: 'none', cursor: 'pointer' }}
                        title="Refresh Teammates list"
                      >
                        <RefreshCw size={10} style={{ animation: props.loadingStaff ? 'spin 1s linear infinite' : 'none' }} />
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
                    onChange={val => setAssignedStaffId(Array.isArray(val) ? String(val[0] || '') : String(val || ''))}
                    placeholder="Select Teammate..."
                  />
                </div>

                {/* Remarks spans full width */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={labelStyle}>Provisioning Notes</label>
                  <input
                    type="text"
                    value={remarks}
                    onChange={e => setRemarks(e.target.value)}
                    placeholder="Contract refs, SLA notes..."
                    style={inputStyle}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════
            SECTION 2: Child Add-on Offerings (create mode only)
            ═══════════════════════════════════════════════════════════════════ */}
        {!isEdit && (
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '10px',
            padding: '0.9rem 1rem',
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem', paddingBottom: '0.4rem', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Layers size={13} style={{ color: '#2563eb' }} />
                <div>
                  <h3 style={{ fontSize: '0.72rem', fontWeight: 800, color: '#0f172a', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Child Add-ons & Feature Sub-Licenses
                  </h3>
                  <p style={{ fontSize: '0.68rem', color: '#64748b', margin: '1px 0 0' }}>
                    Attach modular add-on offerings or extra capacity seats linked to this parent license
                  </p>
                </div>
              </div>
              <Button
                variant="primary"
                onClick={handleAddAddon}
                style={{ padding: '0.3rem 0.75rem', fontSize: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <Plus size={13} /> Add Add-on
              </Button>
            </div>

            {addons.length === 0 ? (
              <div style={{
                padding: '1.25rem 1rem',
                textAlign: 'center',
                backgroundColor: '#f8fafc',
                borderRadius: '7px',
                border: '1px dashed #cbd5e1'
              }}>
                <Layers size={20} style={{ color: '#94a3b8', margin: '0 auto 6px' }} />
                <p style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', margin: '0 0 2px' }}>No Add-on Licenses Attached</p>
                <p style={{ fontSize: '0.68rem', color: '#64748b', margin: 0 }}>
                  Need extra feature packs or seats? Click &quot;+ Add Add-on&quot; above.
                </p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0', textAlign: 'left', color: '#475569', fontWeight: 800, fontSize: '0.68rem' }}>
                      <th style={{ padding: '0.45rem 0.4rem', width: '28px' }}>#</th>
                      <th style={{ padding: '0.45rem 0.55rem', minWidth: '200px' }}>Add-on Offering <span style={{ color: '#ef4444' }}>*</span></th>
                      <th style={{ padding: '0.45rem 0.55rem', minWidth: '180px' }}>License Key <span style={{ color: '#ef4444' }}>*</span></th>
                      <th style={{ padding: '0.45rem 0.55rem', width: '68px' }}>Seats</th>
                      <th style={{ padding: '0.45rem 0.55rem', width: '90px' }}>Price (₹)</th>
                      <th style={{ padding: '0.45rem 0.55rem', minWidth: '120px' }}>Start Date</th>
                      <th style={{ padding: '0.45rem 0.55rem', minWidth: '120px' }}>Expiry Date</th>
                      <th style={{ padding: '0.45rem 0.35rem', width: '38px', textAlign: 'center' }}>Del</th>
                    </tr>
                  </thead>
                  <tbody>
                    {addons.map((item, idx) => (
                      <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '0.5rem 0.4rem', color: '#64748b', fontWeight: 700 }}>{idx + 1}</td>
                        <td style={{ padding: '0.5rem 0.55rem' }}>
                          <Select
                            options={addonProductOptions}
                            async={asyncAddonProductConfig}
                            value={item.product_variant_id}
                            onChange={(val) => handleUpdateAddon(idx, 'product_variant_id', Array.isArray(val) ? val[0] : val)}
                            placeholder="Select Add-on..."
                            style={{ height: '32px', fontSize: '0.78rem' }}
                          />
                        </td>
                        <td style={{ padding: '0.5rem 0.55rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                            <input
                              type="text"
                              value={item.license_number}
                              onChange={e => handleUpdateAddon(idx, 'license_number', e.target.value.toUpperCase())}
                              placeholder="Enter Key"
                              style={{ ...inputStyle, height: '32px', fontFamily: 'monospace', fontWeight: 700, fontSize: '0.75rem' }}
                            />
                            <button
                              type="button"
                              onClick={() => handleGenerateAddonLicenseKey(idx)}
                              style={{
                                background: '#f1f5f9',
                                border: '1px solid #cbd5e1',
                                borderRadius: '5px',
                                padding: '0.3rem 0.4rem',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                color: '#2563eb'
                              }}
                              title="Auto generate"
                            >
                              <Sparkles size={11} />
                            </button>
                          </div>
                        </td>
                        <td style={{ padding: '0.5rem 0.55rem' }}>
                          <input
                            type="number"
                            min={1}
                            value={item.quantity}
                            onChange={e => handleUpdateAddon(idx, 'quantity', Math.max(1, Number(e.target.value)))}
                            style={{ ...inputStyle, height: '32px', textAlign: 'center', fontWeight: 800 }}
                          />
                        </td>
                        <td style={{ padding: '0.5rem 0.55rem' }}>
                          <input
                            type="number"
                            min={0}
                            value={item.unit_price || 0}
                            onChange={e => handleUpdateAddon(idx, 'unit_price', Number(e.target.value))}
                            placeholder="0.00"
                            style={{ ...inputStyle, height: '32px', fontWeight: 700 }}
                          />
                        </td>
                        <td style={{ padding: '0.5rem 0.55rem' }}>
                          <input
                            type="date"
                            value={item.start_date}
                            onChange={e => handleUpdateAddon(idx, 'start_date', e.target.value)}
                            style={{ ...inputStyle, height: '32px', fontSize: '0.75rem' }}
                          />
                        </td>
                        <td style={{ padding: '0.5rem 0.55rem' }}>
                          <input
                            type="date"
                            value={item.end_date}
                            onChange={e => handleUpdateAddon(idx, 'end_date', e.target.value)}
                            style={{ ...inputStyle, height: '32px', fontSize: '0.75rem' }}
                          />
                        </td>
                        <td style={{ padding: '0.5rem 0.35rem', textAlign: 'center' }}>
                          <button
                            type="button"
                            onClick={() => handleRemoveAddon(idx)}
                            style={{
                              background: '#fee2e2',
                              border: '1px solid #fecaca',
                              borderRadius: '5px',
                              padding: '0.3rem',
                              cursor: 'pointer',
                              color: '#ef4444',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                            title="Remove"
                          >
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
    </div>
  );
};
