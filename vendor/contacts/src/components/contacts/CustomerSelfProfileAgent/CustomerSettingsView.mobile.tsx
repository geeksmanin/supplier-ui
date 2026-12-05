import React from 'react';
import {
  Building2,
  MapPin,
  Users,
  LogOut,
  ChevronRight,
  Phone,
  Mail,
  User as UserIcon,
} from 'lucide-react';
import { CustomerSettingsContentProps } from './CustomerSettingsView.types';
import { resolveMediaUrl } from '@geeksman/core-ui';
import './CustomerSettingsView.css';

export const CustomerSettingsViewMobile: React.FC<CustomerSettingsContentProps> = ({
  header,
  navigate,
  initials,
  tenantCode,
  selfProfile,
  orgData,
  handleLogout,
}) => {
  return (
    <div className="cust-settings-root">
      {header}

      <div className="cust-settings-scroll" style={{ padding: '12px 12px 96px' }}>
        <div
          className="cust-settings-card cust-settings-user-card"
          style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '12px' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '100%' }}>
            <div className="cust-settings-avatar">
              {selfProfile.photo ? (
                <img
                  src={resolveMediaUrl(selfProfile.photo)}
                  alt={selfProfile.display_name || 'Customer Avatar'}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                initials || <UserIcon size={24} />
              )}
            </div>
            <div className="cust-settings-user-meta">
              <div className="cust-settings-user-name">
                {selfProfile.display_name || 'Customer Account'}
              </div>
              <div className="cust-settings-user-row">
                <Mail size={13} />
                <span className="cust-settings-ellipsis">
                  {selfProfile.email || 'No email attached'}
                </span>
              </div>
              {selfProfile.phone && (
                <div className="cust-settings-user-row">
                  <Phone size={12} />
                  <span>{selfProfile.phone}</span>
                </div>
              )}
              <div className="cust-settings-workspace">Workspace: {tenantCode}</div>
            </div>
          </div>

          <button
            type="button"
            className="cust-settings-edit-btn"
            style={{ width: '100%', minHeight: '44px' }}
            onClick={() => navigate('/agent/my-profile')}
          >
            Edit Profile
          </button>
        </div>

        <div
          className="cust-settings-card cust-settings-agent-row"
          style={{ minHeight: '60px' }}
          onClick={() => navigate('/agent/my-businesses')}
        >
          <div className="cust-settings-agent-left">
            <div className="cust-settings-agent-icon">🏢</div>
            <div>
              <div className="cust-settings-agent-title">
                <span>My Businesses</span>
                <span className="cust-settings-agent-badge">Agent</span>
              </div>
              <div className="cust-settings-sub">
                Primary Contact authority, licenses &amp; team
              </div>
            </div>
          </div>
          <ChevronRight size={20} />
        </div>

        <div className="cust-settings-card cust-settings-group">
          <div className="cust-settings-group-header">
            <Building2 size={15} />
            <span>Organisation &amp; Tax Details</span>
          </div>

          <div className="cust-settings-field-row cust-settings-border-b">
            <div className="cust-settings-field-label">Company Legal Name</div>
            <div className="cust-settings-field-value">
              {orgData.legal_name || 'Not configured'}
            </div>
          </div>

          <div className="cust-settings-field-row cust-settings-border-b">
            <div className="cust-settings-field-label">GSTIN</div>
            <div className="cust-settings-field-value">
              {orgData.gstin || 'Unregistered'}
            </div>
          </div>

          <div className="cust-settings-field-row cust-settings-border-b">
            <div className="cust-settings-field-label">PAN</div>
            <div className="cust-settings-field-value">{orgData.pan || '—'}</div>
          </div>

          <div className="cust-settings-field-row">
            <div className="cust-settings-field-label">Billing Address</div>
            <div className="cust-settings-address-value">
              {orgData.billing_address || 'No billing address specified'}
            </div>
          </div>
        </div>

        <div className="cust-settings-card cust-settings-group">
          <div
            className="cust-settings-nav-row cust-settings-border-b"
            style={{ minHeight: '56px' }}
            onClick={() => navigate('/agent/my-profile')}
          >
            <div className="cust-settings-nav-left">
              <MapPin size={18} />
              <div>
                <div className="cust-settings-nav-title">Delivery Addresses</div>
                <div className="cust-settings-sub">Shipping &amp; warehouse locations</div>
              </div>
            </div>
            <ChevronRight size={18} />
          </div>

          <div
            className="cust-settings-nav-row"
            style={{ minHeight: '56px' }}
            onClick={() => navigate('/agent/my-businesses')}
          >
            <div className="cust-settings-nav-left">
              <Users size={18} />
              <div>
                <div className="cust-settings-nav-title">Authorized Buyers &amp; Team</div>
                <div className="cust-settings-sub">Managed by Primary Contact</div>
              </div>
            </div>
            <ChevronRight size={18} />
          </div>
        </div>

        <div className="cust-settings-card cust-settings-group">
          <div
            className="cust-settings-logout-row"
            style={{ minHeight: '50px' }}
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Log Out of Geeksman Portal</span>
          </div>
        </div>
      </div>
    </div>
  );
};
