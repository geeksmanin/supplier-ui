import React from 'react';
import { Button, SelectOption } from '@geeksman/core-ui';
import { ArrowLeft } from 'lucide-react';
import { TicketRuleConditionsCard } from './TicketRuleConditionsCard';
import { TicketRuleDestinationCard, TicketRuleSidebar } from './TicketRuleDestinationCard';

export interface TicketRuleFormDesktopProps {
  editingId: string | null;
  rulePriority: number;
  setRulePriority: (p: number) => void;
  setShowModal: (v: boolean) => void;
  handleSubmit: (e: React.FormEvent) => void;
  conditions: any[];
  addCondition: () => void;
  removeCondition: (idx: number) => void;
  updateCondition: (idx: number, key: string, val: any) => void;
  fieldOptions: SelectOption[];
  conditionOperatorOptions: SelectOption[];
  statusValueOptions: SelectOption[];
  levelValueOptions: SelectOption[];
  queryTypeValueOptions: SelectOption[];
  subqueryTypeValueOptions: SelectOption[];
  orgValueOptions: SelectOption[];
  variantValueOptions: SelectOption[];
  organisations: any[];
  variants: any[];
  onRefreshQueryTypes?: () => void;
  onRefreshOrganisations?: () => void;
  onRefreshVariants?: () => void;
  targetType: 'staff' | 'team';
  setTargetType: (t: 'staff' | 'team') => void;
  targetStaffId: string;
  setTargetStaffId: (id: string) => void;
  targetTeamId: string;
  setTargetTeamId: (id: string) => void;
  routingAlgorithm: string;
  setRoutingAlgorithm: (algo: string) => void;
  staffOptions: SelectOption[];
  hrTeamOptions: SelectOption[];
  algoOptions: SelectOption[];
  onRefreshStaff?: () => void;
  onRefreshHRTeams?: () => void;
  formatFieldLabel: (field: string) => string;
  getConditionValueLabel: (field: string, value: string) => string;
  selectedStaffName: string;
  selectedTeamName: string;
  selectedAlgoName: string;
}

export const TicketRuleFormDesktop: React.FC<TicketRuleFormDesktopProps> = (props) => (
  <div style={{ width: '100%', boxSizing: 'border-box', fontFamily: 'Inter, system-ui, sans-serif' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <button
          type="button"
          onClick={() => props.setShowModal(false)}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '0.45rem 0.85rem', cursor: 'pointer', color: '#475569', fontSize: '0.85rem', fontWeight: 600, boxShadow: '0 1px 2px rgba(0,0,0,0.04)' }}
        >
          <ArrowLeft size={15} /> Back to Rules
        </button>
        <span style={{ color: '#cbd5e1' }}>/</span>
        <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>
          {props.editingId ? `Rule #${props.editingId.slice(0, 8)}` : 'New Assignment Rule'}
        </span>
      </div>

      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700, backgroundColor: '#eff6ff', color: '#2563eb', border: '1px solid #dbeafe' }}>
        Priority #{props.rulePriority}
      </span>
    </div>

    <form onSubmit={props.handleSubmit}>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.7fr) minmax(320px, 1fr)', gap: '1.5rem', alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <TicketRuleConditionsCard
            conditions={props.conditions}
            addCondition={props.addCondition}
            removeCondition={props.removeCondition}
            updateCondition={props.updateCondition}
            fieldOptions={props.fieldOptions}
            conditionOperatorOptions={props.conditionOperatorOptions}
            statusValueOptions={props.statusValueOptions}
            levelValueOptions={props.levelValueOptions}
            queryTypeValueOptions={props.queryTypeValueOptions}
            subqueryTypeValueOptions={props.subqueryTypeValueOptions}
            orgValueOptions={props.orgValueOptions}
            variantValueOptions={props.variantValueOptions}
            organisations={props.organisations}
            variants={props.variants}
            onRefreshQueryTypes={props.onRefreshQueryTypes}
            onRefreshOrganisations={props.onRefreshOrganisations}
            onRefreshVariants={props.onRefreshVariants}
          />

          <TicketRuleDestinationCard
            targetType={props.targetType}
            setTargetType={props.setTargetType}
            targetStaffId={props.targetStaffId}
            setTargetStaffId={props.setTargetStaffId}
            targetTeamId={props.targetTeamId}
            setTargetTeamId={props.setTargetTeamId}
            routingAlgorithm={props.routingAlgorithm}
            setRoutingAlgorithm={props.setRoutingAlgorithm}
            staffOptions={props.staffOptions}
            hrTeamOptions={props.hrTeamOptions}
            algoOptions={props.algoOptions}
            onRefreshStaff={props.onRefreshStaff}
            onRefreshHRTeams={props.onRefreshHRTeams}
          />
        </div>

        <TicketRuleSidebar
          rulePriority={props.rulePriority}
          setRulePriority={props.setRulePriority}
          conditions={props.conditions}
          formatFieldLabel={props.formatFieldLabel}
          getConditionValueLabel={props.getConditionValueLabel}
          targetType={props.targetType}
          selectedStaffName={props.selectedStaffName}
          selectedTeamName={props.selectedTeamName}
          selectedAlgoName={props.selectedAlgoName}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '0.85rem', backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1rem 1.5rem', marginTop: '1.75rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
        <Button type="button" variant="secondary" onClick={() => props.setShowModal(false)}>Cancel</Button>
        <Button type="submit" variant="primary" style={{ minWidth: '140px' }}>
          {props.editingId ? 'Save Changes' : 'Create Assignment Rule'}
        </Button>
      </div>
    </form>
  </div>
);
