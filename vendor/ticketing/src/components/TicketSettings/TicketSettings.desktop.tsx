import React from 'react';
import { Button, ConfirmModal, EditIcon, DeleteIcon, DataTable, Select, Column } from '@geeksman/core-ui';
import { ArrowLeft, CheckCircle2, Zap, Sliders, User, Users, Plus, Trash2, HelpCircle, Info, Sparkles, Shield, GitFork, ArrowRight } from 'lucide-react';
import { TicketSettingsProps, TicketingAssignmentRule } from './TicketSettings';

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
      case 'query_type':
        return 'Query Type';
      case 'subquery_type_id':
      case 'subquery_type':
        return 'Subquery Type';
      case 'support_level_id':
      case 'support_level':
        return 'Support Level';
      case 'organisation_id':
      case 'customer_id':
        return 'Organisation';
      case 'variant_id':
      case 'product_id':
        return 'Product / Variant';
      default:
        return field.replace(/_id$/, '').replace(/_/g, ' ');
    }
  };

  const getConditionValueLabel = (field: string, value: string) => {
    if (field === 'query_type_id' || field === 'query_type') {
      const qt = queryTypes.find((q) => q.id === value || q.name === value);
      if (qt) return qt.name;
    }
    if (field === 'subquery_type_id' || field === 'subquery_type') {
      for (const qt of queryTypes) {
        const sq = qt.subqueries?.find((s) => s.id === value || s.name === value);
        if (sq) return sq.name;
      }
    }
    if (field === 'support_level_id' || field === 'support_level') {
      const sl = supportLevels.find((s) => s.id === value || s.code === value || s.name === value);
      if (sl) return sl.name;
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
        try {
          parsedConds = JSON.parse(val);
        } catch (e) {}
        if (parsedConds.length === 0) {
          return <span style={{ color: '#94a3b8', fontSize: '0.85rem', fontStyle: 'italic' }}>Always applies</span>;
        }
        return (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {parsedConds.map((cond, idx) => (
              <span
                key={idx}
                style={{
                  backgroundColor: '#eff6ff',
                  color: '#1d4ed8',
                  padding: '3px 8px',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  border: '1px solid #bfdbfe',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <span style={{ fontWeight: 600, color: '#1e40af' }}>{formatFieldLabel(cond.field)}</span>
                <span style={{ color: '#64748b', fontSize: '0.75rem' }}>{cond.operator}</span>
                <code style={{ fontWeight: 600, color: '#0f172a', backgroundColor: '#ffffff', padding: '1px 5px', borderRadius: '4px', border: '1px solid #dbeafe' }}>
                  "{getConditionValueLabel(cond.field, cond.value)}"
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
              <span
                style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '6px',
                  backgroundColor: '#eff6ff',
                  color: '#2563eb',
                  border: '1px solid #dbeafe',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <User size={13} />
              </span>
              <span style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.88rem' }}>{name}</span>
              <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', backgroundColor: '#f1f5f9', padding: '1px 6px', borderRadius: '4px' }}>
                Staff
              </span>
            </div>
          );
        }
        const team = hrTeams.find((t) => t.id === row.target_team_id);
        const algo = supportedAlgorithms.find((a) => a.code === row.routing_algorithm);
        const algoStr = algo ? algo.name : (row.routing_algorithm || 'Round-Robin');
        const teamName = team ? team.name : 'Unknown Team';
        return (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <span
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '6px',
                backgroundColor: '#f5f3ff',
                color: '#7c3aed',
                border: '1px solid #ddd6fe',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Users size={13} />
            </span>
            <span style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.88rem' }}>{teamName}</span>
            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#6d28d9', backgroundColor: '#ede9fe', padding: '1px 6px', borderRadius: '4px' }}>
              {algoStr}
            </span>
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
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
          <button
            onClick={() => handleOpenEdit(row)}
            style={{ border: 'none', background: 'none', color: '#4b5563', cursor: 'pointer', padding: 0 }}
            title="Edit"
          >
            <EditIcon width={16} height={16} />
          </button>
          <button
            onClick={() => setDeleteConfirmId(row.id)}
            style={{ border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer', padding: 0 }}
            title="Delete"
          >
            <DeleteIcon width={16} height={16} />
          </button>
        </div>
      ),
    },
  ];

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

  // ─── Full-screen Rule Form ───────────────────────────────────────────────────
  if (showModal) {
    const selectedStaffName = staffMembers.find((s) => s.id === targetStaffId)?.name || 'Unassigned Staff';
    const selectedTeamName = hrTeams.find((t) => t.id === targetTeamId)?.name || 'Unassigned Team';
    const selectedAlgoName = supportedAlgorithms.find((a) => a.code === routingAlgorithm)?.name || routingAlgorithm || 'Round-Robin';

    return (
      <div style={{ width: '100%', boxSizing: 'border-box', fontFamily: 'Inter, system-ui, sans-serif' }}>
        {/* Header & Back Button */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setShowModal(false)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '0.45rem 0.85rem',
                cursor: 'pointer',
                color: '#475569',
                fontSize: '0.85rem',
                fontWeight: 600,
                boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
                transition: 'all 0.15s ease',
              }}
            >
              <ArrowLeft size={15} /> Back to Rules
            </button>
            <span style={{ color: '#cbd5e1' }}>/</span>
            <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>
              {editingId ? `Rule #${editingId.slice(0, 8)}` : 'New Assignment Rule'}
            </span>
          </div>

          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 12px',
              borderRadius: '20px',
              fontSize: '0.8rem',
              fontWeight: 700,
              backgroundColor: '#eff6ff',
              color: '#2563eb',
              border: '1px solid #dbeafe',
            }}
          >
            Priority #{rulePriority}
          </span>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Main 2-Column Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.7fr) minmax(320px, 1fr)', gap: '1.5rem', alignItems: 'start' }}>
            {/* Left Column: Conditions (Trigger) & Destination (Action) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              {/* ── Section 1: Trigger Conditions (WHEN) ── */}
              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '1.5rem',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '8px',
                        backgroundColor: '#fef3c7',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#d97706',
                      }}
                    >
                      <Zap size={18} />
                    </div>
                    <div>
                      <h2 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                        1. Match Conditions (WHEN)
                      </h2>
                      <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '2px 0 0' }}>
                        All conditions must evaluate to true (AND logic) for this rule to trigger.
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    onClick={addCondition}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      fontSize: '0.82rem',
                      padding: '0.45rem 0.85rem',
                    }}
                  >
                    <Plus size={15} /> Add Condition
                  </Button>
                </div>

                {/* Condition Rows */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {conditions.map((cond, idx) => (
                    <React.Fragment key={(cond as any).id || `cond_${cond.field}_${idx}`}>
                      {idx > 0 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '-0.25rem 0' }}>
                          <div style={{ height: '1px', flex: 1, backgroundColor: '#e2e8f0' }} />
                          <span
                            style={{
                              fontSize: '0.72rem',
                              fontWeight: 800,
                              color: '#64748b',
                              backgroundColor: '#f1f5f9',
                              padding: '2px 8px',
                              borderRadius: '4px',
                              border: '1px solid #e2e8f0',
                              letterSpacing: '0.05em',
                            }}
                          >
                            AND
                          </span>
                          <div style={{ height: '1px', flex: 1, backgroundColor: '#e2e8f0' }} />
                        </div>
                      )}

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: `1.2fr ${(cond.field === 'organisation_id' || cond.field === 'organisation_pincode') ? '130px ' : ''}110px 1.5fr auto`,
                          gap: '0.65rem',
                          alignItems: 'center',
                          backgroundColor: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          borderRadius: '10px',
                          padding: '0.85rem 1rem',
                        }}
                      >
                        {/* Field */}
                        <div>
                          <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: '#64748b', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            Field
                          </label>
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

                        {/* Org match sub-type (id vs pincode) */}
                        {(cond.field === 'organisation_id' || cond.field === 'organisation_pincode') && (
                          <div>
                            <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: '#64748b', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                              Match By
                            </label>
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

                        {/* Operator */}
                        <div>
                          <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: '#64748b', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            Operator
                          </label>
                          <Select
                            value={cond.operator}
                            onChange={(val) => updateCondition(idx, 'operator', String(val))}
                            options={conditionOperatorOptions}
                          />
                        </div>

                        {/* Value */}
                        <div>
                          <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: '#64748b', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            Value
                          </label>
                          {cond.field === 'status' ? (
                            <Select
                              value={cond.value}
                              onChange={(val) => updateCondition(idx, 'value', String(val))}
                              options={statusValueOptions}
                            />
                          ) : cond.field === 'level' ? (
                            <Select
                              value={cond.value}
                              onChange={(val) => updateCondition(idx, 'value', String(val))}
                              options={levelValueOptions}
                            />
                          ) : cond.field === 'query_type_id' ? (
                            <Select
                              value={cond.value}
                              onChange={(val) => updateCondition(idx, 'value', String(val))}
                              options={queryTypeValueOptions}
                              placeholder="Select Query Type"
                              onRefresh={onRefreshQueryTypes}
                            />
                          ) : cond.field === 'subquery_type_id' ? (
                            <Select
                              value={cond.value}
                              onChange={(val) => updateCondition(idx, 'value', String(val))}
                              options={subqueryTypeValueOptions}
                              placeholder="Select Subquery Type"
                              onRefresh={onRefreshQueryTypes}
                            />
                          ) : cond.field === 'organisation_id' ? (
                            <Select
                              value={cond.value}
                              onChange={(val) => updateCondition(idx, 'value', String(val))}
                              options={orgValueOptions}
                              placeholder="Select Organisation"
                              onRefresh={onRefreshOrganisations}
                            />
                          ) : cond.field === 'variant_id' ? (
                            <Select
                              value={cond.value}
                              onChange={(val) => updateCondition(idx, 'value', String(val))}
                              options={variantValueOptions}
                              placeholder="Select Variant"
                              onRefresh={onRefreshVariants}
                            />
                          ) : (
                            <input
                              type="text"
                              value={cond.value}
                              onChange={(e) => updateCondition(idx, 'value', e.target.value)}
                              placeholder={cond.field === 'organisation_pincode' ? 'e.g. 560001' : 'Value'}
                              style={{
                                width: '100%',
                                padding: '0.6rem 0.75rem',
                                borderRadius: '8px',
                                border: '1px solid #cbd5e1',
                                outline: 'none',
                                height: '38px',
                                boxSizing: 'border-box',
                                fontSize: '0.88rem',
                                backgroundColor: '#ffffff',
                              }}
                              required
                            />
                          )}
                        </div>

                        {/* Remove Button */}
                        <div style={{ paddingTop: '1.4rem' }}>
                          {conditions.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeCondition(idx)}
                              title="Remove condition"
                              style={{
                                border: '1px solid #fecaca',
                                background: '#fef2f2',
                                color: '#ef4444',
                                cursor: 'pointer',
                                padding: '0.45rem',
                                borderRadius: '8px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'all 0.15s ease',
                              }}
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </div>
                    </React.Fragment>
                  ))}

                  {conditions.length === 0 && (
                    <div
                      style={{
                        textAlign: 'center',
                        padding: '2.5rem 1.5rem',
                        backgroundColor: '#f8fafc',
                        borderRadius: '10px',
                        border: '1.5px dashed #cbd5e1',
                      }}
                    >
                      <Zap size={32} color="#94a3b8" style={{ margin: '0 auto 0.5rem' }} />
                      <p style={{ margin: 0, fontWeight: 600, color: '#475569', fontSize: '0.9rem' }}>
                        No trigger conditions configured
                      </p>
                      <p style={{ margin: '4px 0 1rem', color: '#94a3b8', fontSize: '0.82rem' }}>
                        This rule will evaluate as a default catch-all fallback.
                      </p>
                      <Button type="button" onClick={addCondition}>
                        + Add First Condition
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* ── Section 2: Target Destination & Assignment (THEN) ── */}
              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '1.5rem',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '8px',
                      backgroundColor: '#eff6ff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#2563eb',
                    }}
                  >
                    <GitFork size={18} />
                  </div>
                  <div>
                    <h2 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                      2. Target Assignment (THEN)
                    </h2>
                    <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '2px 0 0' }}>
                      Select the destination staff member or team that will receive matching tickets.
                    </p>
                  </div>
                </div>

                {/* Assignment Type Segmented Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
                  <div
                    onClick={() => setTargetType('staff')}
                    style={{
                      border: targetType === 'staff' ? '2px solid #2563eb' : '1px solid #e2e8f0',
                      backgroundColor: targetType === 'staff' ? '#eff6ff' : '#f8fafc',
                      borderRadius: '10px',
                      padding: '1rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '8px',
                        backgroundColor: targetType === 'staff' ? '#2563eb' : '#e2e8f0',
                        color: targetType === 'staff' ? '#ffffff' : '#64748b',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <User size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: targetType === 'staff' ? '#1e40af' : '#1e293b' }}>
                        Individual Staff User
                      </div>
                      <div style={{ fontSize: '0.75rem', color: targetType === 'staff' ? '#3b82f6' : '#64748b' }}>
                        Assign ticket directly to a specific person
                      </div>
                    </div>
                  </div>

                  <div
                    onClick={() => setTargetType('team')}
                    style={{
                      border: targetType === 'team' ? '2px solid #2563eb' : '1px solid #e2e8f0',
                      backgroundColor: targetType === 'team' ? '#eff6ff' : '#f8fafc',
                      borderRadius: '10px',
                      padding: '1rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '8px',
                        backgroundColor: targetType === 'team' ? '#2563eb' : '#e2e8f0',
                        color: targetType === 'team' ? '#ffffff' : '#64748b',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Users size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: targetType === 'team' ? '#1e40af' : '#1e293b' }}>
                        Support / HR Team
                      </div>
                      <div style={{ fontSize: '0.75rem', color: targetType === 'team' ? '#3b82f6' : '#64748b' }}>
                        Distribute across a team with routing algorithms
                      </div>
                    </div>
                  </div>
                </div>

                {/* Target Inputs */}
                {targetType === 'staff' ? (
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 700, fontSize: '0.85rem', color: '#334155' }}>
                      Target Staff Member <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <Select
                      value={targetStaffId}
                      onChange={(val) => setTargetStaffId(String(val))}
                      options={staffOptions}
                      placeholder="Select Staff User"
                      onRefresh={onRefreshStaff}
                    />
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 700, fontSize: '0.85rem', color: '#334155' }}>
                        Target HR / Support Team <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <Select
                        value={targetTeamId}
                        onChange={(val) => setTargetTeamId(String(val))}
                        options={hrTeamOptions}
                        placeholder="Select Target Team"
                        onRefresh={onRefreshHRTeams}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 700, fontSize: '0.85rem', color: '#334155' }}>
                        Team Routing Algorithm
                      </label>
                      <Select
                        value={routingAlgorithm}
                        onChange={(val) => setRoutingAlgorithm(String(val))}
                        options={algoOptions}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Priority Controls & Dynamic Live Logic Summary */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* ── Section 3: Execution Priority ── */}
              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '1.5rem',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <Sliders size={18} color="#2563eb" />
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                    Execution Priority
                  </h3>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 700, fontSize: '0.85rem', color: '#334155' }}>
                    Rule Evaluation Priority <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="number"
                    value={rulePriority}
                    onChange={(e) => setRulePriority(Number(e.target.value))}
                    min={1}
                    style={{
                      width: '100%',
                      padding: '0.6rem 0.75rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      outline: 'none',
                      boxSizing: 'border-box',
                      height: '42px',
                      fontSize: '1.05rem',
                      fontWeight: 700,
                      color: '#0f172a',
                    }}
                    required
                  />
                </div>

                {/* Quick Preset Buttons */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '1rem' }}>
                  {[1, 5, 10, 25, 50, 100].map((pVal) => (
                    <button
                      key={pVal}
                      type="button"
                      onClick={() => setRulePriority(pVal)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '6px',
                        border: rulePriority === pVal ? '1.5px solid #2563eb' : '1px solid #e2e8f0',
                        backgroundColor: rulePriority === pVal ? '#eff6ff' : '#f8fafc',
                        color: rulePriority === pVal ? '#1d4ed8' : '#64748b',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 0.1s ease',
                      }}
                    >
                      {pVal === 1 ? '1 (VIP)' : pVal === 10 ? '10 (Default)' : pVal === 100 ? '100 (Fallback)' : pVal}
                    </button>
                  ))}
                </div>

                <div style={{ backgroundColor: '#f8fafc', borderRadius: '8px', padding: '0.85rem', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', gap: '0.4rem', fontSize: '0.78rem', color: '#64748b', lineHeight: '1.4' }}>
                    <Info size={15} color="#3b82f6" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>
                      Rules are evaluated sequentially from lowest priority number (1) upwards. The first rule whose conditions match assigns the ticket.
                    </span>
                  </div>
                </div>
              </div>

              {/* ── Section 4: Live Rule Execution Preview ── */}
              <div
                style={{
                  backgroundColor: '#0f172a',
                  color: '#f8fafc',
                  borderRadius: '12px',
                  padding: '1.5rem',
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <Sparkles size={18} color="#60a5fa" />
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
                    Live Rule Preview
                  </h3>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.85rem' }}>
                  {/* When Summary */}
                  <div>
                    <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>
                      WHEN TICKET MATCHES:
                    </div>
                    {conditions.length === 0 ? (
                      <div style={{ color: '#cbd5e1', fontStyle: 'italic' }}>Any incoming ticket (Catch-all)</div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {conditions.map((c, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#e2e8f0' }}>
                            <CheckCircle2 size={14} color="#34d399" />
                            <span>
                              <strong>{formatFieldLabel(c.field)}</strong> {c.operator} <span style={{ color: '#93c5fd' }}>"{getConditionValueLabel(c.field, c.value) || '—'}"</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div style={{ height: '1px', backgroundColor: '#334155' }} />

                  {/* Then Summary */}
                  <div>
                    <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>
                      THEN ROUTE TO:
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#ffffff', fontWeight: 700 }}>
                      <ArrowRight size={15} color="#60a5fa" />
                      {targetType === 'staff' ? (
                        <span>👤 {selectedStaffName}</span>
                      ) : (
                        <span>👥 {selectedTeamName} ({selectedAlgoName})</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Sticky Action Bar ── */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: '0.85rem',
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '1rem 1.5rem',
              marginTop: '1.75rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
            }}
          >
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              style={{ minWidth: '140px' }}
            >
              {editingId ? 'Save Changes' : 'Create Assignment Rule'}
            </Button>
          </div>
        </form>
      </div>
    );
  }

  // ─── List / Tree view ────────────────────────────────────────────────────────
  return (
    <div style={{ width: '100%', boxSizing: 'border-box', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Subtabs & Action Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', marginBottom: '1.25rem', paddingBottom: '0.25rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => setActiveTab('list')}
            style={{
              padding: '0.55rem 0.95rem',
              border: 'none',
              background: 'none',
              fontSize: '0.9rem',
              fontWeight: 600,
              cursor: 'pointer',
              color: activeTab === 'list' ? '#2563eb' : '#64748b',
              borderBottom: activeTab === 'list' ? '2.5px solid #2563eb' : '2.5px solid transparent',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              marginBottom: '-5px',
              transition: 'all 0.15s ease',
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <line x1="3" y1="6" x2="3.01" y2="6" />
              <line x1="3" y1="12" x2="3.01" y2="12" />
              <line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
            Rules List
          </button>
          <button
            onClick={() => setActiveTab('tree')}
            style={{
              padding: '0.55rem 0.95rem',
              border: 'none',
              background: 'none',
              fontSize: '0.9rem',
              fontWeight: 600,
              cursor: 'pointer',
              color: activeTab === 'tree' ? '#2563eb' : '#64748b',
              borderBottom: activeTab === 'tree' ? '2.5px solid #2563eb' : '2.5px solid transparent',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              marginBottom: '-5px',
              transition: 'all 0.15s ease',
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 3v12" />
              <circle cx="18" cy="6" r="3" />
              <circle cx="6" cy="18" r="3" />
              <path d="M18 9a9 9 0 0 1-9 9" />
            </svg>
            Priority Tree Flow
          </button>
        </div>

        <Button
          onClick={handleOpenCreate}
          variant="primary"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.5rem 1rem',
            fontSize: '0.85rem',
            boxShadow: '0 2px 4px rgba(37, 99, 235, 0.12)',
          }}
        >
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
        />
      ) : (
        /* Dynamic Priority Tree Flowchart View */
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', padding: '2rem 1rem', backgroundColor: '#f9fafb', borderRadius: '16px', border: '1px solid #e5e7eb' }}>
          <div style={{ backgroundColor: '#fff', padding: '0.75rem 1.5rem', borderRadius: '50px', border: '1px solid #e5e7eb', fontWeight: 600, fontSize: '0.9rem', color: '#374151', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            📥 Ticket Received
          </div>

          <div style={{ width: '2px', height: '20px', backgroundColor: '#d1d5db' }}></div>

          {rules.map((rule, idx) => {
            let parsedConds: any[] = [];
            try {
              parsedConds = JSON.parse(rule.conditions_json);
            } catch (e) {}

            return (
              <React.Fragment key={rule.id}>
                {/* Rule Node */}
                <div style={{ display: 'flex', alignItems: 'stretch', gap: '2rem', width: '100%', maxWidth: '800px' }}>
                  {/* Left branch: Rule Matching Decision Box */}
                  <div style={{ flex: 1.2, backgroundColor: '#fff', border: '2px solid #3b82f6', borderRadius: '12px', padding: '1rem', boxShadow: '0 4px 10px rgba(59, 130, 246, 0.05)', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: '-10px', left: '16px', backgroundColor: '#3b82f6', color: '#fff', fontSize: '0.7rem', fontWeight: 700, padding: '2px 8px', borderRadius: '10px' }}>
                      PRIORITY {rule.rule_priority}
                    </div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#1f2937', marginBottom: '0.5rem', marginTop: '0.25rem' }}>
                      Evaluate Match Conditions:
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      {parsedConds.map((cond, cIdx) => (
                        <span key={cIdx} style={{ backgroundColor: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', fontSize: '0.75rem', padding: '2px 6px', borderRadius: '4px' }}>
                          {cond.field} {cond.operator} "{cond.value}"
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Flow Arrow to Target */}
                  <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                    <div style={{ color: '#10b981', fontSize: '0.8rem', fontWeight: 700 }}>YES</div>
                    <div style={{ width: '40px', height: '2px', backgroundColor: '#10b981' }}></div>
                  </div>

                  {/* Right branch: Assignment Destination */}
                  <div style={{ flex: 1, backgroundColor: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '12px', padding: '1rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <div style={{ fontSize: '0.8rem', color: '#047857', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Assigns To
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: 600, color: '#065f46', marginTop: '0.25rem' }}>
                      {getTargetName(rule)}
                    </div>
                  </div>
                </div>

                {/* Connecting No / Next branch arrow */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ color: '#ef4444', fontSize: '0.8rem', fontWeight: 700 }}>NO</div>
                  <div style={{ width: '2px', height: '24px', backgroundColor: '#ef4444' }}></div>
                </div>
              </React.Fragment>
            );
          })}

          <div style={{ backgroundColor: '#f3f4f6', padding: '0.75rem 1.5rem', borderRadius: '12px', border: '1px solid #e5e7eb', color: '#6b7280', fontSize: '0.85rem', fontWeight: 500 }}>
            ❌ Unassigned (Remains in general queue)
          </div>
        </div>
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
