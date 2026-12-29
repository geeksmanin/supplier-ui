export interface FormDefaultFieldDefinition {
  fieldKey: string;
  label: string;
  type?: 'select' | 'boolean' | 'toggle';
  defaultValue?: any;
  toggleLabels?: { on: string; off: string };
  placeholder?: string;
  description?: string;
  picklistEndpoint?: string;
  optionsLoader?: () => Promise<{ value: string; label: string }[]>;
  options?: { value: string; label: string }[];
  onCreateOption?: (searchTerm: string) => void;
  createOptionText?: string | ((searchTerm: string) => string);
  masterTabUrl?: string;
  quickMasterEndpoint?: string;
  quickMasterTitle?: string;
}

export interface FormDefaultsConfigProps {
  formKey: string;
  title?: string;
  description?: string;
  fields: FormDefaultFieldDefinition[];
  onSaveSuccess?: () => void;
}
