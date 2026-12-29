export interface Organisation {
  id: string;
  code: string;
  internal_code?: string;
  name: string;
  tax_number?: string; // GST
  registration_number?: string; // PAN
  status: string;
  is_active: boolean;
  organisation_group_id?: string;
  organisation_group_name?: string;
  parent_organisation_id?: string;
  parent_organisation_name?: string;
  industry_id?: string;
  industry_name?: string;
  business_category_id?: string;
  business_category_name?: string;
  organisation_category?: string;
  organisation_type?: string;
  constitution_type?: string;
  remarks?: string;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
  primary_contact_phone?: string;
  primary_contact_email?: string;
  website?: string;
  
  // Mailing Info
  mailing_name?: string;
  contact_person?: string;
  contact_person_designation?: string;

  // Statutory Info
  gst_date?: string;
  registration_type?: string;
  reg_type?: string;
  place_of_supply?: string;

  // Address info
  billing_address?: {
    type: string;
    address_line1?: string;
    address_line2?: string;
    city?: string;
    state?: string;
    postal_code?: string;
    country?: string;
  };
}

export interface Contact {
  id: string;
  orgId: string;
  salutation: string;
  fullName: string;
  parentContact: string;
  pinCode: string;
  address: string;
  contactType: 'Mobile' | 'Phone' | 'Email';
  profession: string;
  contactGroup: string;
  religion: string;
  optOutWA: boolean;
  gender: string;
  mobileNo: string;
  secondaryPhone: string;
  officePhone: string;
  primaryEmail: string;
  optOutEmail: boolean;
  secondaryEmail: string;
  optOutSecEmail: boolean;
  dob: string;
  anniversary: string;
  status: 'Active' | 'Inactive';
  statusDate: string;
  createdBy: string;
  assignedTo: string;
  aadharNo: string;
  panNo: string;
  pointBalance: number;

  // Mapping
  designation: string;
  department: string;
  pointOfContact: boolean;
}

export interface ProductSubscription {
  id: string;
  orgId: string;
  customerId: string;
  competitor: string;
  serviceProvider: string;
  assignedTeam: string;
  brand: string;
  productName: string;
  group: string;
  totalQuantity: number;
  activeQuantity: number;
  activationDate: string;
  validUpto: string;
  status: 'Active' | 'Inactive' | 'Stop';
  remark: string;
}

export interface License {
  id: string;
  orgId: string;
  licenseType: string;
  licenseHeading: string;
  licenseNumber: string;
  assignedProduct: string;
  validUpto: string;
  issueDate: string;
  status: 'Active' | 'Expired' | 'Suspended';
  attachmentName?: string;
}

export interface Address {
  id: string;
  orgId: string;
  type: 'Primary' | 'Billing' | 'Shipping';
  addressLine: string;
  area: string;
  pin: string;
  city: string;
  state: string;
  phone: string;
  email: string;
}

export interface Lead {
  id: string;
  orgId: string;
  leadName: string;
  leadSource: string;
  assignedTo: string;
  stage: string;
  probability: number;
  amount: number;
  nextFollowUp: string;
  status: string;
}

export interface AgencyRelation {
  id: string;
  orgId: string;
  companyName: string;
  agencyName: string;
  relationship: string;
  isPrimary: boolean;
  status: 'Active' | 'Inactive';
}

export interface ActivityLog {
  id: string;
  orgId: string;
  type: 'Created' | 'Updated' | 'GST Updated' | 'Contact Added' | 'Product Assigned' | 'License Renewed' | 'Address Changed' | 'User Login';
  user: string;
  date: string;
  time: string;
  description: string;
}

