import React from 'react';
import { User } from 'lucide-react';

interface UserProfileBioCardProps {
  userName?: string;
  userEmail?: string;
  tenantCode: string;
  activeBranch?: string;
  userBio: string;
  onChangeBio: (val: string) => void;
  onSaveBio: () => void;
  isBioSaving: boolean;
}

export const UserProfileBioCard: React.FC<UserProfileBioCardProps> = ({
  userName,
  userEmail,
  tenantCode,
  activeBranch,
  userBio,
  onChangeBio,
  onSaveBio,
  isBioSaving,
}) => {
  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 7,
          fontSize: '0.82rem',
          fontWeight: 700,
          color: '#1E293B',
          marginBottom: 10,
          textTransform: 'uppercase',
        }}
      >
        <User size={16} color="#008069" />
        <span>Enterprise User Profile</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            backgroundColor: '#008069',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '1rem',
          }}
        >
          {(userName || 'U').slice(0, 2).toUpperCase()}
        </div>
        <div>
          <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0F172A' }}>
            {userName || 'Operations User'}
          </div>
          <div style={{ fontSize: '0.76rem', color: '#64748B' }}>
            {userEmail || 'staff@geeksman.in'}
          </div>
          <div style={{ fontSize: '0.72rem', color: '#2563EB', fontWeight: 600 }}>
            Tenant: {tenantCode} {activeBranch ? `• Branch: ${activeBranch}` : ''}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <label style={{ fontSize: '0.72rem', fontWeight: 600, color: '#475569' }}>
          STATUS BIO
        </label>
        <input
          type="text"
          value={userBio}
          onChange={(e) => onChangeBio(e.target.value)}
          placeholder="e.g. In warehouse packing orders..."
          style={{
            padding: '8px 10px',
            borderRadius: 8,
            border: '1px solid #CBD5E1',
            fontSize: '0.82rem',
            outline: 'none',
          }}
        />
        <button
          type="button"
          onClick={onSaveBio}
          disabled={isBioSaving}
          style={{
            alignSelf: 'flex-start',
            backgroundColor: '#008069',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: 6,
            padding: '6px 14px',
            fontSize: '0.76rem',
            fontWeight: 600,
            cursor: 'pointer',
            marginTop: 4,
          }}
        >
          {isBioSaving ? 'Saving...' : 'Save Bio'}
        </button>
      </div>
    </div>
  );
};
