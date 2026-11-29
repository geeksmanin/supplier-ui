import React, { useRef, useState, useEffect } from 'react';
import { Upload, Trash2, Building2, Loader2 } from 'lucide-react';
import { uploadMediaFile, resolveMediaUrl } from '@geeksman/core-ui';

export interface OrganisationLogoUploadProps {
  logo?: string;
  onChange: (url: string) => void;
  disabled?: boolean;
  style?: React.CSSProperties;
  compact?: boolean;
}

export const OrganisationLogoUpload: React.FC<OrganisationLogoUploadProps> = ({
  logo = '',
  onChange,
  disabled = false,
  style,
  compact = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [imgFailed, setImgFailed] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(null);

  // Reset imgFailed when logo prop changes
  useEffect(() => {
    setImgFailed(false);
  }, [logo]);

  const displayUrl = localPreview || (logo ? resolveMediaUrl(logo) : '');

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, SVG, WebP)');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('Image file size must not exceed 10MB');
      return;
    }

    setError('');
    const objectUrl = URL.createObjectURL(file);
    setLocalPreview(objectUrl);
    setImgFailed(false);
    setUploading(true);

    try {
      const uploadedUrl = await uploadMediaFile(file, 'organisations');
      if (uploadedUrl) {
        onChange(uploadedUrl);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to upload organisation logo');
      setLocalPreview(null);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (localPreview) {
      URL.revokeObjectURL(localPreview);
      setLocalPreview(null);
    }
    setImgFailed(false);
    setError('');
    onChange('');
  };

  if (compact) {
    return (
      <div style={{ position: 'relative', display: 'inline-flex', flexDirection: 'column', alignItems: 'center', ...style }}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml,image/gif"
          style={{ display: 'none' }}
          onChange={handleFileSelect}
          disabled={disabled || uploading}
        />

        <div
          onClick={() => !disabled && !uploading && fileInputRef.current?.click()}
          title={logo ? 'Click to change logo' : 'Click to upload logo'}
          style={{
            width: '90px',
            height: '82px',
            borderRadius: '12px',
            border: '1.5px dashed #CBD5E1',
            backgroundColor: '#F8FAFC',
            boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: disabled || uploading ? 'not-allowed' : 'pointer',
            overflow: 'hidden',
            position: 'relative',
            transition: 'all 0.15s ease',
            padding: '4px',
            boxSizing: 'border-box',
          }}
          onMouseEnter={(e) => {
            if (!disabled && !uploading) {
              e.currentTarget.style.borderColor = '#3B82F6';
              e.currentTarget.style.backgroundColor = '#EFF6FF';
            }
          }}
          onMouseLeave={(e) => {
            if (!disabled && !uploading) {
              e.currentTarget.style.borderColor = '#CBD5E1';
              e.currentTarget.style.backgroundColor = '#F8FAFC';
            }
          }}
        >
          {uploading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
              <Loader2 size={18} color="#3B82F6" className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
              <span style={{ fontSize: '9.5px', color: '#64748B', fontWeight: 600 }}>Uploading</span>
            </div>
          ) : displayUrl && !imgFailed ? (
            <>
              <img
                src={displayUrl}
                alt="Logo"
                onError={() => setImgFailed(true)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  borderRadius: '8px',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: 'rgba(15, 23, 42, 0.45)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: 0,
                  transition: 'opacity 0.15s ease',
                  borderRadius: '10px',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}
              >
                <span style={{ fontSize: '10.5px', color: '#FFFFFF', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 3 }}>
                  <Upload size={11} /> Change
                </span>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
              <Building2 size={22} color="#94A3B8" />
              <span style={{ fontSize: '11px', color: '#334155', fontWeight: 700 }}>Logo</span>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 3,
                  fontSize: '9.5px',
                  fontWeight: 700,
                  color: '#1D4ED8',
                  backgroundColor: '#DBEAFE',
                  padding: '1px 6px',
                  borderRadius: 4,
                  marginTop: 1,
                }}
              >
                <Upload size={9} /> Upload
              </div>
            </div>
          )}

          {/* Remove button if logo exists */}
          {(displayUrl || logo) && !uploading && (
            <button
              type="button"
              onClick={handleRemove}
              disabled={disabled}
              title="Remove logo"
              style={{
                position: 'absolute',
                top: 3,
                right: 3,
                width: 18,
                height: 18,
                borderRadius: '50%',
                backgroundColor: 'rgba(239, 68, 68, 0.9)',
                color: '#FFFFFF',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 5,
                padding: 0,
              }}
            >
              <Trash2 size={10} />
            </button>
          )}
        </div>

        {error && (
          <div style={{ fontSize: '9px', color: '#EF4444', fontWeight: 600, marginTop: 2, textAlign: 'center', maxWidth: 90 }}>
            {error}
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', ...style }}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml,image/gif"
        style={{ display: 'none' }}
        onChange={handleFileSelect}
        disabled={disabled || uploading}
      />

      {/* Visual Logo Preview Box */}
      <div
        onClick={() => !disabled && !uploading && fileInputRef.current?.click()}
        title={logo ? 'Click to change logo' : 'Click to upload logo'}
        style={{
          width: '76px',
          height: '76px',
          minWidth: '76px',
          borderRadius: '12px',
          border: '1.5px solid #cbd5e1',
          backgroundColor: '#f8fafc',
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: disabled || uploading ? 'not-allowed' : 'pointer',
          overflow: 'hidden',
          position: 'relative',
          transition: 'all 0.2s cubic-bezier(0.25, 1, 0.5, 1)',
        }}
      >
        {uploading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
            <Loader2 size={24} color="#3b82f6" className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
            <span style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: 600 }}>Uploading</span>
          </div>
        ) : displayUrl && !imgFailed ? (
          <img
            src={displayUrl}
            alt="Organisation Logo"
            onError={() => setImgFailed(true)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              padding: '6px',
              backgroundColor: '#ffffff',
            }}
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
            <Building2 size={28} color="#94a3b8" />
            <span style={{ fontSize: '0.65rem', color: '#94a3b8', fontWeight: 600 }}>No Logo</span>
          </div>
        )}
      </div>

      {/* Control Actions & Labels */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
        <div>
          <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1e293b' }}>Organisation Logo</div>
          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
            Upload company or brand logo (PNG, JPG, SVG up to 10MB)
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.15rem' }}>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled || uploading}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '0.4rem 0.85rem',
              borderRadius: '8px',
              backgroundColor: '#1a56db',
              color: '#ffffff',
              fontSize: '0.78rem',
              fontWeight: 600,
              border: 'none',
              cursor: disabled || uploading ? 'not-allowed' : 'pointer',
              boxShadow: '0 1px 2px rgba(26, 86, 219, 0.2)',
              opacity: disabled || uploading ? 0.6 : 1,
            }}
          >
            <Upload size={14} />
            {displayUrl ? 'Change Logo' : 'Upload Logo'}
          </button>

          {(displayUrl || logo) && (
            <button
              type="button"
              onClick={handleRemove}
              disabled={disabled || uploading}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '0.4rem 0.65rem',
                borderRadius: '8px',
                backgroundColor: '#ffffff',
                color: '#dc2626',
                border: '1px solid #fecaca',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: disabled || uploading ? 'not-allowed' : 'pointer',
                opacity: disabled || uploading ? 0.6 : 1,
              }}
            >
              <Trash2 size={13} />
              Remove
            </button>
          )}
        </div>

        {error && (
          <div style={{ fontSize: '0.75rem', color: '#dc2626', fontWeight: 500, marginTop: '2px' }}>
            {error}
          </div>
        )}
      </div>
    </div>
  );
};
