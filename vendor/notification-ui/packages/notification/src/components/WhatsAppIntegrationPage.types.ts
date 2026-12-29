import { WhatsAppConnectionInfo } from '../api/whatsappApi';

export type WhatsAppTab = 'connections' | 'logs' | 'test';

export interface WhatsAppIntegrationViewProps {
  connections: WhatsAppConnectionInfo[];
  filteredConnections: WhatsAppConnectionInfo[];
  loading: boolean;
  isPairingOpen: boolean;
  setIsPairingOpen: (open: boolean) => void;
  pairingPhone: string;
  setPairingPhone: (phone: string) => void;
  deletingId: string | null;
  confirmDeleteId: string | null;
  setConfirmDeleteId: (id: string | null) => void;
  disconnectingId: string | null;
  reconnectingId: string | null;
  activeTab: WhatsAppTab;
  setActiveTab: (tab: WhatsAppTab) => void;
  selectedConnection: WhatsAppConnectionInfo | null;
  setSelectedConnection: (conn: WhatsAppConnectionInfo | null) => void;
  isDetailOpen: boolean;
  setIsDetailOpen: (open: boolean) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  fetchConnections: () => void;
  handleDisconnect: (connectionId: string) => Promise<void>;
  handleReconnect: (connectionId: string, phone?: string) => Promise<void>;
  handleDelete: (connectionId: string) => Promise<void>;
}
