export interface NotificationAdminStats {
  active_sse_connections: number;
  sse_staff_connections: number;
  sse_customer_connections: number;
  active_fcm_devices: number;
  fcm_staff_devices: number;
  fcm_customer_devices: number;
  active_web_push: number;
  web_push_staff: number;
  web_push_customer: number;
  total_notifications_sent: number;
  total_active_devices: number;
}

export interface AdminDeviceItem {
  id: string;
  user_id: string;
  user_name?: string;
  user_email?: string;
  tenant_code?: string;
  user_type: string;
  platform: string;
  device_token: string;
  device_model?: string;
  app_version?: string;
  is_active: boolean;
  has_live_sse: boolean;
  sse_connected: boolean;
  sse_connections_count?: number;
  has_fcm: boolean;
  has_web_push: boolean;
  last_seen_at?: string;
  registered_at?: string;
  created_at?: string;
}

export interface UserDirectoryEntry {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  role?: string;
  type?: 'staff' | 'customer';
}

export interface NotificationFeedItem {
  id: string;
  tenant_code: string;
  user_id: string;
  title: string;
  body: string;
  type: string;
  link?: string;
  is_read: boolean;
  created_at: string;
}

export interface ChannelDispatchStatus {
  channel: string;
  success: boolean;
  detail: string;
}

export interface TestDispatchResult {
  notification_id: string;
  target_user?: string;
  tenant_code?: string;
  channel_results: ChannelDispatchStatus[];
}
export type ObservabilityTab = 'devices' | 'feed' | 'test';

export interface NotificationObservabilityViewProps {
  activeTab: ObservabilityTab;
  setActiveTab: (tab: ObservabilityTab) => void;
  stats: NotificationAdminStats | null;
  statsLoading: boolean;
  userDirectory: Record<string, UserDirectoryEntry>;
  devices: AdminDeviceItem[];
  filteredDevices: AdminDeviceItem[];
  devicesLoading: boolean;
  deviceSearch: string;
  setDeviceSearch: (v: string) => void;
  userTypeFilter: string;
  setUserTypeFilter: (v: string) => void;
  platformFilter: string;
  setPlatformFilter: (v: string) => void;
  devicePage: number;
  setDevicePage: (p: number) => void;
  deviceLimit: number;
  setDeviceLimit: (l: number) => void;
  deviceTotal: number;
  feed: NotificationFeedItem[];
  feedLoading: boolean;
  feedPage: number;
  setFeedPage: (p: number) => void;
  feedLimit: number;
  setFeedLimit: (l: number) => void;
  feedTotal: number;
  targetUserId: string;
  setTargetUserId: (id: string) => void;
  testTitle: string;
  setTestTitle: (t: string) => void;
  testBody: string;
  setTestBody: (b: string) => void;
  testType: string;
  setTestType: (t: string) => void;
  testLink: string;
  setTestLink: (l: string) => void;
  selectedChannels: string[];
  setSelectedChannels: React.Dispatch<React.SetStateAction<string[]>>;
  dispatching: boolean;
  lastDispatchResult: TestDispatchResult | null;
  refreshAll: () => void;
  fetchDevices: () => void;
  fetchFeed: () => void;
  exportAllDevices: () => Promise<AdminDeviceItem[]>;
  exportAllFeed: () => Promise<NotificationFeedItem[]>;
  handleDispatchTest: () => void;
  copyToken: (token: string) => void;
  selectDeviceForTest: (userId: string) => void;
}
