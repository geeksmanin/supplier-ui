import React from 'react';
import { TicketingAssignmentRule } from './TicketSettings';

export interface TicketRuleTreeFlowProps {
  rules: TicketingAssignmentRule[];
  getTargetName: (rule: TicketingAssignmentRule) => string;
}

export const TicketRuleTreeFlow: React.FC<TicketRuleTreeFlowProps> = ({ rules, getTargetName }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', padding: '2rem 1rem', backgroundColor: '#f9fafb', borderRadius: '16px', border: '1px solid #e5e7eb' }}>
    <div style={{ backgroundColor: '#fff', padding: '0.75rem 1.5rem', borderRadius: '50px', border: '1px solid #e5e7eb', fontWeight: 600, fontSize: '0.9rem', color: '#374151', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
      📥 Ticket Received
    </div>

    <div style={{ width: '2px', height: '20px', backgroundColor: '#d1d5db' }} />

    {rules.map((rule) => {
      let parsedConds: any[] = [];
      try {
        parsedConds = JSON.parse(rule.conditions_json);
      } catch {
        // ignore parse errors
      }

      return (
        <React.Fragment key={rule.id}>
          <div style={{ display: 'flex', alignItems: 'stretch', gap: '2rem', width: '100%', maxWidth: '800px' }}>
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
                    {cond.field} {cond.operator} &quot;{cond.value}&quot;
                  </span>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
              <div style={{ color: '#10b981', fontSize: '0.8rem', fontWeight: 700 }}>YES</div>
              <div style={{ width: '40px', height: '2px', backgroundColor: '#10b981' }} />
            </div>

            <div style={{ flex: 1, backgroundColor: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '12px', padding: '1rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ fontSize: '0.8rem', color: '#047857', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Assigns To
              </div>
              <div style={{ fontSize: '1rem', fontWeight: 600, color: '#065f46', marginTop: '0.25rem' }}>
                {getTargetName(rule)}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ color: '#ef4444', fontSize: '0.8rem', fontWeight: 700 }}>NO</div>
            <div style={{ width: '2px', height: '24px', backgroundColor: '#ef4444' }} />
          </div>
        </React.Fragment>
      );
    })}

    <div style={{ backgroundColor: '#f3f4f6', padding: '0.75rem 1.5rem', borderRadius: '12px', border: '1px solid #e5e7eb', color: '#6b7280', fontSize: '0.85rem', fontWeight: 500 }}>
      ❌ Unassigned (Remains in general queue)
    </div>
  </div>
);
