export interface ExistingContactMatch {
  id?: string;
  name: string;
  phone?: string;
  email?: string;
  designation?: string;
}

export interface AuthorizedContactSectionProps {
  contactPerson: string;
  onContactPersonChange: (val: string) => void;
  designation?: string;
  onDesignationChange?: (val: string) => void;
  showDesignation?: boolean;
  mobileNo: string;
  onMobileNoChange: (val: string) => void;
  email: string;
  onEmailChange: (val: string) => void;
  disabled?: boolean;
  errors?: Record<string, string>;
  title?: string;
  onSearchByPhone?: (phone: string) => Promise<ExistingContactMatch[] | any[]>;
  onSelectExistingContact?: (contact: ExistingContactMatch) => void;
}
