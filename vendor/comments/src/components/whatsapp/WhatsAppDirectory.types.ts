export interface StaffMember {
  id: string;
  name: string;
  role: string;
  branch: string;
  phone: string;
  email: string;
  avatarUrl?: string;
  photo_url?: string;
  avatarText?: string;
  avatarBg?: string;
  status: 'online' | 'offline' | 'busy';
  statusText?: string;
  principalType?: 'user' | 'team';
  memberNames?: string[];
}

export interface WhatsAppDirectoryProps {
  staffList: StaffMember[];
  onStartChat: (staff: StaffMember) => void;
  onDialPhone?: (phone: string) => void;
  onCreateGroupClick?: () => void;
  onRefresh?: () => Promise<void> | void;
  isRefreshing?: boolean;
  onSearchBackend?: (query: string) => Promise<void> | void;
}
