import React from 'react';
import { Button, Select, SelectOption } from '@geeksman/core-ui';
import { Layers, Plus, Sparkles, Trash2 } from 'lucide-react';
import { subFormStyles as s } from './SubscriptionForm.styles';

interface SubscriptionFormAddonsProps {
  variant: 'desktop' | 'mobile';
  addons: any[];
  addonProductOptions: SelectOption[];
  addonProductConfig: any;
  handleAddAddon: () => void;
  handleUpdateAddon: (idx: number, field: string, value: any) => void;
  handleGenerateAddonLicenseKey: (idx: number) => void;
  handleRemoveAddon: (idx: number) => void;
}

export const SubscriptionFormAddons: React.FC<SubscriptionFormAddonsProps> = ({
  variant,
  addons,
  addonProductOptions,
  addonProductConfig,
  handleAddAddon,
  handleUpdateAddon,
  handleGenerateAddonLicenseKey,
  handleRemoveAddon,
}) => {
  if (variant === 'mobile') {
    return (
      <div style={s.mobileCard}>
        <div style={s.addonHeaderRow}>
          <div style={s.addonTitleGroup}>
            <Layers size={15} style={s.addonIcon} />
            <h3 style={s.mobileAddonTitle}>
              Child Add-ons
            </h3>
          </div>
          <Button onClick={handleAddAddon} variant="primary" style={s.mobileAddAddonBtn}>
            + Add
          </Button>
        </div>

        {addons.length === 0 ? (
          <div style={s.mobileEmptyAddons}>
            No Add-on packages attached. Click &quot;+ Add&quot; above to attach child offerings.
          </div>
        ) : (
          <div style={s.mobileAddonList}>
            {addons.map((addon, idx) => (
              <div key={addon.id} style={s.mobileAddonItem}>
                <div style={s.mobileAddonItemHeader}>
                  <span style={s.mobileAddonIndex}>Add-on #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveAddon(idx)}
                    style={s.mobileRemoveAddonBtn}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>

                <Select
                  options={addonProductOptions}
                  async={addonProductConfig}
                  value={addon.product_variant_id}
                  onChange={(val) => handleUpdateAddon(idx, 'product_variant_id', Array.isArray(val) ? val[0] : val)}
                  placeholder="Select Add-on Offering..."
                />

                <div style={s.mobileLicenseRow}>
                  <input
                    type="text"
                    value={addon.license_number}
                    onChange={e => handleUpdateAddon(idx, 'license_number', e.target.value.toUpperCase())}
                    placeholder="Enter License Key"
                    style={s.mobileLicenseInput}
                  />
                  <button
                    type="button"
                    onClick={() => handleGenerateAddonLicenseKey(idx)}
                    style={s.mobileGenKeyBtn}
                    title="Auto generate key"
                  >
                    <Sparkles size={12} />
                  </button>
                </div>

                <div style={s.mobileTwoColGrid}>
                  <input
                    type="number"
                    min={1}
                    value={addon.quantity}
                    onChange={e => handleUpdateAddon(idx, 'quantity', Math.max(1, Number(e.target.value)))}
                    style={s.input}
                  />
                  <input
                    type="date"
                    value={addon.end_date}
                    onChange={e => handleUpdateAddon(idx, 'end_date', e.target.value)}
                    style={s.input}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={s.card}>
      <div style={s.desktopAddonHeaderRow}>
        <div style={s.addonTitleGroup}>
          <Layers size={13} style={s.addonIcon} />
          <div>
            <h3 style={s.desktopAddonTitle}>
              Child Add-ons & Feature Sub-Licenses
            </h3>
            <p style={s.desktopAddonSubtitle}>
              Attach modular add-on offerings or extra capacity seats linked to this parent license
            </p>
          </div>
        </div>
        <Button
          variant="primary"
          onClick={handleAddAddon}
          style={s.desktopAddAddonBtn}
        >
          <Plus size={13} /> Add Add-on
        </Button>
      </div>

      {addons.length === 0 ? (
        <div style={s.desktopEmptyAddons}>
          <Layers size={20} style={s.desktopEmptyIcon} />
          <p style={s.desktopEmptyTitle}>No Add-on Licenses Attached</p>
          <p style={s.desktopEmptySubtitle}>
            Need extra feature packs or seats? Click &quot;+ Add Add-on&quot; above.
          </p>
        </div>
      ) : (
        <div style={s.addonTableWrap}>
          <table style={s.addonTable}>
            <thead>
              <tr style={s.addonTableHeadRow}>
                <th style={{ ...s.thCell, width: '28px' }}>#</th>
                <th style={{ ...s.thCell, minWidth: '200px' }}>Add-on Offering *</th>
                <th style={{ ...s.thCell, minWidth: '180px' }}>License Key *</th>
                <th style={{ ...s.thCell, width: '68px' }}>Seats</th>
                <th style={{ ...s.thCell, width: '90px' }}>Price (₹)</th>
                <th style={{ ...s.thCell, minWidth: '120px' }}>Start Date</th>
                <th style={{ ...s.thCell, minWidth: '120px' }}>Expiry Date</th>
                <th style={{ ...s.thCell, width: '38px', textAlign: 'center' }}>Del</th>
              </tr>
            </thead>
            <tbody>
              {addons.map((item, idx) => (
                <tr key={item.id} style={s.addonTableRow}>
                  <td style={{ ...s.tdCell, color: '#64748b', fontWeight: 700 }}>{idx + 1}</td>
                  <td style={s.tdCell}>
                    <Select
                      options={addonProductOptions}
                      async={addonProductConfig}
                      value={item.product_variant_id}
                      onChange={(val) => handleUpdateAddon(idx, 'product_variant_id', Array.isArray(val) ? val[0] : val)}
                      placeholder="Select Add-on..."
                      style={s.desktopSelect}
                    />
                  </td>
                  <td style={s.tdCell}>
                    <div style={s.desktopLicenseRow}>
                      <input
                        type="text"
                        value={item.license_number}
                        onChange={e => handleUpdateAddon(idx, 'license_number', e.target.value.toUpperCase())}
                        placeholder="Enter Key"
                        style={{ ...s.input, height: '32px', fontFamily: 'monospace', fontWeight: 700, fontSize: '0.75rem' }}
                      />
                      <button
                        type="button"
                        onClick={() => handleGenerateAddonLicenseKey(idx)}
                        style={s.desktopGenKeyBtn}
                        title="Auto generate"
                      >
                        <Sparkles size={11} />
                      </button>
                    </div>
                  </td>
                  <td style={s.tdCell}>
                    <input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={e => handleUpdateAddon(idx, 'quantity', Math.max(1, Number(e.target.value)))}
                      style={{ ...s.input, height: '32px', textAlign: 'center', fontWeight: 800 }}
                    />
                  </td>
                  <td style={s.tdCell}>
                    <input
                      type="number"
                      min={0}
                      value={item.unit_price || 0}
                      onChange={e => handleUpdateAddon(idx, 'unit_price', Number(e.target.value))}
                      placeholder="0.00"
                      style={{ ...s.input, height: '32px', fontWeight: 700 }}
                    />
                  </td>
                  <td style={s.tdCell}>
                    <input
                      type="date"
                      value={item.start_date}
                      onChange={e => handleUpdateAddon(idx, 'start_date', e.target.value)}
                      style={{ ...s.input, height: '32px', fontSize: '0.75rem' }}
                    />
                  </td>
                  <td style={s.tdCell}>
                    <input
                      type="date"
                      value={item.end_date}
                      onChange={e => handleUpdateAddon(idx, 'end_date', e.target.value)}
                      style={{ ...s.input, height: '32px', fontSize: '0.75rem' }}
                    />
                  </td>
                  <td style={s.desktopRemoveCell}>
                    <button
                      type="button"
                      onClick={() => handleRemoveAddon(idx)}
                      style={s.desktopRemoveAddonBtn}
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
  );
};
