export interface OrganisationAddress {
  id?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  district?: string;
  state?: string;
  postal_code?: string;
  country?: string;
  is_default?: boolean;
}

export interface OrganisationContact {
  id?: string;
  salutation?: string;
  full_name?: string;
  designation?: string;
  mobile_no?: string;
  email?: string;
  is_primary?: boolean;
}

export interface Organisation {
  id: string;
  code: string;
  internal_code?: string;
  name: string;
  business_code?: string;
  is_shared?: boolean;
  tax_number?: string;
  registration_number?: string;
  status: string;
  is_active: boolean;
  is_parent?: boolean;
  parent_organisation_id?: string;
  parent_organisation_name?: string;
  organisation_type?: string;
  primary_contact_name?: string;
  primary_contact_phone?: string;
  primary_contact_email?: string;
  primary_contact_designation?: string;
  contacts?: OrganisationContact[];
  addresses?: OrganisationAddress[];
  [key: string]: any;
}

export interface OrganisationBaseFilter {
  /** If true, only root/parent organisations without a parent are returned */
  parentOnly?: boolean;
  /** If true, only child/subsidiary organisations with a parent are returned */
  childOnly?: boolean;
  /** Restricts results to children of this parent organisation ID */
  parentId?: string;
  /** Organisation type (e.g. 'customer', 'supplier', 'vendor', 'staff') */
  organisationType?: string;
  /** Status filter (e.g. 'ACTIVE') */
  status?: string;
  /** Business code filter */
  businessCode?: string;
  /** Branch code filter */
  branchCode?: string;
  /** If true, excludes branch organisations */
  excludeBranches?: boolean;
  /** If true, returns only branch organisations */
  isBranch?: boolean;
}

export interface UpsertOrganisationOptions {
  autoSetCredentials?: boolean;
  defaultPassword?: string;
  token?: string;
  baseURL?: string;
}
