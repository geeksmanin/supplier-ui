import React from 'react';
import { Button, Column, DataTable } from '@geeksman/core-ui';
import type { Role, User } from './Dashboard';
import type { DashboardViewProps } from './Dashboard.types';
import { UserSetup } from '../UserSetup/UserSetup';
import { RoleSetup } from '../RoleSetup/RoleSetup';
import { TenantsList } from '../Tenants/TenantsList';
import { DashboardOverviewSection } from './sections/DashboardOverviewSection';
import { WorkspaceSettingsSection } from './sections/WorkspaceSettingsSection';
import { ShortcutsSection } from './sections/ShortcutsSection';
import './Dashboard.css';

export const DashboardDesktop: React.FC<DashboardViewProps> = ({
  activeTab,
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
  searchVal,
  setSearchVal,
  pageSize,
  setPageSize,
  currentPage,
  setCurrentPage,
  columnFilters,
  setColumnFilters,
  sortConfig,
  setSortConfig,
  workspaceForm,
  setWorkspaceField,
  staffLogoUploading,
  customerLogoUploading,
  onUploadLogo,
  shortcuts,
  onShortcutChange,
  onResetShortcuts,
  onSaveShortcuts,
  activeKebabUserId,
  setActiveKebabUserId,
  activeKebabRoleId,
  setActiveKebabRoleId,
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

  const startIdx = (currentPage - 1) * pageSize;

  const userColumns: Column<User>[] = [
    { key: 'index', label: '#', width: '60px', render: (_, __, idx) => startIdx + idx + 1 },
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      filterType: 'text',
      filterPlaceholder: 'Filter Name...',
      render: (val, user) => (
        <span className="erp-link" onClick={() => { setEditingUser(user); setUserModalOpen(true); }}>
          {val}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      filterType: 'select',
      filterOptions: [{ label: 'Active', value: 'active' }, { label: 'Inactive', value: 'inactive' }],
      render: (val) => (
        <span className={`badge ${val === 'active' ? 'badge-success' : 'badge-danger'}`}>
          {val === 'active' ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'employee_id',
      label: 'Username',
      filterType: 'text',
      filterPlaceholder: 'Filter User...',
      render: (val, user) => val || user.name.toLowerCase().replace(/\s+/g, ''),
    },
    { key: 'email', label: 'Email ID', textTransformNone: true, sortable: true, filterType: 'text', render: (val) => val || '-' },
    { key: 'phone', label: 'Contact No.', filterType: 'text', render: (val) => val || '-' },
    { key: 'created_at', label: 'Created At', sortable: true, render: (val) => (val ? new Date(val).toLocaleString() : '-') },
    { key: 'created_by', label: 'Created By', filterType: 'text', render: (val) => val?.name || '-' },
    {
      key: 'action',
      label: 'Action',
      align: 'center',
      width: '80px',
      render: (_, user) => (
        <div className="dash-kebab-wrap" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="kebab-btn"
            onClick={() => setActiveKebabUserId(activeKebabUserId === user.id ? null : user.id)}
          >
            ⋮
          </button>
          {activeKebabUserId === user.id && (
            <div className="dash-kebab-menu">
              <div
                className="dash-kebab-item"
                onClick={() => { setActiveKebabUserId(null); setEditingUser(user); setUserModalOpen(true); }}
              >
                Edit Profile
              </div>
              <div
                className="dash-kebab-item"
                onClick={() => { setActiveKebabUserId(null); onToggleUserStatus(user.id); }}
              >
                Toggle Status
              </div>
            </div>
          )}
        </div>
      ),
    },
  ];

  const roleColumns: Column<Role>[] = [
    { key: 'index', label: '#', width: '60px', render: (_, __, idx) => idx + 1 },
    {
      key: 'name',
      label: 'Role Name',
      sortable: true,
      filterType: 'text',
      render: (val, role) => (
        <span className="erp-link" onClick={() => { setEditingRole(role); setRoleModalOpen(true); }}>
          {val}
        </span>
      ),
    },
    {
      key: 'is_system_defined',
      label: 'System Role',
      sortable: true,
      filterType: 'select',
      filterOptions: [{ label: 'System', value: 'true' }, { label: 'Custom', value: 'false' }],
      render: (val) => (
        <span className={`badge ${val ? 'badge-success' : 'badge-info'}`}>{val ? 'System' : 'Custom'}</span>
      ),
    },
    {
      key: 'permissions',
      label: 'Assigned Permissions Scope',
      render: (val: any[] | undefined) => (
        <div className="dash-mobile-actions" style={{ flexWrap: 'wrap', marginTop: 0 }}>
          {val?.slice(0, 4).map((perm, idx) => {
            const p = perm as any;
            const keyStr = p && typeof p === 'object' ? String(p.id || idx) : String(p || idx);
            return (
              <span key={keyStr} className="badge badge-info">
                {getPermissionName(perm)}
              </span>
            );
          })}
          {val && val.length > 4 && <span>+{val.length - 4} more</span>}
        </div>
      ),
    },
    {
      key: 'action',
      label: 'Action',
      align: 'center',
      width: '80px',
      render: (_, role) => (
        <div className="dash-kebab-wrap" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="kebab-btn"
            onClick={() => setActiveKebabRoleId(activeKebabRoleId === role.id ? null : role.id)}
          >
            ⋮
          </button>
          {activeKebabRoleId === role.id && (
            <div className="dash-kebab-menu">
              <div
                className="dash-kebab-item"
                onClick={() => { setActiveKebabRoleId(null); setEditingRole(role); setRoleModalOpen(true); }}
              >
                Edit Permissions
              </div>
            </div>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="dash-shell fade-in">
      {error && <div className="dash-error">{error}</div>}

      {activeTab === 'dashboard' && (
        <DashboardOverviewSection
          isSuperAdmin={isSuperAdmin}
          tenantsCount={tenantsList.length}
          users={users}
          roles={roles}
        />
      )}

      {isSuperAdmin && activeTab === 'super_tenants' && <TenantsList />}

      {activeTab === 'users' && (
        <div>
          <DataTable
            columns={userColumns}
            data={users}
            loading={loading}
            searchVal={searchVal}
            setSearchVal={setSearchVal}
            searchPlaceholder="Search in Name"
            pageSize={pageSize}
            setPageSize={setPageSize}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            totalItems={users.length}
            onExportAll={() => users}
            columnFilters={columnFilters}
            setColumnFilters={setColumnFilters}
            sortConfig={sortConfig}
            setSortConfig={setSortConfig}
            onRefresh={onRefresh}
            onRowClick={(u) => { setEditingUser(u); setUserModalOpen(true); }}
            actionButton={
              <Button type="button" onClick={() => { setEditingUser(null); setUserModalOpen(true); }}>
                + Create User
              </Button>
            }
          />
        </div>
      )}

      {activeTab === 'roles' && (
        <div>
          <DataTable
            columns={roleColumns}
            data={roles}
            loading={loading}
            searchVal={searchVal}
            setSearchVal={setSearchVal}
            searchPlaceholder="Search Role"
            searchShortcutLabel="⌘K"
            pageSize={pageSize}
            setPageSize={setPageSize}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            totalItems={roles.length}
            onExportAll={() => roles}
            onRefresh={onRefresh}
            onRowClick={(r) => { setEditingRole(r); setRoleModalOpen(true); }}
            actionButton={
              <Button type="button" onClick={() => { setEditingRole(null); setRoleModalOpen(true); }}>
                + Add Role
              </Button>
            }
          />
        </div>
      )}

      {activeTab === 'tenant' && tenantInfo && (
        <WorkspaceSettingsSection
          tenantInfo={tenantInfo}
          workspaceForm={workspaceForm}
          setWorkspaceField={setWorkspaceField}
          staffLogoUploading={staffLogoUploading}
          customerLogoUploading={customerLogoUploading}
          loading={loading}
          onUploadLogo={onUploadLogo}
          onUpdateTenant={onUpdateTenant}
        />
      )}

      {activeTab === 'shortcuts' && (
        <ShortcutsSection
          shortcuts={shortcuts}
          onShortcutChange={onShortcutChange}
          onResetShortcuts={onResetShortcuts}
          onSaveShortcuts={onSaveShortcuts}
        />
      )}

      {userModalOpen && (
        <UserSetup
          key={editingUser?.id || 'new-user'}
          user={editingUser}
          rolesList={roles}
          onSave={onSaveUser}
          onClose={() => { setUserModalOpen(false); setEditingUser(null); }}
        />
      )}

      {roleModalOpen && (
        <RoleSetup
          key={editingRole?.id || 'new-role'}
          role={editingRole}
          allPermissions={allPermissions}
          onSave={onSaveRole}
          onClose={() => { setRoleModalOpen(false); setEditingRole(null); }}
        />
      )}
    </div>
  );
};
