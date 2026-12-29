import React from 'react';
import { ImageUpload, PackageIcon, ImageIcon, TagIcon } from '@geeksman/core-ui';
import { VariantFormPageProps } from './VariantFormPage';
import { variantFormStyles } from './VariantFormPage.styles';

const cardTitleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '0.98rem',
  fontWeight: 700,
  color: 'var(--color-text-primary, #0f172a)',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
};

export const VariantFormDesktopExtraSections: React.FC<
  Pick<VariantFormPageProps, 'formData' | 'handleChange'>
> = ({ formData, handleChange }) => {
  const {
    inputStyle,
    inlineFieldRowStyle,
    inlineLabelStyle,
    inlineInputWrapperStyle,
    checkboxInputStyle,
    desktopCardStyle,
    cardHeaderStyle,
  } = variantFormStyles;

  return (
    <>
      <div style={desktopCardStyle}>
        <div style={cardHeaderStyle}>
          <div>
            <h3 style={cardTitleStyle}>
              <PackageIcon size={18} color="var(--color-primary, #2563eb)" strokeWidth={2.2} />
              Packaging Options Override
            </h3>
            <p style={{ margin: '2px 0 0 0', fontSize: '0.75rem', color: 'var(--color-text-muted, #64748b)' }}>
              Overrides parent product packing units if configured
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              handleChange({
                packings: [
                  ...formData.packings,
                  { name: '', size: 1, is_default: formData.packings.length === 0, remarks: '' },
                ],
              })
            }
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
            + Add Packing
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {formData.packings.length === 0 ? (
            <div style={{ padding: '1rem', backgroundColor: 'var(--color-bg-subtle, #f8fafc)', borderRadius: '8px', border: '1px dashed var(--color-border, #cbd5e1)', textAlign: 'center', color: 'var(--color-text-muted, #64748b)', fontSize: '0.8rem' }}>
              No variant specific packings added. Product level packings will be inherited.
            </div>
          ) : (
            formData.packings.map((pkg, idx) => (
              <div
                key={(pkg as any).id || pkg.name || `pkg_${idx}`}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 1fr 2fr 100px 40px',
                  gap: '1rem',
                  alignItems: 'center',
                  backgroundColor: 'var(--color-bg-subtle, #f8fafc)',
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '1px solid var(--color-border, #e2e8f0)',
                }}
              >
                <div>
                  <label style={inlineLabelStyle}>Unit Name</label>
                  <input
                    placeholder="e.g. Box of 10"
                    value={pkg.name}
                    onChange={(e) => {
                      const updated = [...formData.packings];
                      updated[idx].name = e.target.value;
                      handleChange({ packings: updated });
                    }}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={inlineLabelStyle}>Size</label>
                  <input
                    type="number"
                    min="0.0001"
                    step="any"
                    value={pkg.size}
                    onChange={(e) => {
                      const updated = [...formData.packings];
                      updated[idx].size = Number(e.target.value) || 1;
                      handleChange({ packings: updated });
                    }}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={inlineLabelStyle}>Remarks</label>
                  <input
                    placeholder="e.g. Master Carton"
                    value={pkg.remarks}
                    onChange={(e) => {
                      const updated = [...formData.packings];
                      updated[idx].remarks = e.target.value;
                      handleChange({ packings: updated });
                    }}
                    style={inputStyle}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '16px' }}>
                  <input
                    type="checkbox"
                    checked={pkg.is_default}
                    onChange={(e) => {
                      const updated = formData.packings.map((p, i) => ({
                        ...p,
                        is_default: i === idx ? e.target.checked : false,
                      }));
                      handleChange({ packings: updated });
                    }}
                    style={checkboxInputStyle}
                  />
                  <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-secondary, #334155)' }}>Default</label>
                </div>
                <button
                  type="button"
                  onClick={() => handleChange({ packings: formData.packings.filter((_, i) => i !== idx) })}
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
                    marginTop: '16px',
                  }}
                >
                  &times;
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <div style={desktopCardStyle}>
        <div style={cardHeaderStyle}>
          <h3 style={cardTitleStyle}>
            <ImageIcon size={18} color="var(--color-primary, #2563eb)" strokeWidth={2.2} />
            Variant Media &amp; Gallery
          </h3>
        </div>
        <ImageUpload
          folder="variant-images"
          label="Variant Media"
          value={formData.imagePaths}
          onChange={(urls) => handleChange({ imagePaths: urls })}
          multiple
          maxFiles={5}
        />
      </div>

      <div style={desktopCardStyle}>
        <div style={cardHeaderStyle}>
          <h3 style={cardTitleStyle}>
            <TagIcon size={18} color="var(--color-primary, #2563eb)" strokeWidth={2.2} />
            External Integrations &amp; Metadata
          </h3>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
          <div style={inlineFieldRowStyle}>
            <label style={inlineLabelStyle}>External ID</label>
            <div style={inlineInputWrapperStyle}>
              <input placeholder="e.g. EXT-98745" value={formData.externalId} onChange={(e) => handleChange({ externalId: e.target.value })} style={inputStyle} />
            </div>
          </div>
          <div style={inlineFieldRowStyle}>
            <label style={inlineLabelStyle}>External Source</label>
            <div style={inlineInputWrapperStyle}>
              <input placeholder="e.g. Shopify, WooCommerce, MaxxERP" value={formData.externalSource} onChange={(e) => handleChange({ externalSource: e.target.value })} style={inputStyle} />
            </div>
          </div>
          <div style={inlineFieldRowStyle}>
            <label style={inlineLabelStyle}>Video URL</label>
            <div style={inlineInputWrapperStyle}>
              <input placeholder="https://example.com/video.mp4" value={formData.videoUrl} onChange={(e) => handleChange({ videoUrl: e.target.value })} style={inputStyle} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
