import { useState, useEffect, useCallback, useMemo } from 'react';
import { useToast } from '@geeksman/core-ui';
import { waApiGet, waApiPost, waApiDelete, WhatsAppConnectionInfo } from '../api/whatsappApi';
import { WhatsAppTab, WhatsAppIntegrationViewProps } from '../components/WhatsAppIntegrationPage.types';

export function useWhatsAppIntegration(): WhatsAppIntegrationViewProps {
  const { showToast } = useToast();
  const [connections, setConnections] = useState<WhatsAppConnectionInfo[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [isPairingOpen, setIsPairingOpen] = useState<boolean>(false);
  const [pairingPhone, setPairingPhone] = useState<string>('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [disconnectingId, setDisconnectingId] = useState<string | null>(null);
  const [reconnectingId, setReconnectingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<WhatsAppTab>('connections');
  const [selectedConnection, setSelectedConnection] = useState<WhatsAppConnectionInfo | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');

  const fetchConnections = useCallback(async () => {
    setLoading(true);
    try {
      const resp = await waApiGet('/whatsapp/connections');
      const rawList = resp.data?.data?.connections ?? resp.data?.connections ?? [];
      const connectionList = Array.isArray(rawList) ? rawList : [];
      if (connectionList.length > 0) {
        setConnections(connectionList);
      } else {
        const statusResp = await waApiGet('/whatsapp/status');
        const st = statusResp.data?.data || statusResp.data;
        if (st && st.status === 'CONNECTED') {
          setConnections([
            {
              connection_id: `default:${st.phone || 'linked'}`,
              phone_number: st.phone || 'Active Device',
              display_name: st.alias || 'Primary',
              status: 'CONNECTED',
            },
          ]);
        } else {
          setConnections([]);
        }
      }
    } catch (err: any) {
      console.error('Failed to fetch connections:', err);
      setConnections([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDisconnect = useCallback(async (connectionId: string) => {
    setDisconnectingId(connectionId);
    try {
      await waApiPost(`/whatsapp/disconnect?connection_id=${encodeURIComponent(connectionId)}`);
      showToast('Disconnected connection and unlinked from phone', 'success');
      await fetchConnections();
    } catch (err: any) {
      const errMsg = err?.response?.data?.error || err?.message || 'Failed to disconnect connection';
      showToast(errMsg, 'error');
    } finally {
      setDisconnectingId(null);
    }
  }, [fetchConnections, showToast]);

  const handleReconnect = useCallback(async (connectionId: string, phone?: string) => {
    setReconnectingId(connectionId);
    try {
      await waApiPost(`/whatsapp/reconnect?connection_id=${encodeURIComponent(connectionId)}`);
      showToast('Reconnected WhatsApp session successfully', 'success');
      await fetchConnections();
    } catch {
      const targetPhone = phone || connectionId;
      showToast('Session cannot reconnect automatically. Opening QR Code for re-linking...', 'error');
      setPairingPhone(targetPhone);
      setIsPairingOpen(true);
    } finally {
      setReconnectingId(null);
    }
  }, [fetchConnections, showToast]);

  const handleDelete = useCallback(async (connectionId: string) => {
    setDeletingId(connectionId);
    setConfirmDeleteId(null);
    try {
      await waApiDelete(`/whatsapp/connections/${encodeURIComponent(connectionId)}`);
      showToast('Connection deleted and device keys purged', 'success');
      await fetchConnections();
    } catch {
      showToast('Failed to delete connection', 'error');
    } finally {
      setDeletingId(null);
    }
  }, [fetchConnections, showToast]);

  useEffect(() => {
    void fetchConnections();
  }, [fetchConnections]);

  const filteredConnections = useMemo(() => {
    if (!searchTerm) return connections;
    const term = searchTerm.toLowerCase();
    return connections.filter(
      (c) =>
        (c.phone_number && c.phone_number.toLowerCase().includes(term)) ||
        (c.display_name && c.display_name.toLowerCase().includes(term)) ||
        (c.connection_id && c.connection_id.toLowerCase().includes(term)) ||
        (c.status && c.status.toLowerCase().includes(term))
    );
  }, [connections, searchTerm]);

  return {
    connections,
    filteredConnections,
    loading,
    isPairingOpen,
    setIsPairingOpen,
    pairingPhone,
    setPairingPhone,
    deletingId,
    confirmDeleteId,
    setConfirmDeleteId,
    disconnectingId,
    reconnectingId,
    activeTab,
    setActiveTab,
    selectedConnection,
    setSelectedConnection,
    isDetailOpen,
    setIsDetailOpen,
    searchTerm,
    setSearchTerm,
    fetchConnections: () => { void fetchConnections(); },
    handleDisconnect,
    handleReconnect,
    handleDelete,
  };
}
