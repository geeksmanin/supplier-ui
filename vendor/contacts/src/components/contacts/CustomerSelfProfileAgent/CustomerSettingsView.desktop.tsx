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

export const CustomerSettingsViewDesktop: React.FC<CustomerSettingsContentProps> = ({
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

      <div className="cust-settings-scroll">
        <div className="cust-settings-card cust-settings-user-card">
          <div className="cust-settings-avatar">
            {selfProfile.photo ? (
              <img
                src={resolveMediaUrl(selfProfile.photo)}
                alt={selfProfile.display_name || 'Customer Avatar'}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              initials || <UserIcon size={26} />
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

          <button
            type="button"
            className="cust-settings-edit-btn"
            onClick={() => navigate('/agent/my-profile')}
          >
            Edit Profile
          </button>
        </div>

        <div
          className="cust-settings-card cust-settings-agent-row"
          onClick={() => navigate('/agent/my-businesses')}
        >
          <div className="cust-settings-agent-left">
            <div className="cust-settings-agent-icon">🏢</div>
            <div>
              <div className="cust-settings-agent-title">
                <span>My Businesses</span>
                <span className="cust-settings-agent-badge">Active Agent</span>
              </div>
              <div className="cust-settings-sub">
                Switch entities, Primary Contact authority, licenses &amp; team members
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

          <div className="cust-settings-two-col cust-settings-border-b">
            <div className="cust-settings-field-row cust-settings-border-r">
              <div className="cust-settings-field-label">GSTIN</div>
              <div className="cust-settings-field-value">
                {orgData.gstin || 'Unregistered'}
              </div>
            </div>
            <div className="cust-settings-field-row">
              <div className="cust-settings-field-label">PAN</div>
              <div className="cust-settings-field-value">{orgData.pan || '—'}</div>
            </div>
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
            onClick={() => navigate('/agent/my-profile')}
          >
            <div className="cust-settings-nav-left">
              <MapPin size={18} />
              <div>
                <div className="cust-settings-nav-title">Delivery Addresses</div>
                <div className="cust-settings-sub">Default shipping &amp; warehouse locations</div>
              </div>
            </div>
            <ChevronRight size={18} />
          </div>

          <div
            className="cust-settings-nav-row"
            onClick={() => navigate('/agent/my-businesses')}
          >
            <div className="cust-settings-nav-left">
              <Users size={18} />
              <div>
                <div className="cust-settings-nav-title">Authorized Buyers &amp; Primary Contact</div>
                <div className="cust-settings-sub">Managed by the Organisation&apos;s Primary Contact</div>
              </div>
            </div>
            <ChevronRight size={18} />
          </div>
        </div>

        <div className="cust-settings-card cust-settings-group">
          <div className="cust-settings-logout-row" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Log Out of Geeksman Portal</span>
          </div>
        </div>

        <div className="cust-settings-footer">
          Geeksman Customer Portal · Enterprise Edition
        </div>
      </div>
    </div>
  );
};
