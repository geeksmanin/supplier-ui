import React from 'react';
import { Button, ConfirmModal, EditIcon, DeleteIcon, Select } from '@geeksman/core-ui';
import { TicketSettingsProps, TicketingAssignmentRule } from './TicketSettings';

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
        <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>Loading...</div>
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

      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#fff', borderRadius: '8px', padding: '1rem', width: '90%', maxHeight: '90%', overflowY: 'auto' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0' }}>
              {editingId ? 'Edit Rule' : 'Create Rule'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#374151', marginBottom: '0.2rem' }}>Priority</label>
                  <input
                    type="number"
                    value={rulePriority}
                    onChange={(e) => setRulePriority(Number(e.target.value))}
                    style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #d1d5db', boxSizing: 'border-box' }}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#374151', marginBottom: '0.2rem' }}>Assignment Type</label>
                  <Select
                    value={targetType}
                    onChange={(val) => setTargetType(val as 'team' | 'staff')}
                    options={targetTypeOptions}
                  />
                </div>
                {targetType === 'team' ? (
                  <>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#374151', marginBottom: '0.2rem' }}>Target Team</label>
                      <Select
                        value={targetTeamId}
                        onChange={(val) => setTargetTeamId(String(val))}
                        options={hrTeamOptions}
                        placeholder="Select Team"
                        onRefresh={onRefreshHRTeams}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#374151', marginBottom: '0.2rem' }}>Routing Algorithm</label>
                      <Select
                        value={routingAlgorithm}
                        onChange={(val) => setRoutingAlgorithm(String(val))}
                        options={algoOptions}
                      />
                    </div>
                  </>
                ) : (
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#374151', marginBottom: '0.2rem' }}>Target Staff</label>
                    <Select
                      value={targetStaffId}
                      onChange={(val) => setTargetStaffId(String(val))}
                      options={staffOptions}
                      placeholder="Select Staff"
                      onRefresh={onRefreshStaff}
                    />
                  </div>
                )}
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#374151' }}>Conditions</label>
                  <Button type="button" onClick={addCondition} style={{ fontSize: '0.7rem', padding: '0.2rem 0.4rem' }}>+ Add</Button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {conditions.map((cond, idx) => (
                    <div key={(cond as any).id || `cond_${cond.field}_${idx}`} style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                      <div style={{ flex: 1 }}>
                        <Select
                          value={(cond.field === 'organisation_pincode' || cond.field === 'organisation_id') ? 'organisation_id' : cond.field}
                          onChange={(val) => {
                            const nextField = String(val);
                            updateCondition(idx, 'field', nextField);
                            if (nextField === 'status') {
                              updateCondition(idx, 'value', 'open');
                            } else if (nextField === 'level') {
                              updateCondition(idx, 'value', levelValueOptions[0]?.value || '');
                            } else if (nextField === 'query_type_id') {
                              updateCondition(idx, 'value', queryTypeValueOptions[0]?.value || '');
                            } else if (nextField === 'subquery_type_id') {
                              updateCondition(idx, 'value', subqueryTypeValueOptions[0]?.value || '');
                            } else if (nextField === 'organisation_id') {
                              if (organisations.length > 0) {
                                updateCondition(idx, 'value', organisations[0].id);
                              } else {
                                updateCondition(idx, 'value', '');
                              }
                            } else if (nextField === 'variant_id' && variants.length > 0) {
                              updateCondition(idx, 'value', variants[0].id);
                            } else {
                              updateCondition(idx, 'value', '');
                            }
                          }}
                          options={fieldOptions}
                        />
                      </div>
                      {(cond.field === 'organisation_id' || cond.field === 'organisation_pincode') && (
                        <div style={{ flex: 0.7 }}>
                          <Select
                            value={cond.field === 'organisation_pincode' ? 'pincode' : 'id'}
                            onChange={(val) => {
                              const matchType = String(val);
                              if (matchType === 'pincode') {
                                updateCondition(idx, 'field', 'organisation_pincode');
                                updateCondition(idx, 'value', '');
                              } else {
                                updateCondition(idx, 'field', 'organisation_id');
                                if (organisations.length > 0) {
                                  updateCondition(idx, 'value', organisations[0].id);
                                } else {
                                  updateCondition(idx, 'value', '');
                                }
                              }
                            }}
                            options={[
                              { label: 'Specific Org', value: 'id' },
                              { label: 'Pincode', value: 'pincode' },
                            ]}
                          />
                        </div>
                      )}
                      <div style={{ width: '85px' }}>
                        <Select
                          value={cond.operator}
                          onChange={(val) => updateCondition(idx, 'operator', String(val))}
                          options={conditionOperatorOptions}
                        />
                      </div>
                      {cond.field === 'status' ? (
                        <div style={{ flex: 1 }}>
                          <Select
                            value={cond.value}
                            onChange={(val) => updateCondition(idx, 'value', String(val))}
                            options={statusValueOptions}
                          />
                        </div>
                      ) : cond.field === 'organisation_id' && organisations.length > 0 ? (
                        <div style={{ flex: 1 }}>
                          <Select
                            value={cond.value}
                            onChange={(val) => updateCondition(idx, 'value', String(val))}
                            options={orgValueOptions}
                            onRefresh={onRefreshOrganisations}
                          />
                        </div>
                      ) : cond.field === 'variant_id' && variants.length > 0 ? (
                        <div style={{ flex: 1 }}>
                          <Select
                            value={cond.value}
                            onChange={(val) => updateCondition(idx, 'value', String(val))}
                            options={variantValueOptions}
                            onRefresh={onRefreshVariants}
                          />
                        </div>
                      ) : cond.field === 'query_type_id' ? (
                        <div style={{ flex: 1 }}>
                          <Select
                            value={cond.value}
                            onChange={(val) => updateCondition(idx, 'value', String(val))}
                            options={queryTypeValueOptions}
                            onRefresh={onRefreshQueryTypes}
                          />
                        </div>
                      ) : cond.field === 'subquery_type_id' ? (
                        <div style={{ flex: 1 }}>
                          <Select
                            value={cond.value}
                            onChange={(val) => updateCondition(idx, 'value', String(val))}
                            options={subqueryTypeValueOptions}
                            onRefresh={onRefreshQueryTypes}
                          />
                        </div>
                      ) : cond.field === 'level' ? (
                        <div style={{ flex: 1 }}>
                          <Select
                            value={cond.value}
                            onChange={(val) => updateCondition(idx, 'value', String(val))}
                            options={levelValueOptions}
                          />
                        </div>
                      ) : (
                        <input
                          type="text"
                          value={cond.value}
                          onChange={(e) => updateCondition(idx, 'value', e.target.value)}
                          placeholder={cond.field === 'organisation_pincode' ? 'Pincode' : 'Value'}
                          style={{
                            flex: 1,
                            padding: '0.45rem 0.6rem',
                            border: '1px solid #d1d5db',
                            borderRadius: '6px',
                            fontSize: '0.85rem',
                            outline: 'none',
                          }}
                          required
                        />
                      )}
                      {conditions.length > 1 && (
                        <button type="button" onClick={() => removeCondition(idx)} style={{ border: 'none', background: 'none', color: '#ef4444', fontSize: '0.75rem' }}>✕</button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
                <Button type="button" variant="secondary" onClick={() => setShowModal(false)} style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}>Cancel</Button>
                <Button type="submit" variant="primary" style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}>Save</Button>
              </div>
            </form>
          </div>
        </div>
      )}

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
