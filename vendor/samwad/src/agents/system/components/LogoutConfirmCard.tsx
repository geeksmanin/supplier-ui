import React, { useState } from 'react';
import { LogOut } from 'lucide-react';

interface LogoutConfirmCardProps {
  onConfirmLogout: (clearWorkspaceData: boolean) => void;
}

export const LogoutConfirmCard: React.FC<LogoutConfirmCardProps> = ({
  onConfirmLogout,
}) => {
  const [clearWorkspaceData, setClearWorkspaceData] = useState(false);

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 7,
          fontSize: '0.82rem',
          fontWeight: 700,
          color: '#DC2626',
          marginBottom: 8,
          textTransform: 'uppercase',
        }}
      >
        <LogOut size={16} color="#DC2626" />
        <span>Sign Out of Samvad</span>
      </div>
      <p style={{ margin: '0 0 10px', fontSize: '0.8rem', color: '#475569' }}>
        Signing out clears your session credentials and deregisters push notifications for this device.
      </p>
      <label
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 8,
          padding: 9,
          marginBottom: 12,
          borderRadius: 8,
          border: clearWorkspaceData ? '1px solid #FCA5A5' : '1px solid #E2E8F0',
          backgroundColor: clearWorkspaceData ? '#FEF2F2' : '#F8FAFC',
          cursor: 'pointer',
          fontSize: '0.76rem',
          color: '#334155',
        }}
      >
        <input
          type="checkbox"
          checked={clearWorkspaceData}
          onChange={(e) => setClearWorkspaceData(e.target.checked)}
          style={{ marginTop: 2, accentColor: '#DC2626' }}
        />
        <span>
          <strong>Delete all local workspace data</strong> (chats, SQLite &amp; cached media). Leave unchecked to skip rebuilding on next login.
        </span>
      </label>
      <button
        type="button"
        onClick={() => onConfirmLogout(clearWorkspaceData)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          width: '100%',
          backgroundColor: '#DC2626',
          color: '#FFFFFF',
          border: 'none',
          borderRadius: 8,
          padding: '9px 12px',
          fontSize: '0.82rem',
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        <LogOut size={14} />
        <span>Confirm &amp; Log Out</span>
      </button>
    </div>
  );
};
