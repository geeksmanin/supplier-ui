export type BusinessRelationType = 'CUSTOMER' | 'SUPPLIER' | 'BOTH';

export interface BusinessRelationSelectorProps {
  relationType: BusinessRelationType | string;
  onChange: (val: BusinessRelationType | string) => void;
  options?: { value: string; label: string }[];
  allowBoth?: boolean;
  disabled?: boolean;
  label?: string;
}
