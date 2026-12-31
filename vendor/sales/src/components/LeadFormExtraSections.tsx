import React from 'react';
import { Button, Input, Select } from '@geeksman/core-ui';
import { UploadCloud, Camera } from 'lucide-react';
import { SOURCES } from './LeadFormPage.constants';

interface LeadFormExtraSectionsProps {
  variant: 'desktop' | 'mobile';
  formData: any;
  updateField: (field: string, value: any) => void;
  isView: boolean;
  uploadingMedia: boolean;
  galleryInputRef: React.RefObject<HTMLInputElement>;
  cameraInputRef: React.RefObject<HTMLInputElement>;
  handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleRemoveMedia: (idx: number) => void;
  labelStyle: React.CSSProperties;
  sectionStyle: React.CSSProperties;
  cardStyle?: React.CSSProperties;
}

export const LeadFormExtraSections: React.FC<LeadFormExtraSectionsProps> = ({
  variant,
  formData,
  updateField,
  isView,
  uploadingMedia,
  galleryInputRef,
  cameraInputRef,
  handleFileUpload,
  handleRemoveMedia,
  labelStyle,
  sectionStyle,
  cardStyle,
}) => {
  if (variant === 'mobile') {
    return (
      <>
        {/* Card 5: Source */}
        <div style={cardStyle}>
          <h2 style={sectionStyle}>
            <span>🎯</span> Source & Attribution
          </h2>

          <div>
            <label style={labelStyle}>Lead Source</label>
            <Select
              value={formData.source}
              onChange={val => updateField('source', String(val))}
              options={SOURCES}
              disabled={isView}
            />
          </div>

          <div>
            <label style={labelStyle}>UTM Campaign</label>
            <Input
              value={formData.utm_campaign}
              onChange={e => updateField('utm_campaign', e.target.value)}
              placeholder="e.g. google_q3_search"
              disabled={isView}
            />
          </div>
        </div>

        {/* Card 6: Attachments */}
        <div style={cardStyle}>
          <h2 style={sectionStyle}>
            <span>📎</span> Attachments
          </h2>

          {!isView && (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                ref={galleryInputRef}
                type="file"
                multiple
                accept="image/*,application/pdf"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />

              <Button
                type="button"
                variant="secondary"
                onClick={() => galleryInputRef.current?.click()}
                disabled={uploadingMedia}
                style={{ flex: 1, fontSize: '0.8rem' }}
              >
                {uploadingMedia ? 'Uploading...' : '📁 Gallery / Files'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => cameraInputRef.current?.click()}
                disabled={uploadingMedia}
                style={{ fontSize: '0.8rem' }}
              >
                📷 Camera
              </Button>
            </div>
          )}

          {formData.media.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(70px, 1fr))', gap: '0.5rem', marginTop: '0.5rem' }}>
              {formData.media.map((url: string, idx: number) => (
                <div key={url || idx} style={{ position: 'relative', width: '70px', height: '70px', borderRadius: '6px', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                  <img src={url} alt={`Media ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  {!isView && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMedia(idx)}
                      style={{
                        position: 'absolute',
                        top: '2px',
                        right: '2px',
                        backgroundColor: 'rgba(239, 68, 68, 0.9)',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '50%',
                        width: '18px',
                        height: '18px',
                        cursor: 'pointer',
                        fontSize: '0.7rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 0,
                      }}
                    >
                      &times;
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      {/* Section 4: Source & Marketing Attribution */}
      <div style={sectionStyle}>
        <span>🎯</span> Source & Marketing Attribution
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.75rem 1rem' }}>
        <div>
          <label style={labelStyle}>Lead Source</label>
          <Select
            value={formData.source}
            onChange={val => updateField('source', String(val))}
            options={SOURCES}
            disabled={isView}
          />
        </div>

        <div>
          <label style={labelStyle}>UTM Campaign</label>
          <Input
            value={formData.utm_campaign}
            onChange={e => updateField('utm_campaign', e.target.value)}
            placeholder="e.g. google_q3_erp_search"
            disabled={isView}
          />
        </div>

        <div>
          <label style={labelStyle}>UTM Source</label>
          <Input
            value={formData.utm_source}
            onChange={e => updateField('utm_source', e.target.value)}
            placeholder="e.g. google"
            disabled={isView}
          />
        </div>

        <div>
          <label style={labelStyle}>UTM Medium</label>
          <Input
            value={formData.utm_medium}
            onChange={e => updateField('utm_medium', e.target.value)}
            placeholder="e.g. cpc"
            disabled={isView}
          />
        </div>
      </div>

      {/* Section 5: Notes & Requirements */}
      <div style={sectionStyle}>
        <span>📝</span> Requirement Summary & Context Notes
      </div>

      <div>
        <textarea
          rows={3}
          value={formData.description}
          onChange={e => updateField('description', e.target.value)}
          placeholder="Enter client requirements, budget context, timeline or call notes..."
          disabled={isView}
          style={{
            width: '100%',
            padding: '0.5rem 0.75rem',
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
            fontSize: '0.85rem',
            fontFamily: 'inherit',
            outline: 'none',
            resize: 'vertical',
            boxSizing: 'border-box',
          }}
        />
      </div>

      {/* Section 6: Attachments & Media */}
      <div style={sectionStyle}>
        <span>📎</span> Attachments & Media
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {!isView && (
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              ref={galleryInputRef}
              type="file"
              multiple
              accept="image/*,application/pdf"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
            />

            <Button
              type="button"
              variant="secondary"
              onClick={() => galleryInputRef.current?.click()}
              disabled={uploadingMedia}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.75rem', fontSize: '0.775rem', height: '32px' }}
            >
              <UploadCloud size={14} />
              {uploadingMedia ? 'Uploading...' : 'Upload Documents / Images'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => cameraInputRef.current?.click()}
              disabled={uploadingMedia}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.75rem', fontSize: '0.775rem', height: '32px' }}
            >
              <Camera size={14} />
              Camera
            </Button>
          </div>
        )}

        {formData.media.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(70px, 1fr))', gap: '0.5rem' }}>
            {formData.media.map((url: string, idx: number) => (
              <div key={url || idx} style={{ position: 'relative', width: '70px', height: '70px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                <img
                  src={url}
                  alt={`Attachment ${idx + 1}`}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={e => {
                    (e.currentTarget as any).src = 'https://placehold.co/70x70?text=Doc';
                  }}
                />
                {!isView && (
                  <button
                    type="button"
                    onClick={() => handleRemoveMedia(idx)}
                    style={{
                      position: 'absolute',
                      top: '3px',
                      right: '3px',
                      backgroundColor: 'rgba(239, 68, 68, 0.9)',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '50%',
                      width: '18px',
                      height: '18px',
                      cursor: 'pointer',
                      fontSize: '0.7rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: 0,
                    }}
                  >
                    &times;
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontStyle: 'italic' }}>
            No media or visiting cards attached.
          </div>
        )}
      </div>
    </>
  );
};
