import React from 'react';
import type { Role, User } from '../Dashboard';
import '../Dashboard.css';

interface DashboardOverviewSectionProps {
  isSuperAdmin: boolean;
  tenantsCount: number;
  users: User[];
  roles: Role[];
}

export const DashboardOverviewSection: React.FC<DashboardOverviewSectionProps> = ({
  isSuperAdmin,
  tenantsCount,
  users,
  roles,
}) => (
  <div className="dash-shell fade-in">
    <div className="dash-banner">
      <div className="dash-banner-grid" />
      <div className="dash-banner-left">
        <span className="dash-banner-pill">SYSTEM CONSOLE</span>
        <h1 className="dash-banner-title">Welcome to Geeksman OS</h1>
        <p className="dash-banner-sub">
          Manage workspaces, configure custom permission roles, onboard tenants, and control active user directory settings from this centralized dashboard console.
        </p>
      </div>
      <div className="dash-banner-right" />
    </div>

    <div className="dash-metrics-grid">
      <div className="dash-card">
        <div className="dash-card-row">
          <span className="dash-card-label">Active Tenants</span>
          <span className="badge badge-info">Onboarded</span>
        </div>
        <div className="dash-card-value">{isSuperAdmin ? tenantsCount : 1}</div>
        <div className="dash-card-foot">Workspace accounts operational</div>
      </div>

      <div className="dash-card">
        <div className="dash-card-row">
          <span className="dash-card-label">User Directory</span>
          <span className="badge badge-success">
            {users.filter((u) => u.status === 'active').length} Active
          </span>
        </div>
        <div className="dash-card-value">{users.length} Users</div>
        <div className="dash-card-foot">Registered directory accounts</div>
      </div>

      <div className="dash-card">
        <div className="dash-card-row">
          <span className="dash-card-label">Roles Registry</span>
          <span className="badge badge-info">
            {roles.filter((r) => r.is_system_defined).length} System
          </span>
        </div>
        <div className="dash-card-value">{roles.length} Roles</div>
        <div className="dash-card-foot">Defined permission scopes</div>
      </div>

      <div className="dash-card">
        <div className="dash-card-row">
          <span className="dash-card-label">Platform Health</span>
          <span className="badge badge-success">ONLINE</span>
        </div>
        <div className="dash-card-value">99.98%</div>
        <div className="dash-card-foot">Average API Uptime</div>
      </div>
    </div>
  </div>
);
