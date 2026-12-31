export interface AssignSubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: any;
  teams: any[];
  staffList: any[];
  onSuccess?: (updatedSub: any) => void;
}

export interface AssignSubscriptionModalViewProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: any;
  loading: boolean;
  loadingStaff: boolean;
  targetTeamId: string;
  setTargetTeamId: (val: string) => void;
  targetStaffId: string;
  setTargetStaffId: (val: string) => void;
  remarks: string;
  setRemarks: (val: string) => void;
  teamOptions: { label: string; value: string }[];
  staffOptions: { label: string; value: string }[];
  onRefreshStaff: () => void;
  onSaveAssignment: () => void;
}
