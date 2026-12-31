import React from 'react';
import { Button, DataTable, ConfirmModal, Select } from '@geeksman/core-ui';
import { useTicketList } from './useTicketList';
import { createTicketListColumns } from './ticketListColumns';

export const TicketList: React.FC = () => {
  const {
    tickets,
    loading,
    error,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    searchQuery,
    setSearchQuery,
    assignmentStatus,
    setAssignmentStatus,
    columnFilters,
    setColumnFilters,
    isConfirmOpen,
    fetchTickets,
    handleOpenCreate,
    handleOpenEdit,
    handleOpenView,
    handleDeleteClick,
    handleConfirmDelete,
    handleCancelDelete,
  } = useTicketList();

  const columns = createTicketListColumns({
    currentPage,
    pageSize,
    onView: handleOpenView,
    onEdit: handleOpenEdit,
    onDelete: handleDeleteClick,
  });

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, fontFamily: 'Outfit, sans-serif' }}>Tickets</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', margin: '0.25rem 0 0' }}>
            Tenant: {localStorage.getItem('tenant_code') || '—'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <Select
            value={assignmentStatus}
            onChange={(v) => setAssignmentStatus(v as string)}
            options={[
              { value: 'all', label: 'All Assignments' },
              { value: 'unassigned_admin', label: 'Unassigned (Admin)' },
              { value: 'unassigned_manager', label: 'Unassigned (Team Manager)' },
              { value: 'assigned_to_me', label: 'Assigned to Me' },
              { value: 'assigned_to_my_team', label: 'Assigned to My Team(s)' },
            ]}
          />
          <Button onClick={handleOpenCreate}>+ New ticket</Button>
        </div>
      </div>

      {error && (
        <div style={{ padding: '1rem', marginBottom: '1rem', backgroundColor: '#fef2f2', color: 'var(--danger)', borderRadius: 'var(--radius-md)' }}>
          {error}
        </div>
      )}

      <DataTable
        columns={columns}
        data={tickets}
        searchVal={searchQuery}
        setSearchVal={setSearchQuery}
        searchPlaceholder="Search tickets..."
        pageSize={pageSize}
        setPageSize={setPageSize}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalItems={tickets.length}
        onRefresh={fetchTickets}
        loading={loading}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        onRowClick={handleOpenView}
      />

      <ConfirmModal
        isOpen={isConfirmOpen}
        title="Delete Ticket"
        message="Are you sure you want to delete this ticket? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
};
