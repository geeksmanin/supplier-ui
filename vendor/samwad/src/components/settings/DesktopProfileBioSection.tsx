import React, { useState } from 'react';
import { ShieldCheck, Pencil, Check, X, Smile } from 'lucide-react';
import { getCurrentUser, CachedImage, resolveMediaUrl, useToast } from '@geeksman/core-ui';

export interface DesktopProfileBioSectionProps {
  userEmail?: string;
  tenantCode?: string;
  currentUserPhoto?: string;
}

export const DesktopProfileBioSection: React.FC<DesktopProfileBioSectionProps> = ({
  userEmail,
  tenantCode,
  currentUserPhoto,
}) => {
  const { showToast } = useToast();
  const currentUser = getCurrentUser();
  const resolvedEmail = userEmail || currentUser?.userEmail || '';
  const displayName = currentUser?.userName || resolvedEmail.split('@')[0] || 'User';
  const userInitials = (displayName.slice(0, 2) || resolvedEmail.slice(0, 2) || 'SA').toUpperCase();
  const resolvedPhoto = currentUserPhoto ? resolveMediaUrl(currentUserPhoto) : '';
  const resolvedTenant = tenantCode || currentUser?.tenantCode || 'default';

  const [bio, setBio] = useState<string>(() => {
    return localStorage.getItem('samwad_user_bio') || 'Available at Dispatch Bay 3';
  });
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [tempBio, setTempBio] = useState(bio);

  const handleSaveBio = () => {
    const trimmed = tempBio.trim();
    if (!trimmed) {
      showToast('Bio cannot be empty', 'error');
      return;
    }
    setBio(trimmed);
    localStorage.setItem('samwad_user_bio', trimmed);
    setIsEditingBio(false);
    showToast('Status bio updated', 'success');
  };

  const handleCancelBio = () => {
    setTempBio(bio);
    setIsEditingBio(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* 1. User Profile Header Card */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '14px 16px',
          backgroundColor: '#F8FAFC',
          borderRadius: 12,
          border: '1px solid #E2E8F0',
        }}
      >
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              backgroundColor: '#008069',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              fontSize: 18,
              fontWeight: 700,
              boxShadow: '0 2px 6px rgba(0, 128, 105, 0.25)',
              overflow: 'hidden',
            }}
          >
            {resolvedPhoto ? (
              <CachedImage
                src={resolvedPhoto}
                alt={displayName}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                fallback={<>{userInitials}</>}
              />
            ) : (
              userInitials
            )}
          </div>
          <span
            style={{
              position: 'absolute',
              bottom: 1,
              right: 1,
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: '#22C55E',
              border: '2px solid #FFFFFF',
            }}
            title="Online"
          />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#0F172A', lineHeight: 1.2 }}>
              {displayName}
            </h3>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 3,
                padding: '1px 6px',
                backgroundColor: '#ECFDF5',
                color: '#008069',
                fontSize: 10,
                fontWeight: 700,
                borderRadius: 8,
              }}
            >
              <ShieldCheck size={12} color="#008069" />
              <span>Verified</span>
            </span>
          </div>
          <div style={{ fontSize: 12, color: '#64748B', marginTop: 3, wordBreak: 'break-all' }}>
            {resolvedEmail}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: '#475569',
                backgroundColor: '#E2E8F0',
                padding: '1px 6px',
                borderRadius: 4,
              }}
            >
              Tenant: {resolvedTenant}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#16A34A', fontWeight: 600 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#22C55E' }} />
              <span>Online</span>
            </span>
          </div>
        </div>
      </div>

      {/* 2. Status / Bio Section */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 12,
          padding: 14,
          border: '1px solid #E2E8F0',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: '#334155',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            <Smile size={14} color="#008069" />
            <span>Status / Bio (Presence)</span>
          </div>
          {!isEditingBio && (
            <button
              type="button"
              onClick={() => {
                setTempBio(bio);
                setIsEditingBio(true);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                background: 'none',
                border: 'none',
                color: '#008069',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                padding: '2px 6px',
                borderRadius: 4,
              }}
              title="Edit Status Bio"
            >
              <Pencil size={12} />
              <span>Edit</span>
            </button>
          )}
        </div>

        {isEditingBio ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <input
              type="text"
              value={tempBio}
              onChange={(e) => setTempBio(e.target.value)}
              placeholder="e.g. Available at Dispatch Bay 3"
              maxLength={120}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveBio();
                if (e.key === 'Escape') handleCancelBio();
              }}
              style={{
                width: '100%',
                padding: '8px 12px',
                fontSize: 13,
                borderRadius: 8,
                border: '1.5px solid #008069',
                outline: 'none',
                boxSizing: 'border-box',
                color: '#0F172A',
                backgroundColor: '#FAFAFA',
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                onClick={handleCancelBio}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '5px 12px',
                  borderRadius: 6,
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  color: '#475569',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <X size={13} />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                onClick={handleSaveBio}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '5px 14px',
                  borderRadius: 6,
                  border: 'none',
                  backgroundColor: '#008069',
                  color: '#FFFFFF',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <Check size={13} />
                <span>Save</span>
              </button>
            </div>
          </div>
        ) : (
          <div
            style={{
              padding: '10px 12px',
              backgroundColor: '#F8FAFC',
              borderRadius: 8,
              border: '1px solid #E2E8F0',
              fontSize: 13,
              color: '#1E293B',
              lineHeight: 1.4,
              fontStyle: 'italic',
            }}
          >
            &ldquo;{bio}&rdquo;
          </div>
        )}
      </div>
    </div>
  );
};
