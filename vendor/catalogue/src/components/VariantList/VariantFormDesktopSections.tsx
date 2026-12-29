import React from 'react';
import { DataTable, Column, Select, SettingsIcon } from '@geeksman/core-ui';
import { VariantFormPageProps } from './VariantFormPage';
import { variantFormStyles } from './VariantFormPage.styles';
import { VariantFormDesktopExtraSections } from './VariantFormDesktopExtraSections';

const cardTitleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '0.98rem',
  fontWeight: 700,
  color: 'var(--color-text-primary, #0f172a)',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
};

export const VariantFormDesktopSections: React.FC<
  Pick<
    VariantFormPageProps,
    | 'formData'
    | 'handleChange'
    | 'attributesList'
    | 'isBulkMode'
    | 'bulkSelectedValues'
    | 'setBulkSelectedValues'
    | 'generatedVariants'
    | 'setGeneratedVariants'
  >
> = ({
  formData,
  handleChange,
  attributesList,
  isBulkMode,
  bulkSelectedValues,
  setBulkSelectedValues,
  generatedVariants,
  setGeneratedVariants,
}) => {
  const {
    inputStyle,
    inlineFieldRowStyle,
    inlineLabelStyle,
    desktopCardStyle,
    cardHeaderStyle,
  } = variantFormStyles;

  const previewColumns: Column<any>[] = [
    { key: 'name', label: 'Variant Name', render: (val) => <span style={{ fontWeight: 600 }}>{val}</span> },
    {
      key: 'sku',
      label: 'SKU Code',
      render: (val, _, idx) => (
        <input
          value={val}
          onChange={(e) => {
            const next = [...generatedVariants];
            next[idx].sku = e.target.value;
            setGeneratedVariants(next);
          }}
          style={{ ...inputStyle, height: '30px', fontSize: '0.75rem' }}
        />
      ),
    },
    {
      key: 'attrTexts',
      label: 'Attributes',
      render: (val) => <span style={{ color: 'var(--color-text-muted, #64748b)' }}>{(val || []).join(' | ')}</span>,
    },
    {
      key: 'mrp',
      label: 'MRP',
      render: (val, _, idx) => (
        <input
          type="number"
          value={val || ''}
          onChange={(e) => {
            const next = [...generatedVariants];
            next[idx].mrp = parseFloat(e.target.value) || 0;
            setGeneratedVariants(next);
          }}
          style={{ ...inputStyle, width: '90px', height: '30px', fontSize: '0.75rem' }}
        />
      ),
    },
    {
      key: 'sale_price',
      label: 'Sale Price',
      render: (val, _, idx) => (
        <input
          type="number"
          value={val || ''}
          onChange={(e) => {
            const next = [...generatedVariants];
            next[idx].sale_price = parseFloat(e.target.value) || 0;
            setGeneratedVariants(next);
          }}
          style={{ ...inputStyle, width: '90px', height: '30px', fontSize: '0.75rem' }}
        />
      ),
    },
  ];

  return (
    <>
      <div style={desktopCardStyle}>
        <div style={cardHeaderStyle}>
          <div>
            <h3 style={cardTitleStyle}>
              <SettingsIcon size={18} color="var(--color-primary, #2563eb)" strokeWidth={2.2} />
              Option Attributes
            </h3>
            <p style={{ margin: '2px 0 0 0', fontSize: '0.75rem', color: 'var(--color-text-muted, #64748b)' }}>
              Assign specific attribute variations to distinguish this variant
            </p>
          </div>
          {!isBulkMode && (
            <button
              type="button"
              onClick={() => handleChange({ selectedAttrs: [...formData.selectedAttrs, { attributeId: '', valueId: '' }] })}
              style={{
                padding: '0.35rem 0.75rem',
                backgroundColor: 'var(--color-bg-subtle, #f1f5f9)',
                border: '1px solid var(--color-border, #cbd5e1)',
                borderRadius: '6px',
                fontSize: '0.78rem',
                fontWeight: 700,
                color: 'var(--color-text-secondary, #334155)',
                cursor: 'pointer',
              }}
            >
              + Add Attribute
            </button>
          )}
        </div>

        {isBulkMode ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
              {attributesList.map((attr) => {
                const attrIdStr = String(attr.id);
                const selectedValIds = bulkSelectedValues[attrIdStr] || [];
                return (
                  <div
                    key={attr.id}
                    style={{
                      padding: '1rem',
                      border: '1px solid var(--color-border, #e2e8f0)',
                      borderRadius: '8px',
                      backgroundColor: selectedValIds.length > 0 ? 'var(--color-success-bg, #f0fdf4)' : 'var(--color-bg-subtle, #f8fafc)',
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--color-text-primary, #1e293b)', marginBottom: '0.5rem' }}>
                      {attr.name}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {(attr.values || []).map((val: any) => {
                        const valIdStr = String(val.id);
                        const isChecked = selectedValIds.includes(valIdStr);
                        return (
                          <button
                            key={val.id}
                            type="button"
                            onClick={() => {
                              const nextSelected = isChecked
                                ? selectedValIds.filter((id) => id !== valIdStr)
                                : [...selectedValIds, valIdStr];
                              setBulkSelectedValues({ ...bulkSelectedValues, [attrIdStr]: nextSelected });
                            }}
                            style={{
                              padding: '0.3rem 0.6rem',
                              borderRadius: '6px',
                              border: `1px solid ${isChecked ? 'var(--color-success, #16a34a)' : 'var(--color-border, #cbd5e1)'}`,
                              backgroundColor: isChecked ? 'var(--color-success-bg, #dcfce7)' : 'var(--color-surface, #ffffff)',
                              color: isChecked ? 'var(--color-success, #15803d)' : 'var(--color-text-secondary, #475569)',
                              fontSize: '0.75rem',
                              fontWeight: isChecked ? 700 : 500,
                              cursor: 'pointer',
                            }}
                          >
                            {val.value}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {generatedVariants.length > 0 && (
              <div style={{ marginTop: '0.5rem' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.88rem', fontWeight: 700, color: 'var(--color-text-secondary, #334155)' }}>
                  Generated Variants Preview ({generatedVariants.length})
                </h4>
                <DataTable
                  columns={previewColumns}
                  data={generatedVariants}
                  onRowClick={() => {}}
                  hideSearch={true}
                />
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {formData.selectedAttrs.length === 0 ? (
              <div style={{ padding: '1rem', backgroundColor: 'var(--color-bg-subtle, #f8fafc)', borderRadius: '8px', border: '1px dashed var(--color-border, #cbd5e1)', textAlign: 'center', color: 'var(--color-text-muted, #64748b)', fontSize: '0.8rem' }}>
                No attributes added. Click &quot;+ Add Attribute&quot; to assign custom options like Size, Color, or Material.
              </div>
            ) : (
              formData.selectedAttrs.map((sa, idx) => {
                const attrObj = attributesList.find((a) => String(a.id) === sa.attributeId);
                const availableValues = attrObj ? attrObj.values : [];
                return (
                  <div
                    key={(sa as any).id || sa.attributeId || `attr_${idx}`}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr 40px',
                      gap: '1rem',
                      alignItems: 'flex-end',
                      backgroundColor: 'var(--color-bg-subtle, #f8fafc)',
                      padding: '0.75rem',
                      borderRadius: '8px',
                      border: '1px solid var(--color-border, #e2e8f0)',
                    }}
                  >
                    <div style={inlineFieldRowStyle}>
                      <label style={inlineLabelStyle}>Attribute</label>
                      <Select
                        value={sa.attributeId}
                        onChange={(val) => {
                          const newAttrs = [...formData.selectedAttrs];
                          newAttrs[idx].attributeId = String(val);
                          newAttrs[idx].valueId = '';
                          handleChange({ selectedAttrs: newAttrs });
                        }}
                        placeholder="Select Attribute..."
                        options={attributesList.map((a) => ({ value: String(a.id), label: a.name }))}
                      />
                    </div>

                    <div style={inlineFieldRowStyle}>
                      <label style={inlineLabelStyle}>Option Value</label>
                      <Select
                        value={sa.valueId}
                        onChange={(val) => {
                          const newAttrs = [...formData.selectedAttrs];
                          newAttrs[idx].valueId = String(val);
                          handleChange({ selectedAttrs: newAttrs });
                        }}
                        placeholder="Select Value..."
                        disabled={!sa.attributeId}
                        options={(availableValues || []).map((v: any) => ({ value: String(v.id), label: v.value }))}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleChange({ selectedAttrs: formData.selectedAttrs.filter((_, i) => i !== idx) })}
                      style={{
                        height: '38px',
                        border: '1px solid var(--color-danger-border, #fecaca)',
                        backgroundColor: 'var(--color-danger-bg, #fef2f2)',
                        color: 'var(--color-danger, #dc2626)',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      &times;
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      <VariantFormDesktopExtraSections formData={formData} handleChange={handleChange} />
    </>
  );
};
