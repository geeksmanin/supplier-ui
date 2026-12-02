import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import type { DashboardTabKey, DashboardViewProps } from './Dashboard.types';
import { UserSetup } from '../UserSetup/UserSetup';
import { RoleSetup } from '../RoleSetup/RoleSetup';
import { TenantsList } from '../Tenants/TenantsList';
import './Dashboard.css';

export const DashboardMobile: React.FC<DashboardViewProps> = ({
  activeTab,
  setActiveTab,
  users,
  roles,
  tenantInfo,
  tenantsList,
  isSuperAdmin,
  allPermissions,
  loading,
  error,
  userModalOpen,
  setUserModalOpen,
  editingUser,
  setEditingUser,
  roleModalOpen,
  setRoleModalOpen,
  editingRole,
  setEditingRole,
  onSaveUser,
  onSaveRole,
  onToggleUserStatus,
  onUpdateTenant,
  onRefresh,
  workspaceForm,
  setWorkspaceField,
  shortcuts,
  onShortcutChange,
  onResetShortcuts,
  onSaveShortcuts,
}) => {
  const getPermissionName = (perm: any) => {
    if (!perm) return '';
    const id = typeof perm === 'object' && perm !== null ? perm.id : perm;
    const scope = typeof perm === 'object' && perm !== null ? perm.scope : '';
    const found = allPermissions.find((p) => p.id === id);
    let baseName = '';
    if (found) baseName = found.name;
    else if (typeof perm === 'object' && perm !== null) baseName = perm.display_name || perm.name || perm.id || '';
    else baseName = perm;
    return scope ? `${baseName} (${scope.charAt(0).toUpperCase() + scope.slice(1)})` : baseName;
  };

  return (
    <div className="dash-shell">
      {error && <div className="dash-error">{error}</div>}

      <div className="dash-field">
        <label className="dash-field-label">Console View</label>
        <Select
          value={activeTab}
          onChange={(val) => setActiveTab(val as DashboardTabKey)}
          options={[
            { value: 'dashboard', label: 'Dashboard Overview' },
            ...(isSuperAdmin ? [{ value: 'super_tenants', label: 'Registered Tenants' }] : []),
            { value: 'users', label: 'Users Directory' },
            { value: 'roles', label: 'Roles Registry' },
            { value: 'tenant', label: 'Workspace Settings' },
            { value: 'shortcuts', label: 'Keyboard Shortcuts' },
          ]}
          placeholder="Console View..."
        />
      </div>

      {activeTab === 'dashboard' && (
        <div className="dash-shell">
          <div className="dash-banner" style={{ minHeight: 'auto', padding: '1.25rem' }}>
            <div>
              <h4 className="dash-banner-title" style={{ fontSize: '1.1rem' }}>Geeksman OS</h4>
              <p className="dash-banner-sub">
                Centralized console to manage workspaces, configure permission roles, and track active platform users.
              </p>
            </div>
          </div>

          <div className="dash-mobile-card">
            <div className="dash-field-label">Active Tenants</div>
            <div className="dash-card-value">{isSuperAdmin ? tenantsList.length : 1}</div>
          </div>
          <div className="dash-mobile-card">
            <div className="dash-field-label">Registered Users</div>
            <div className="dash-card-value">{users.length} Users</div>
          </div>
          <div className="dash-mobile-card">
            <div className="dash-field-label">Configured Roles</div>
            <div className="dash-card-value">{roles.length} Roles</div>
          </div>
        </div>
      )}

      {isSuperAdmin && activeTab === 'super_tenants' && <TenantsList />}

      {activeTab === 'users' && (
        <div>
          <div className="dash-mobile-header">
            <h3>Users</h3>
            <div className="dash-mobile-actions">
              <Button type="button" onClick={onRefresh} variant="secondary">Sync</Button>
              <Button type="button" onClick={() => { setEditingUser(null); setUserModalOpen(true); }}>Add</Button>
            </div>
          </div>
          {users.map((user) => (
            <div key={user.id} className="dash-mobile-card">
              <div className="dash-mobile-header">
                <strong>{user.name}</strong>
                <span className={`badge ${user.status === 'active' ? 'badge-success' : 'badge-danger'}`}>{user.status}</span>
              </div>
              <div className="dash-subtext">Email: {user.email}</div>
              <div className="dash-subtext">Phone: {user.phone}</div>
              <div className="dash-mobile-actions">
                <Button type="button" onClick={() => onToggleUserStatus(user.id)} variant="secondary" style={{ flex: 1 }}>
                  Toggle Status
                </Button>
                <Button type="button" onClick={() => { setEditingUser(user); setUserModalOpen(true); }} style={{ flex: 1 }}>
                  Edit Profile
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'roles' && (
        <div>
          <div className="dash-mobile-header">
            <h3>Roles</h3>
            <div className="dash-mobile-actions">
              <Button type="button" onClick={onRefresh} variant="secondary">Sync</Button>
              <Button type="button" onClick={() => { setEditingRole(null); setRoleModalOpen(true); }}>Add</Button>
            </div>
          </div>
          {roles.map((role) => (
            <div key={role.id} className="dash-mobile-card">
              <div className="dash-mobile-header">
                <strong>{role.name}</strong>
                {role.is_system_defined && <span className="badge badge-info">SYS</span>}
              </div>
              <div className="dash-mobile-actions" style={{ flexWrap: 'wrap' }}>
                {role.permissions?.map((permId, idx) => {
                  const p = permId as any;
                  const keyStr = p && typeof p === 'object' ? String(p.id || idx) : String(p || idx);
                  return (
                    <span key={keyStr} className="badge badge-info">{getPermissionName(permId)}</span>
                  );
                })}
              </div>
              <Button type="button" onClick={() => { setEditingRole(role); setRoleModalOpen(true); }} variant="ghost">
                Edit Permissions
              </Button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'tenant' && tenantInfo && (
        <div className="dash-mobile-card">
          <h3>Workspace Details</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdateTenant();
            }}
            className="dash-shell"
          >
            <div className="dash-field">
              <label className="dash-field-label">Display Name</label>
              <input
                type="text"
                value={workspaceForm.name}
                onChange={(e) => setWorkspaceField('name', e.target.value)}
                className="dash-input"
                required
              />
            </div>
            <div className="dash-field">
              <label className="dash-field-label">Phone</label>
              <input
                type="text"
                value={workspaceForm.phone}
                onChange={(e) => setWorkspaceField('phone', e.target.value)}
                className="dash-input"
                required
              />
            </div>
            <div className="dash-field">
              <label className="dash-field-label">Email</label>
              <input
                type="email"
                value={workspaceForm.email}
                onChange={(e) => setWorkspaceField('email', e.target.value)}
                className="dash-input"
                required
              />
            </div>
            <Button type="submit" isLoading={loading}>Save Parameters</Button>
          </form>
        </div>
      )}

      {activeTab === 'shortcuts' && (
        <div className="dash-shell">
          <h3>Keyboard Shortcuts</h3>
          {[
            { key: 'saveForm', label: 'Save / Submit Form' },
            { key: 'cancelForm', label: 'Cancel Form / Go Back' },
            { key: 'newItem', label: 'Create New Entry' },
            { key: 'focusSearch', label: 'Focus List Search' },
            { key: 'addLine', label: 'Add Line Item' },
          ].map((act) => (
            <div key={act.key} className="dash-mobile-card">
              <div className="dash-field-label">{act.label}</div>
              <input
                type="text"
                value={shortcuts[act.key] || ''}
                placeholder="Tap and press keys..."
                readOnly
                className="dash-shortcut-input"
                style={{ width: '100%' }}
                onKeyDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return;
                  const parts: string[] = [];
                  if (e.ctrlKey) parts.push('ctrl');
                  if (e.altKey) parts.push('alt');
                  if (e.shiftKey) parts.push('shift');
                  if (e.metaKey) parts.push('meta');
                  parts.push(e.key === ' ' ? 'space' : e.key.toLowerCase());
                  onShortcutChange(act.key, parts.join('+'));
                }}
              />
            </div>
          ))}
          <div className="dash-mobile-actions">
            <Button type="button" variant="secondary" style={{ flex: 1 }} onClick={onResetShortcuts}>
              Reset
            </Button>
            <Button type="button" style={{ flex: 1 }} onClick={onSaveShortcuts}>
              Save
            </Button>
          </div>
        </div>
      )}

      {userModalOpen && (
        <UserSetup
          key={editingUser?.id || 'new-user-m'}
          user={editingUser}
          rolesList={roles}
          onSave={onSaveUser}
          onClose={() => { setUserModalOpen(false); setEditingUser(null); }}
        />
      )}

      {roleModalOpen && (
        <RoleSetup
          key={editingRole?.id || 'new-role-m'}
          role={editingRole}
          allPermissions={allPermissions}
          onSave={onSaveRole}
          onClose={() => { setRoleModalOpen(false); setEditingRole(null); }}
        />
      )}
    </div>
  );
};
