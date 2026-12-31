export interface LinkedContactItem {
  id?: string;
  contact_id?: string;
  name: string;
  designation: string;
  department?: string;
  phone: string;
  email: string;
  is_primary?: boolean;
  create_new_contact?: boolean;
  auto_linked?: boolean;
}

export interface LinkedContactsSectionProps {
  contacts: LinkedContactItem[];
  onChange: (contacts: LinkedContactItem[]) => void;
  disabled?: boolean;
  onSearchByPhone?: (phone: string) => Promise<any[]>;
  onSearchContacts?: (query: string) => Promise<any[]>;
  title?: string;
}
