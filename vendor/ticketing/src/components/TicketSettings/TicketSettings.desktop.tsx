import React from 'react';
import { Button, ConfirmModal, EditIcon, DeleteIcon, DataTable, Column, AlignLeftIcon, LayersIcon } from '@geeksman/core-ui';
import { User, Users, Plus } from 'lucide-react';
import { TicketSettingsProps, TicketingAssignmentRule } from './TicketSettings';
import { TicketRuleFormDesktop } from './TicketRuleForm.desktop';
import { TicketRuleTreeFlow } from './TicketRuleTreeFlow';

export const TicketSettingsDesktop: React.FC<TicketSettingsProps> = ({
  organisations,
  variants,
  rules,
  hrTeams,
  loading,
  showModal,
  setShowModal,
  deleteConfirmId,
  setDeleteConfirmId,
  editingId,
  rulePriority,
  setRulePriority,
  targetType,
  setTargetType,
  targetTeamId,
  setTargetTeamId,
  targetStaffId,
  setTargetStaffId,
  routingAlgorithm,
  setRoutingAlgorithm,
  activeTab,
  setActiveTab,
  supportedAlgorithms,
  searchVal,
  setSearchVal,
  pageSize,
  setPageSize,
  currentPage,
  setCurrentPage,
  conditions,
  handleOpenCreate,
  handleOpenEdit,
  handleSubmit,
  confirmDelete,
  addCondition,
  removeCondition,
  updateCondition,
  staffMembers,
  onRefreshHRTeams,
  onRefreshStaff,
  onRefreshOrganisations,
  onRefreshVariants,
  queryTypes = [],
  supportLevels = [],
  onRefreshQueryTypes,
}) => {
  const getTargetName = (rule: TicketingAssignmentRule) => {
    if (rule.target_staff_id) {
      const staff = staffMembers.find((s) => s.id === rule.target_staff_id);
      return staff ? (staff.name || staff.username || 'Unnamed Staff') : 'Unknown Staff';
    }
    const team = hrTeams.find((t) => t.id === rule.target_team_id);
    const algo = supportedAlgorithms.find((a) => a.code === rule.routing_algorithm);
    const algoStr = algo ? algo.name : (rule.routing_algorithm || 'Round-Robin');
    return team ? `${team.name} (${algoStr})` : 'Unknown Team';
  };

  const formatFieldLabel = (field: string) => {
    switch (field) {
      case 'query_type_id':
      case 'query_type': return 'Query Type';
      case 'subquery_type_id':
      case 'subquery_type': return 'Subquery Type';
      case 'support_level_id':
      case 'support_level': return 'Support Level';
      case 'organisation_id':
      case 'customer_id': return 'Organisation';
      case 'variant_id':
      case 'product_id': return 'Product / Variant';
      case 'organisation_pincode': return 'Pincode';
      default: return field.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
    }
  };

  const getConditionValueLabel = (field: string, value: string) => {
    if (field === 'query_type_id' || field === 'query_type') {
      const qt = queryTypes.find((q) => q.id === value);
      if (qt) return qt.name;
    }
    if (field === 'subquery_type_id' || field === 'subquery_type') {
      for (const qt of queryTypes) {
        const sq = (qt.subqueries || []).find((s) => s.id === value);
        if (sq) return sq.name;
      }
    }
    if (field === 'organisation_id' || field === 'customer_id') {
      const org = organisations.find((o) => o.id === value);
      if (org) return org.name;
    }
    if (field === 'variant_id' || field === 'product_id') {
      const v = variants.find((vr) => vr.id === value);
      if (v) return v.name;
    }
    return value;
  };

  const columns: Column<TicketingAssignmentRule>[] = [
    {
      key: 'rule_priority',
      label: 'Priority',
      sortable: true,
      width: '120px',
      render: (val) => <span style={{ fontWeight: 700, color: '#0f172a' }}>{val}</span>,
    },
    {
      key: 'conditions_json',
      label: 'Conditions',
      render: (val) => {
        let parsedConds: any[] = [];
        try { parsedConds = JSON.parse(val); } catch { /* ignore */ }
        if (parsedConds.length === 0) {
          return <span style={{ color: '#94a3b8', fontSize: '0.85rem', fontStyle: 'italic' }}>Always applies</span>;
        }
        return (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {parsedConds.map((cond, idx) => (
              <span key={idx} style={{ backgroundColor: '#eff6ff', color: '#1d4ed8', padding: '3px 8px', borderRadius: '6px', fontSize: '0.8rem', border: '1px solid #bfdbfe', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ fontWeight: 600, color: '#1e40af' }}>{formatFieldLabel(cond.field)}</span>
                <span style={{ color: '#64748b', fontSize: '0.75rem' }}>{cond.operator}</span>
                <code style={{ fontWeight: 600, color: '#0f172a', backgroundColor: '#ffffff', padding: '1px 5px', borderRadius: '4px', border: '1px solid #dbeafe' }}>
                  &quot;{getConditionValueLabel(cond.field, cond.value)}&quot;
                </code>
              </span>
            ))}
          </div>
        );
      },
    },
    {
      key: 'target',
      label: 'Target Assignment',
      render: (_, row) => {
        if (row.target_staff_id) {
          const staff = staffMembers.find((s) => s.id === row.target_staff_id);
          const name = staff ? (staff.name || staff.username) : 'Unknown Staff';
          return (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '24px', height: '24px', borderRadius: '6px', backgroundColor: '#eff6ff', color: '#2563eb', border: '1px solid #dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <User size={13} />
              </span>
              <span style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.88rem' }}>{name}</span>
              <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', backgroundColor: '#f1f5f9', padding: '1px 6px', borderRadius: '4px' }}>Staff</span>
            </div>
          );
        }
        const team = hrTeams.find((t) => t.id === row.target_team_id);
        const algo = supportedAlgorithms.find((a) => a.code === row.routing_algorithm);
        const algoStr = algo ? algo.name : (row.routing_algorithm || 'Round-Robin');
        const teamName = team ? team.name : 'Unknown Team';
        return (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '24px', height: '24px', borderRadius: '6px', backgroundColor: '#f5f3ff', color: '#7c3aed', border: '1px solid #ddd6fe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Users size={13} />
            </span>
            <span style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.88rem' }}>{teamName}</span>
            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#6d28d9', backgroundColor: '#ede9fe', padding: '1px 6px', borderRadius: '4px' }}>{algoStr}</span>
          </div>
        );
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'center',
      width: '120px',
      render: (_, row) => (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem' }} onClick={(e) => e.stopPropagation()}>
          <button onClick={() => handleOpenEdit(row)} style={{ border: 'none', background: 'none', color: '#4b5563', cursor: 'pointer', padding: 0 }} title="Edit">
            <EditIcon width={16} height={16} />
          </button>
          <button onClick={() => setDeleteConfirmId(row.id)} style={{ border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer', padding: 0 }} title="Delete">
            <DeleteIcon width={16} height={16} />
          </button>
        </div>
      ),
    },
  ];

  const hrTeamOptions = hrTeams.map((team) => ({ label: team.name, value: team.id }));
  const staffOptions = staffMembers.map((member) => ({ label: member.name || member.username || 'Unnamed Staff', value: member.id }));
  const algoOptions = supportedAlgorithms.map((algo) => ({ label: algo.name, value: algo.code }));
  const conditionOperatorOptions = [{ label: '=', value: '=' }, { label: 'contains', value: 'contains' }];
  const fieldOptions = [
    { label: 'Status', value: 'status' },
    { label: 'Title', value: 'title' },
    { label: 'Description', value: 'description' },
    { label: 'Organisation', value: 'organisation_id' },
    { label: 'Product Variant', value: 'variant_id' },
    { label: 'Query Type', value: 'query_type_id' },
    { label: 'Subquery Type', value: 'subquery_type_id' },
    { label: 'Query Level', value: 'level' },
  ];
  const statusValueOptions = [
    { label: 'Open', value: 'open' },
    { label: 'Pending', value: 'pending' },
    { label: 'In Progress', value: 'in_progress' },
    { label: 'Resolved', value: 'resolved' },
    { label: 'Closed', value: 'closed' },
  ];
  const levelValueOptions = (supportLevels || []).map((lvl) => ({ label: `${lvl.code} - ${lvl.name}`, value: lvl.code }));
  const queryTypeValueOptions = (queryTypes || []).map((qt) => ({ label: qt.name, value: qt.id }));
  const subqueryTypeValueOptions = (queryTypes || []).flatMap((qt) => (qt.subqueries || []).map((sq) => ({ label: `${sq.name} (${qt.name})`, value: sq.id })));
  const orgValueOptions = organisations.map((org) => ({ label: org.name, value: org.id }));
  const variantValueOptions = variants.map((v) => ({ label: v.sku ? `${v.name} (${v.sku})` : v.name, value: v.id }));

  if (showModal) {
    const selectedStaffName = staffMembers.find((s) => s.id === targetStaffId)?.name || 'Unassigned Staff';
    const selectedTeamName = hrTeams.find((t) => t.id === targetTeamId)?.name || 'Unassigned Team';
    const selectedAlgoName = supportedAlgorithms.find((a) => a.code === routingAlgorithm)?.name || routingAlgorithm || 'Round-Robin';

    return (
      <TicketRuleFormDesktop
        editingId={editingId}
        rulePriority={rulePriority}
        setRulePriority={setRulePriority}
        setShowModal={setShowModal}
        handleSubmit={handleSubmit}
        conditions={conditions}
        addCondition={addCondition}
        removeCondition={removeCondition}
        updateCondition={updateCondition}
        fieldOptions={fieldOptions}
        conditionOperatorOptions={conditionOperatorOptions}
        statusValueOptions={statusValueOptions}
        levelValueOptions={levelValueOptions}
        queryTypeValueOptions={queryTypeValueOptions}
        subqueryTypeValueOptions={subqueryTypeValueOptions}
        orgValueOptions={orgValueOptions}
        variantValueOptions={variantValueOptions}
        organisations={organisations}
        variants={variants}
        onRefreshQueryTypes={onRefreshQueryTypes}
        onRefreshOrganisations={onRefreshOrganisations}
        onRefreshVariants={onRefreshVariants}
        targetType={targetType}
        setTargetType={setTargetType}
        targetStaffId={targetStaffId}
        setTargetStaffId={setTargetStaffId}
        targetTeamId={targetTeamId}
        setTargetTeamId={setTargetTeamId}
        routingAlgorithm={routingAlgorithm}
        setRoutingAlgorithm={setRoutingAlgorithm}
        staffOptions={staffOptions}
        hrTeamOptions={hrTeamOptions}
        algoOptions={algoOptions}
        onRefreshStaff={onRefreshStaff}
        onRefreshHRTeams={onRefreshHRTeams}
        formatFieldLabel={formatFieldLabel}
        getConditionValueLabel={getConditionValueLabel}
        selectedStaffName={selectedStaffName}
        selectedTeamName={selectedTeamName}
        selectedAlgoName={selectedAlgoName}
      />
    );
  }

  return (
    <div style={{ width: '100%', boxSizing: 'border-box', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', marginBottom: '1.25rem', paddingBottom: '0.25rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={() => setActiveTab('list')} style={subTabStyle(activeTab === 'list')}>
            <AlignLeftIcon size={15} /> Rules List
          </button>
          <button onClick={() => setActiveTab('tree')} style={subTabStyle(activeTab === 'tree')}>
            <LayersIcon size={15} /> Priority Tree Flow
          </button>
        </div>

        <Button onClick={handleOpenCreate} variant="primary" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1rem', fontSize: '0.85rem', boxShadow: '0 2px 4px rgba(37, 99, 235, 0.12)' }}>
          <Plus size={15} /> Create Assignment Rule
        </Button>
      </div>

      {activeTab === 'list' ? (
        <DataTable
          columns={columns}
          data={rules}
          searchVal={searchVal}
          setSearchVal={setSearchVal}
          searchPlaceholder="Search assignment rules..."
          pageSize={pageSize}
          setPageSize={setPageSize}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalItems={rules.length}
          loading={loading}
          onRowClick={(row) => handleOpenEdit(row)}
        />
      ) : (
        <TicketRuleTreeFlow rules={rules} getTargetName={getTargetName} />
      )}

      <ConfirmModal
        isOpen={deleteConfirmId !== null}
        title="Confirm Deletion"
        message="Are you sure you want to delete this ticket assignment rule?"
        confirmText="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirmId(null)}
      />
    </div>
  );
};

const subTabStyle = (active: boolean): React.CSSProperties => ({
  padding: '0.55rem 0.95rem',
  border: 'none',
  background: 'none',
  fontSize: '0.9rem',
  fontWeight: 600,
  cursor: 'pointer',
  color: active ? '#2563eb' : '#64748b',
  borderBottom: active ? '2.5px solid #2563eb' : '2.5px solid transparent',
  display: 'flex',
  alignItems: 'center',
  gap: '0.45rem',
  marginBottom: '-5px',
});
