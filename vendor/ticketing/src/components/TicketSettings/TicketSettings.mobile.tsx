import React from 'react';
import { Button, ConfirmModal, EditIcon, DeleteIcon } from '@geeksman/core-ui';
import { TicketSettingsProps, TicketingAssignmentRule } from './TicketSettings.types';
import { TicketSettingsRuleModalMobile } from './TicketSettingsRuleModal.mobile';

export const TicketSettingsMobile: React.FC<TicketSettingsProps> = ({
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
      return staff ? `👤 ${staff.name || staff.username}` : 'Unknown Staff';
    }
    const team = hrTeams.find((t) => t.id === rule.target_team_id);
    const algo = supportedAlgorithms.find((a) => a.code === rule.routing_algorithm);
    const algoStr = algo ? algo.name : (rule.routing_algorithm || 'Round-Robin');
    return team ? `👥 ${team.name} (${algoStr})` : 'Unknown Team';
  };

  // Map options for Select components
  const targetTypeOptions = [
    { label: 'HR Team', value: 'team' },
    { label: 'Individual Staff', value: 'staff' },
  ];

  const hrTeamOptions = hrTeams.map((team) => ({
    label: team.name,
    value: team.id,
  }));

  const staffOptions = staffMembers.map((member) => ({
    label: member.name || member.username || 'Unnamed Staff',
    value: member.id,
  }));

  const algoOptions = supportedAlgorithms.map((algo) => ({
    label: algo.name,
    value: algo.code,
  }));

  const conditionOperatorOptions = [
    { label: '=', value: '=' },
    { label: 'contains', value: 'contains' },
  ];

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

  const levelValueOptions = (supportLevels || []).map((lvl) => ({
    label: `${lvl.code} - ${lvl.name}`,
    value: lvl.code,
  }));

  const queryTypeValueOptions = (queryTypes || []).map(qt => ({
    label: qt.name,
    value: qt.id,
  }));

  const subqueryTypeValueOptions = (queryTypes || []).flatMap(qt =>
    (qt.subqueries || []).map(sq => ({
      label: `${sq.name} (${qt.name})`,
      value: sq.id,
    }))
  );

  const orgValueOptions = organisations.map(org => ({
    label: org.name,
    value: org.id
  }));

  const variantValueOptions = variants.map(v => ({
    label: v.sku ? `${v.name} (${v.sku})` : v.name,
    value: v.id
  }));

  return (
    <div style={{ padding: '1rem', minHeight: 'calc(100vh - 60px)', display: 'flex', flexDirection: 'column', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#111827', margin: 0 }}>Ticket Routing</h1>
          <p style={{ color: '#6b7280', fontSize: '0.8rem', marginTop: '0.2rem', margin: 0 }}>
            Configure priority-based routing engines.
          </p>
        </div>
        <Button
          onClick={handleOpenCreate}
          variant="primary"
          style={{ fontSize: '0.85rem', padding: '0.5rem 0.8rem' }}
        >
          + Add
        </Button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid #e5e7eb', marginBottom: '1rem' }}>
        <button
          onClick={() => setActiveTab('list')}
          style={{
            flex: 1,
            padding: '0.6rem 0.5rem',
            border: 'none',
            background: 'none',
            fontSize: '0.85rem',
            fontWeight: 600,
            cursor: 'pointer',
            color: activeTab === 'list' ? '#3b82f6' : '#6b7280',
            borderBottom: activeTab === 'list' ? '2px solid #3b82f6' : '2px solid transparent',
          }}
        >
          📋 List
        </button>
        <button
          onClick={() => setActiveTab('tree')}
          style={{
            flex: 1,
            padding: '0.6rem 0.5rem',
            border: 'none',
            background: 'none',
            fontSize: '0.85rem',
            fontWeight: 600,
            cursor: 'pointer',
            color: activeTab === 'tree' ? '#3b82f6' : '#6b7280',
            borderBottom: activeTab === 'tree' ? '2px solid #3b82f6' : '2px solid transparent',
          }}
        >
          🌲 Tree
        </button>
      </div>

      <datalist id="fields-datalist-mobile">
        <option value="status" />
        <option value="title" />
        <option value="description" />
      </datalist>
      <datalist id="values-datalist-mobile">
        <option value="open" />
        <option value="in_progress" />
        <option value="resolved" />
        <option value="critical" />
        <option value="billing" />
      </datalist>

      {loading ? (
        <div className="animate-pulse" style={{ height: '72px', borderRadius: '8px', backgroundColor: '#e2e8f0' }} />
      ) : rules.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '2rem 1rem',
          backgroundColor: '#f9fafb',
          borderRadius: '8px',
          border: '1px dashed #e5e7eb',
          color: '#6b7280'
        }}>
          <p style={{ fontSize: '0.85rem' }}>No rules configured.</p>
        </div>
      ) : activeTab === 'list' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {rules.map((rule) => {
            let parsedConds: any[] = [];
            try {
              parsedConds = JSON.parse(rule.conditions_json);
            } catch (e) {}

            return (
              <div key={rule.id} style={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '0.85rem', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, backgroundColor: '#f3f4f6', padding: '0.15rem 0.4rem', borderRadius: '4px', color: '#374151' }}>
                    Priority: {rule.rule_priority}
                  </span>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button onClick={() => handleOpenEdit(rule)} style={{ border: 'none', background: 'none', color: '#4b5563', padding: 0 }}><EditIcon width={16} height={16} /></button>
                    <button onClick={() => setDeleteConfirmId(rule.id)} style={{ border: 'none', background: 'none', color: '#ef4444', padding: 0 }}><DeleteIcon width={16} height={16} /></button>
                  </div>
                </div>
                <div style={{ fontSize: '0.85rem', color: '#4b5563', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 600 }}>Assign to:</span> {getTargetName(rule)}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                  {parsedConds.map((cond, idx) => (
                    <span key={idx} style={{ backgroundColor: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', fontSize: '0.75rem', padding: '0.15rem 0.3rem', borderRadius: '4px' }}>
                      {cond.field} {cond.operator} "{cond.value}"
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Vertical priority flow for Mobile */
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '1rem 0' }}>
          <div style={{ backgroundColor: '#fff', padding: '0.5rem 1rem', borderRadius: '20px', border: '1px solid #e5e7eb', fontSize: '0.8rem', fontWeight: 600 }}>
            📥 New Ticket
          </div>
          <div style={{ width: '2px', height: '12px', backgroundColor: '#d1d5db' }}></div>
          {rules.map((rule) => {
            let parsedConds: any[] = [];
            try {
              parsedConds = JSON.parse(rule.conditions_json);
            } catch (e) {}

            return (
              <React.Fragment key={rule.id}>
                <div style={{ width: '100%', backgroundColor: '#fff', border: '1px solid #3b82f6', borderRadius: '8px', padding: '0.75rem', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#3b82f6', marginBottom: '0.25rem' }}>
                    PRIORITY {rule.rule_priority} MATCH:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginBottom: '0.5rem' }}>
                    {parsedConds.map((cond, idx) => (
                      <span key={idx} style={{ backgroundColor: '#eff6ff', color: '#1d4ed8', fontSize: '0.7er', padding: '0.1rem 0.3rem', borderRadius: '3px' }}>
                        {cond.field} {cond.operator} "{cond.value}"
                      </span>
                    ))}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#047857', borderTop: '1px dashed #e5e7eb', paddingTop: '0.4rem', marginTop: '0.4rem' }}>
                    🟢 YES: {getTargetName(rule)}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ color: '#ef4444', fontSize: '0.7rem', fontWeight: 700 }}>NO</div>
                  <div style={{ width: '2px', height: '12px', backgroundColor: '#ef4444' }}></div>
                </div>
              </React.Fragment>
            );
          })}
          <div style={{ backgroundColor: '#f3f4f6', padding: '0.5rem 1rem', borderRadius: '8px', fontSize: '0.8rem', color: '#6b7280' }}>
            ❌ Unassigned Queue
          </div>
        </div>
      )}

      <TicketSettingsRuleModalMobile
        showModal={showModal}
        setShowModal={setShowModal}
        editingId={editingId}
        rulePriority={rulePriority}
        setRulePriority={setRulePriority}
        targetType={targetType}
        setTargetType={setTargetType}
        targetTeamId={targetTeamId}
        setTargetTeamId={setTargetTeamId}
        targetStaffId={targetStaffId}
        setTargetStaffId={setTargetStaffId}
        routingAlgorithm={routingAlgorithm}
        setRoutingAlgorithm={setRoutingAlgorithm}
        conditions={conditions}
        addCondition={addCondition}
        removeCondition={removeCondition}
        updateCondition={updateCondition}
        handleSubmit={handleSubmit}
        targetTypeOptions={targetTypeOptions}
        hrTeamOptions={hrTeamOptions}
        staffOptions={staffOptions}
        algoOptions={algoOptions}
        fieldOptions={fieldOptions}
        conditionOperatorOptions={conditionOperatorOptions}
        statusValueOptions={statusValueOptions}
        orgValueOptions={orgValueOptions}
        variantValueOptions={variantValueOptions}
        queryTypeValueOptions={queryTypeValueOptions}
        subqueryTypeValueOptions={subqueryTypeValueOptions}
        levelValueOptions={levelValueOptions}
        organisations={organisations}
        variants={variants}
        onRefreshHRTeams={onRefreshHRTeams}
        onRefreshStaff={onRefreshStaff}
        onRefreshOrganisations={onRefreshOrganisations}
        onRefreshVariants={onRefreshVariants}
        onRefreshQueryTypes={onRefreshQueryTypes}
      />

      <ConfirmModal
        isOpen={deleteConfirmId !== null}
        title="Confirm Deletion"
        message="Delete this rule?"
        confirmText="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirmId(null)}
      />
    </div>
  );
};
