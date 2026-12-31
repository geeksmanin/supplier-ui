import React from 'react';
import type { OrganisationFormPageDesktopProps } from '@geeksman/contacts';

export interface LocationOption {
  id: string;
  code: string;
  name: string;
  parent_id?: string | null;
  location_type_id?: string;
  role?: string;
  is_sellable?: boolean;
  tier?: number;
}

export interface BranchOption {
  id: string;
  code: string;
  name: string;
  organisation_id?: string;
  is_head_office?: boolean;
}

export interface HolidayItem {
  id: string;
  date: string;
  name: string;
  type: 'NATIONAL' | 'REGIONAL' | 'OPTIONAL';
}

export interface BranchOperationsState {
  parent_branch_id: string;
  default_location_id: string;
  storage_facility_id: string;
  default_sellable_location_id: string;
  default_qc_location_id: string;
  default_damaged_location_id: string;
  default_gate_location_id: string;
  default_reserved_location_id?: string;
  order_prefix_override: string;
  invoice_prefix_override: string;
  allowed_modules: string;
  holiday_calendar: string;
}

export interface BranchFormViewProps {
  orgFormProps: OrganisationFormPageDesktopProps;
  operationsState: BranchOperationsState;
  updateOpField: (field: keyof BranchOperationsState, value: any) => void;
  warehouseLocations: LocationOption[];
  loadingLocations: boolean;
  availableBranches?: BranchOption[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  holidays: HolidayItem[];
  newHolidayDate: string;
  setNewHolidayDate: (val: string) => void;
  newHolidayName: string;
  setNewHolidayName: (val: string) => void;
  newHolidayType: 'NATIONAL' | 'REGIONAL' | 'OPTIONAL';
  setNewHolidayType: (val: 'NATIONAL' | 'REGIONAL' | 'OPTIONAL') => void;
  handleAddHoliday: () => void;
  handleRemoveHoliday: (index: number) => void;
  effectiveFacilities: LocationOption[];
  effectiveSellable: LocationOption[];
  effectiveQC: LocationOption[];
  effectiveDamaged: LocationOption[];
  effectiveGate: LocationOption[];
  effectiveReserved: LocationOption[];
  handleAutoDetectAreas: (facilityId: string) => void;
}
