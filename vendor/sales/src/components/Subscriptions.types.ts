export interface Subscription {
  id: string;
  customer_id: string;
  product_id: string;
  product_variant_id: string;
  subscription_name: string;
  license_number: string;
  status: 'ACTIVE' | 'EXPIRING' | 'EXPIRED' | 'CANCELLED';
  start_date: string;
  end_date: string;
  parent_subscription_id?: string;
  quantity?: number;
  owner_id?: string;
  owner_type?: string;
  sales_person_id?: string;
  sales_person_name?: string;
  competitor_id?: string;
  competitor_name?: string;
  assigned_team_id?: string;
  assigned_team_name?: string;
  assigned_staff_id?: string;
  assigned_staff_name?: string;
  organisation_name?: string;
  customer_name?: string;
  business_code?: string;
  remarks?: string;
  resources?: any[];
}

export enum SubscriptionAssignmentStatus {
  All = 'all',
  AssignedToMe = 'assigned_to_me',
  AssignedToMyTeam = 'assigned_to_my_team',
  Unassigned = 'unassigned'
}

export interface SubscriptionsProps {
  subscriptions: Subscription[];
  total: number;
  loading: boolean;
  filterStatus: string;
  setFilterStatus: (status: string) => void;
  assignmentStatus: SubscriptionAssignmentStatus | string;
  setAssignmentStatus: (status: SubscriptionAssignmentStatus | string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  pageSize: number;
  setPageSize: (size: number) => void;
  columnFilters: Record<string, string>;
  setColumnFilters: (filters: Record<string, string>) => void;
  organisations: any[];
  teams: any[];
  staffList: any[];
  availableBranches?: any[];
  handleTriggerExpiryCheck: () => Promise<void>;
  setIsImportOpen: (open: boolean) => void;
  handleDelete: (id: string) => Promise<void>;
  handleCancel: (id: string) => Promise<void>;
  handleRenew?: (sub: Subscription) => void;
  handleAssign?: (sub: Subscription) => void;
  handleView?: (sub: Subscription) => void;
  fetchSubscriptions: () => Promise<void>;
  onExportAll?: () => Promise<Subscription[]>;
  onNavigate?: (path: string) => void;
}

export interface SubscriptionsActionModalsProps {
  organisations: any[];
  teams: any[];
  staffList: any[];
  isImportOpen: boolean;
  setIsImportOpen: (open: boolean) => void;
  selectedSubForRenew: Subscription | null;
  setSelectedSubForRenew: (sub: Subscription | null) => void;
  selectedSubForAssign: Subscription | null;
  setSelectedSubForAssign: (sub: Subscription | null) => void;
  selectedViewSub: Subscription | null;
  setSelectedViewSub: (sub: Subscription | null) => void;
  subToCancel: Subscription | null;
  setSubToCancel: (sub: Subscription | null) => void;
  subToDelete: Subscription | null;
  setSubToDelete: (sub: Subscription | null) => void;
  handleConfirmCancel: () => Promise<void>;
  handleConfirmDelete: () => Promise<void>;
  handleRequestCancel: (id: string) => Promise<void>;
  fetchSubscriptions: () => Promise<void>;
  navigateTo: (path: string) => void;
}

