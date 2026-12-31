export interface RuleCondition {
  field: string;
  operator: '=' | '>' | '<' | 'in';
  value: string;
}

export interface ConditionGroup {
  logic: 'AND' | 'OR';
  conditions: RuleCondition[];
}

export interface RuleAction {
  id?: string;
  output_topic: string;
  exec_order: number;
  stop_on_failure?: boolean;
  config: Record<string, any>;
}

export interface RuleDefinition {
  id?: string;
  name: string;
  description?: string;
  trigger_topic: string;
  condition_groups: ConditionGroup[];
  tags: string[];
  actions: RuleAction[];
  is_active: boolean;
  priority: number;
  tenant_code?: string;
  created_at?: string;
  updated_at?: string;
}

export interface RuleExecutionLog {
  id: string;
  event_uuid: string;
  rule_id: string;
  output_topic: string;
  status: 'OK' | 'FAILED';
  error?: string;
  tenant_code: string;
  executed_at: string;
}

export interface TriggerCapability {
  topic: string;
  label: string;
  description: string;
  payload_fields: string[];
}

export interface ActionCapability {
  topic: string;
  label: string;
  description: string;
  resolver_keys: string[];
  config_schema: Record<string, string>;
}

export interface ResolverCapability {
  key: string;
  schema: Record<string, string>;
}

export interface CapabilityResponse {
  triggers: TriggerCapability[];
  actions: ActionCapability[];
  resolvers: ResolverCapability[];
}
