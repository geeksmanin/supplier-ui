import React from 'react';
import { Select } from '@geeksman/core-ui';
import { ConditionGroup } from '../types/rule';
import { desktopStyles as styles } from './RuleFormPage.styles';

interface RuleFormConditionsSectionProps {
  conditionGroups: ConditionGroup[];
  onAddConditionGroup: () => void;
  onRemoveConditionGroup: (gIdx: number) => void;
  onAddCondition: (gIdx: number) => void;
  onRemoveCondition: (gIdx: number, cIdx: number) => void;
  onConditionChange: (gIdx: number, cIdx: number, field: string, value: string) => void;
}

const OPERATOR_OPTIONS = [
  { value: '=', label: '=' },
  { value: '>', label: '>' },
  { value: '<', label: '<' },
  { value: 'in', label: 'in' },
];

export const RuleFormConditionsSection: React.FC<RuleFormConditionsSectionProps> = ({
  conditionGroups,
  onAddConditionGroup,
  onRemoveConditionGroup,
  onAddCondition,
  onRemoveCondition,
  onConditionChange,
}) => (
  <div style={styles.card}>
    <div style={styles.sectionHeader}>
      <div>
        <h2 style={styles.sectionTitleTight}>2. Evaluation Conditions</h2>
        <p style={styles.sectionSubtitle}>
          Define grouped conditions using AND/OR logic against incoming event payload parameters.
        </p>
      </div>
      <button type="button" onClick={onAddConditionGroup} style={styles.addSectionBtn}>
        + Add Condition Group (OR)
      </button>
    </div>

    {conditionGroups.length === 0 ? (
      <div style={styles.emptyBox}>
        No conditions configured. This rule will fire on <strong>ALL</strong> instances of trigger topic.
      </div>
    ) : (
      <div style={styles.groupList}>
        {conditionGroups.map((grp, gIdx) => (
          <div key={gIdx} style={styles.groupCard}>
            <div style={styles.groupHeader}>
              <span style={styles.groupTitle}>
                GROUP {gIdx + 1} ({grp.logic || 'AND'})
              </span>
              <button
                type="button"
                onClick={() => onRemoveConditionGroup(gIdx)}
                style={styles.removeDangerBtn}
              >
                Remove Group
              </button>
            </div>

            <div style={styles.conditionList}>
              {grp.conditions.map((cond, cIdx) => (
                <div key={cIdx} style={styles.conditionRow}>
                  <input
                    type="text"
                    placeholder="field name (e.g. ticket_type)"
                    value={cond.field}
                    onChange={(e) => onConditionChange(gIdx, cIdx, 'field', e.target.value)}
                    style={styles.conditionInput}
                  />
                  <Select
                    value={cond.operator}
                    onChange={(val) => onConditionChange(gIdx, cIdx, 'operator', String(val))}
                    options={OPERATOR_OPTIONS}
                    style={styles.operatorSelect}
                  />
                  <input
                    type="text"
                    placeholder="value (e.g. COMPLAINT)"
                    value={cond.value}
                    onChange={(e) => onConditionChange(gIdx, cIdx, 'value', e.target.value)}
                    style={styles.conditionInput}
                  />
                  <button
                    type="button"
                    onClick={() => onRemoveCondition(gIdx, cIdx)}
                    style={styles.removeConditionBtn}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onAddCondition(gIdx)}
              style={styles.addConditionBtn}
            >
              + Add Condition Rule
            </button>
          </div>
        ))}
      </div>
    )}
  </div>
);
