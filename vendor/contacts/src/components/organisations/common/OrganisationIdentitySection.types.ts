export const DEFAULT_CONSTITUTION_OPTIONS = [
  { value: 'Private Limited Company', label: 'Private Limited Company' },
  { value: 'Sole Proprietorship', label: 'Sole Proprietorship' },
  { value: 'Partnership', label: 'Partnership Firm' },
  { value: 'Limited Liability Partnership (LLP)', label: 'Limited Liability Partnership (LLP)' },
  { value: 'Public Limited Company', label: 'Public Limited Company' },
  { value: 'One Person Company (OPC)', label: 'One Person Company (OPC)' },
  { value: 'Trust / Society / NGO', label: 'Trust / Society / NGO' },
  { value: 'Government Entity', label: 'Government Entity' },
];

export interface OrganisationIdentitySectionProps {
  // Logo
  logo?: string;
  onLogoChange?: (url: string) => void;

  // Code
  code?: string;
  onCodeChange?: (val: string) => void;
  autoGenerateCode?: boolean;
  onAutoGenerateCodeChange?: (val: boolean) => void;
  isEdit?: boolean;

  // Legal & Trade Name
  name: string;
  onNameChange: (val: string) => void;
  tradeName?: string;
  onTradeNameChange?: (val: string) => void;
  tradeNameOptions?: string[];
  mailingName?: string;
  onMailingNameChange?: (val: string) => void;

  // Constitution
  constitutionType: string;
  onConstitutionTypeChange: (val: string) => void;
  constitutionOptions?: { value: string; label: string }[];

  // Organisation Group
  organisationGroup?: string;
  onOrganisationGroupChange?: (val: string) => void;
  groupOptions?: { value: string; label: string }[];

  // Parent Company
  parentCompany?: string;
  onParentCompanyChange?: (val: string) => void;
  parentSelectConfig?: any;
  parentCompanyOptions?: { value: string; label: string }[];
  asyncParentConfig?: any;
  organisationsList?: Array<{ id: string; name: string; [key: string]: any }>;

  // Industry
  industry?: string;
  onIndustryChange?: (val: string) => void;
  industryOptions?: { value: string; label: string }[];

  // Organisation Categories (Multi-select)
  organisationCategories?: string[];
  onOrganisationCategoriesChange?: (vals: string[]) => void;
  categoryOptions?: { value: string; label: string }[];

  // Organisation Type
  organisationType?: string;
  onOrganisationTypeChange?: (val: string) => void;
  typeOptions?: { value: string; label: string }[];

  // Business Category / Categories
  businessCategory?: string;
  onBusinessCategoryChange?: (val: string) => void;
  businessCategories?: string[];
  onBusinessCategoriesChange?: (vals: string[]) => void;
  businessCategoryOptions?: { value: string; label: string }[];

  // PAN
  pan?: string;
  onPanChange?: (val: string) => void;
  hidePan?: boolean;

  // Status
  status?: string;
  onStatusChange?: (val: string) => void;
  statusOptions?: { value: string; label: string }[];

  // Master Creation Callback
  onTriggerCreateMaster?: (type: string, title?: string, callback?: (val: string) => void) => void;

  // Integrated Top Section (e.g. Side-by-Side GST Verification)
  gstVerificationBox?: React.ReactNode;

  // Misc
  disabled?: boolean;
  errors?: Record<string, string>;
}
