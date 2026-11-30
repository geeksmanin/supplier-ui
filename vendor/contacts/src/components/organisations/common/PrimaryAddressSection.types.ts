export interface AdditionalAddressItem {
  id?: string;
  type: string;
  address_line1: string;
  address_line2?: string;
  city?: string;
  district?: string;
  state?: string;
  postal_code?: string;
  country?: string;
  is_default?: boolean;
}

export interface PrimaryAddressSectionProps {
  addressLine1: string;
  onAddressLine1Change: (val: string) => void;
  addressLine2?: string;
  onAddressLine2Change?: (val: string) => void;
  city: string;
  onCityChange: (val: string) => void;
  district?: string;
  onDistrictChange?: (val: string) => void;
  districtOptions?: { value: string; label: string }[];
  state: string;
  onStateChange: (val: string) => void;
  stateOptions?: { value: string; label: string }[];
  pinCode: string;
  onPinCodeChange: (val: string) => void;
  disabled?: boolean;
  errors?: Record<string, string>;
  title?: string;
  // Multi-address capabilities (Single Source of Truth)
  additionalAddresses?: AdditionalAddressItem[];
  onAdditionalAddressesChange?: (addrs: AdditionalAddressItem[]) => void;
  addressTypeOptions?: { value: string; label: string }[];
}
